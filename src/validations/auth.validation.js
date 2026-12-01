const { body } = require("express-validator");

exports.registerRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Name is required")
    .isLength({ min: 2, max: 50 })
    .withMessage("Name must be 2-50 characters"),
  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a valid email")
    .normalizeEmail(),
  body("password")
    .isLength({ min: 6 })
    .withMessage("Password must be at least 6 characters"),
];

exports.loginRules = [
  body("email")
    .trim()
    .isEmail()
    .withMessage("Enter a vaild email")
    .normalizeEmail(),
  body("password").notEmpty().withMessage("Password is required"),
];
