const asyncHandler = require("../utils/asyncHandler");
const cartService = require("../services/cart.service");

exports.getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.user._id);
  res.status(200).json({ success: true, data: cart });
});

exports.addItem = asyncHandler(async (req, res) => {
  const { productId, quantity } = req.body;
  const cart = await cartService.addItem(
    req.user._id,
    productId,
    quantity ? Number(quantity) : 1,
  );
  res
    .status(200)
    .json({ success: true, message: "Item added to cart", data: cart });
});

exports.updateItem = asyncHandler(async (req, res) => {
  const cart = await cartService.updateItem(
    req.user._id,
    req.params.productId,
    Number(req.body.quantity),
  );
  res.status(200).json({ success: true, message: "Cart updated", data: cart });
});

exports.removeItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeItem(req.user._id, req.params.productId);
  res
    .status(200)
    .json({ success: true, message: "Item removed from cart", data: cart });
});

exports.clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.user._id);
  res.status(200).json({ success: true, message: "Cart cleared", data: cart });
});
