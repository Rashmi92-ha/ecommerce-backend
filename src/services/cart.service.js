const Cart = require("../models/Cart");
const Product = require("../models/Product");
const AppError = require("../utils/AppError");

const round2 = (n) => Math.round(n * 100) / 100;

// Turn a populated cart into the shape the frontend needs
const formatCart = (cart) => {
  if (!cart) return { items: [], totalItems: 0, totalPrice: 0 };

  const items = cart.items
    .filter((item) => item.product) // skip products that were deleted
    .map((item) => ({
      product: {
        id: item.product._id,
        name: item.product.name,
        price: item.product.price,
        image: item.product.image,
        stock: item.product.stock,
      },
      quantity: item.quantity,
      subtotal: round2(item.product.price * item.quantity),
    }));

  return {
    items,
    totalItems: items.reduce((sum, i) => sum + i.quantity, 0),
    totalPrice: round2(items.reduce((sum, i) => sum + i.subtotal, 0)),
  };
};

const findPopulatedCart = (userId) =>
  Cart.findOne({ user: userId }).populate(
    "items.product",
    "name price image stock",
  );

exports.getCart = async (userId) => {
  const cart = await findPopulatedCart(userId);
  return formatCart(cart);
};

exports.addItem = async (userId, productId, quantity = 1) => {
  const product = await Product.findById(productId);
  if (!product) throw new AppError("Product not found", 404);
  if (product.stock === 0) throw new AppError("Product is out of stock", 400);

  let cart = await Cart.findOne({ user: userId });
  if (!cart) cart = new Cart({ user: userId, items: [] });

  const existing = cart.items.find((i) => i.product.equals(productId));
  const newQuantity = (existing ? existing.quantity : 0) + quantity;

  if (newQuantity > product.stock) {
    throw new AppError(`Only ${product.stock} item(s) in stock`, 400);
  }

  if (existing) {
    existing.quantity = newQuantity;
  } else {
    cart.items.push({ product: productId, quantity });
  }

  await cart.save();
  return exports.getCart(userId);
};

exports.updateItem = async (userId, productId, quantity) => {
  const cart = await Cart.findOne({ user: userId });
  const item = cart && cart.items.find((i) => i.product.equals(productId));
  if (!item) throw new AppError("Item not found in cart", 404);

  const product = await Product.findById(productId);
  if (!product) throw new AppError("Product no longer available", 404);
  if (quantity > product.stock) {
    throw new AppError(`Only ${product.stock} item(s) in stock`, 400);
  }

  item.quantity = quantity;
  await cart.save();
  return exports.getCart(userId);
};

exports.removeItem = async (userId, productId) => {
  const cart = await Cart.findOne({ user: userId });
  const exists = cart && cart.items.some((i) => i.product.equals(productId));
  if (!exists) throw new AppError("Item not found in cart", 404);

  cart.items = cart.items.filter((i) => !i.product.equals(productId));
  await cart.save();
  return exports.getCart(userId);
};

exports.clearCart = async (userId) => {
  await Cart.updateOne({ user: userId }, { items: [] });
  return { items: [], totalItems: 0, totalPrice: 0 };
};
