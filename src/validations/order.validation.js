const { body } = require("express-validator");

exports.placeOrderRules = [
  body("shippingAddress")
    .isObject()
    .withMessage("Shipping address is required"),
  body("shippingAddress.fullName")
    .trim()
    .notEmpty()
    .withMessage("Full name is required")
    .isLength({ max: 100 })
    .withMessage("Full name cannot exceed 100 characters"),
  body("shippingAddress.phone")
    .trim()
    .matches(/^[0-9]{10}$/)
    .withMessage("Phone must be 10 digits"),
  body("shippingAddress.address")
    .trim()
    .notEmpty()
    .withMessage("Address is required")
    .isLength({ max: 200 })
    .withMessage("Address cannot exceed 200 characters"),
  body("shippingAddress.city")
    .trim()
    .notEmpty()
    .withMessage("City is required"),
  body("shippingAddress.state")
    .trim()
    .notEmpty()
    .withMessage("State is required"),
  body("shippingAddress.postalCode")
    .trim()
    .matches(/^[0-9]{6}$/)
    .withMessage("Postal code must be 6 digits"),
  body("paymentMethod")
    .optional()
    .isIn(["COD"])
    .withMessage("Payment method must be COD"),
];
