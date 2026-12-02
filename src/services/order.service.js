const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");
const AppError = require("../utils/AppError");

const round2 = (n) => Math.round(n * 100) / 100;

// Take only the address fields we know
const pickAddress = ({
  fullName,
  phone,
  address,
  city,
  state,
  postalCode,
}) => ({
  fullName,
  phone,
  address,
  city,
  state,
  postalCode,
});

exports.placeOrder = async (userId, shippingAddress, paymentMethod = "COD") => {
  // 1) Load the cart with full product details
  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  const cartItems = cart ? cart.items.filter((item) => item.product) : [];

  if (cartItems.length === 0) {
    throw new AppError("Your cart is empty", 400);
  }

  // 2) Friendly stock check (the atomic update below is the real protection)
  for (const item of cartItems) {
    if (item.quantity > item.product.stock) {
      throw new AppError(
        `Only ${item.product.stock} of "${item.product.name}" in stock`,
        400,
      );
    }
  }

  // 3) Snapshot: copy name and price as they are right now
  const orderItems = cartItems.map((item) => ({
    product: item.product._id,
    name: item.product.name,
    price: item.product.price,
    quantity: item.quantity,
    image: item.product.image,
  }));

  const totalPrice = round2(
    orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0),
  );

  // 4) Reduce stock atomically, then create the order
  const reduced = [];
  let order;
  try {
    for (const item of orderItems) {
      const result = await Product.updateOne(
        { _id: item.product, stock: { $gte: item.quantity } },
        { $inc: { stock: -item.quantity } },
      );
      if (result.modifiedCount === 0) {
        throw new AppError(`"${item.name}" does not have enough stock`, 400);
      }
      reduced.push(item);
    }

    order = await Order.create({
      user: userId,
      items: orderItems,
      shippingAddress: pickAddress(shippingAddress),
      paymentMethod,
      totalPrice,
    });
  } catch (error) {
    // Something failed: give back the stock we already took
    await Promise.all(
      reduced.map((item) =>
        Product.updateOne(
          { _id: item.product },
          { $inc: { stock: item.quantity } },
        ),
      ),
    );
    throw error;
  }

  // 5) Clear the cart only after the order is safely saved
  await Cart.updateOne({ user: userId }, { items: [] });

  return order;
};
