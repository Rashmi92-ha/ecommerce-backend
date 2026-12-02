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

// Which status changes are allowed
const TRANSITIONS = {
  pending: ["processing", "cancelled"],
  processing: ["shipped", "cancelled"],
  shipped: ["delivered"],
  delivered: [],
  cancelled: [],
};

const restock = (items) =>
  Promise.all(
    items.map((item) =>
      Product.updateOne(
        { _id: item.product },
        { $inc: { stock: item.quantity } },
      ),
    ),
  );

// Shared paginated list used by "my orders" and "all orders"
const listOrders = async (
  filter,
  queryParams,
  { populateUser = false } = {},
) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 10, 50);

  if (queryParams.status) filter.status = queryParams.status;

  let findQuery = Order.find(filter)
    .sort({ createdAt: -1, _id: -1 })
    .skip((page - 1) * limit)
    .limit(limit);
  if (populateUser) findQuery = findQuery.populate("user", "name email");

  const [orders, total] = await Promise.all([
    findQuery,
    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
};

exports.listMyOrders = (userId, queryParams) =>
  listOrders({ user: userId }, queryParams);

exports.listAllOrders = (queryParams) =>
  listOrders({}, queryParams, { populateUser: true });

exports.getOrder = async (user, id) => {
  const order = await Order.findById(id);
  const isOwner = order && order.user.equals(user._id);

  // Same 404 for "doesn't exist" and "not yours": we don't reveal which
  if (!order || (!isOwner && user.role !== "admin")) {
    throw new AppError("Order not found", 404);
  }

  if (user.role === "admin") {
    await order.populate("user", "name email");
  }
  return order;
};

exports.cancelMyOrder = async (userId, id) => {
  const order = await Order.findOne({ _id: id, user: userId });
  if (!order) throw new AppError("Order not found", 404);
  if (order.status !== "pending") {
    throw new AppError("Only pending orders can be cancelled", 400);
  }

  // Change the status only if it is STILL pending (prevents double restock)
  const updated = await Order.findOneAndUpdate(
    { _id: id, user: userId, status: "pending" },
    { status: "cancelled" },
    { new: true },
  );

  if (!updated) {
    throw new AppError("Only pending orders can be cancelled", 400);
  }

  await restock(updated.items);
  return updated;
};

exports.updateStatus = async (id, nextStatus) => {
  const order = await Order.findById(id);
  if (!order) throw new AppError("Order not found", 404);

  if (!TRANSITIONS[order.status].includes(nextStatus)) {
    throw new AppError(
      `Cannot change status from ${order.status} to ${nextStatus}`,
      400,
    );
  }

  // Compare-and-set: only update if the status is still what we just read
  const updated = await Order.findOneAndUpdate(
    { _id: id, status: order.status },
    { status: nextStatus },
    { new: true },
  );
  if (!updated) {
    throw new AppError(
      "Order was just changed by someone else, please retry",
      409,
    );
  }

  if (nextStatus === "cancelled") {
    await restock(updated.items);
  }
  return updated;
};
