const express = require("express");
const router = express.Router();
const {
  getCart,
  addItem,
  updateItem,
  removeItem,
  clearCart,
} = require("../controllers/cart.controller");
const {
  addItemRules,
  updateItemRules,
  productIdParamRule,
} = require("../validations/cart.validation");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");

// Every cart route requires login
router.use(protect);

router.get("/", getCart);
router.post("/items", addItemRules, validate, addItem);
router.patch("/items/:productId", updateItemRules, validate, updateItem);
router.delete("/items/:productId", productIdParamRule, validate, removeItem);
router.delete("/", clearCart);

module.exports = router;
