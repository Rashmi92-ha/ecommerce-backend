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
