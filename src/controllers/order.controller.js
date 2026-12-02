const asyncHandler = require("../utils/asyncHandler");
const orderService = require("../services/order.service");

exports.placeOrder = asyncHandler(async (req, res) => {
  const { shippingAddress, paymentMethod } = req.body;
  const order = await orderService.placeOrder(
    req.user._id,
    shippingAddress,
    paymentMethod,
  );

  res.status(201).json({
    success: true,
    message: "Order placed successfully",
    data: order,
  });
});

exports.listMyOrders = asyncHandler(async (req, res) => {
  const { orders, pagination } = await orderService.listMyOrders(
    req.user._id,
    req.query,
  );
  res
    .status(200)
    .json({ success: true, count: orders.length, pagination, data: orders });
});

exports.listAllOrders = asyncHandler(async (req, res) => {
  const { orders, pagination } = await orderService.listAllOrders(req.query);
  res
    .status(200)
    .json({ success: true, count: orders.length, pagination, data: orders });
});

exports.getOrder = asyncHandler(async (req, res) => {
  const order = await orderService.getOrder(req.user, req.params.id);
  res.status(200).json({ success: true, data: order });
});

exports.cancelOrder = asyncHandler(async (req, res) => {
  const order = await orderService.cancelMyOrder(req.user._id, req.params.id);
  res
    .status(200)
    .json({ success: true, message: "Order cancelled", data: order });
});

exports.updateOrderStatus = asyncHandler(async (req, res) => {
  const order = await orderService.updateStatus(req.params.id, req.body.status);
  res
    .status(200)
    .json({ success: true, message: "Order status updated", data: order });
});
