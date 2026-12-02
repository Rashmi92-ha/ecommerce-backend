const express = require("express");
const router = express.Router();
const {
  placeOrder,
  listMyOrders,
  listAllOrders,
  getOrder,
  cancelOrder,
  updateOrderStatus,
} = require("../controllers/order.controller");
const {
  placeOrderRules,
  orderIdRule,
  listOrdersRules,
  updateStatusRules,
} = require("../validations/order.validation");
const validate = require("../middleware/validate");
const { protect, authorize } = require("../middleware/auth");

router.use(protect);

// Customer
router.post("/", placeOrderRules, validate, placeOrder);
router.get("/my", listOrdersRules, validate, listMyOrders); // must be above "/:id"

// Admin
router.get("/", authorize("admin"), listOrdersRules, validate, listAllOrders);
router.patch(
  "/:id/status",
  authorize("admin"),
  orderIdRule,
  updateStatusRules,
  validate,
  updateOrderStatus,
);

// Owner or admin (checked in the service)
router.get("/:id", orderIdRule, validate, getOrder);

module.exports = router;
