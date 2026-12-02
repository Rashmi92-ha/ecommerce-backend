const express = require("express");
const router = express.Router();
const { placeOrder } = require("../controllers/order.controller");
const { placeOrderRules } = require("../validations/order.validation");
const validate = require("../middleware/validate");
const { protect } = require("../middleware/auth");

router.use(protect);

router.post("/", placeOrderRules, validate, placeOrder);

module.exports = router;
