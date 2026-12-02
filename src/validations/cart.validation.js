const { body, param } = require("express-validator");

const quantityRule = (isRequired) => {
  const rule = body("quantity");
  return (isRequired ? rule : rule.optional())
    .isInt({ min: 1, max: 99 })
    .withMessage("Quantity must be a whole number between 1 and 99");
};

exports.addItemRules = [
  body("productId").isMongoId().withMessage("Invalid product id"),
  quantityRule(false), // optional, defaults to 1
];

exports.updateItemRules = [
  param("productId").isMongoId().withMessage("Invalid product id"),
  quantityRule(true),
];

exports.productIdParamRule = [
  param("productId").isMongoId().withMessage("Invalid product id"),
];
