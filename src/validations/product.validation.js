const { body, param, query } = require("express-validator");

exports.idRule = [param("id").isMongoId().withMessage("Invalid product id")];

exports.createProductRules = [
  body("name")
    .trim()
    .notEmpty()
    .withMessage("Product name is required")
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be 2-100 characters"),
  body("description")
    .trim()
    .notEmpty()
    .withMessage("Description is required")
    .isLength({ max: 1000 })
    .withMessage("Description cannot exceed 1000 characters"),
  body("price")
    .isFloat({ min: 0 })
    .withMessage("Price must be a number, 0 or more"),
  body("category").trim().notEmpty().withMessage("Category is required"),
  body("stock")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Stock must be a whole number, 0 or more"),
  body("image")
    .optional({ values: "falsy" })
    .isURL()
    .withMessage("Image must be a valid URL"),
];

// Same fields, but every one is optional (partial update)
exports.updateProductRules = [
  body("name")
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 })
    .withMessage("Name must be 2-100 characters"),
  body("description")
    .optional()
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage("Description must be 1-1000 characters"),
  body("price")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("Price must be a number, 0 or more"),
  body("category")
    .optional()
    .trim()
    .notEmpty()
    .withMessage("Category cannot be empty"),
  body("stock")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Stock must be a whole number, 0 or more"),
  body("image")
    .optional({ values: "falsy" })
    .isURL()
    .withMessage("Image must be a valid URL"),
];

exports.listProductsRules = [
  query("page")
    .optional()
    .isInt({ min: 1 })
    .withMessage("page must be a whole number, 1 or more"),
  query("limit")
    .optional()
    .isInt({ min: 1, max: 50 })
    .withMessage("limit must be between 1 and 50"),
  query("search")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("search cannot exceed 100 characters"),
  query("category")
    .optional()
    .trim()
    .isLength({ max: 50 })
    .withMessage("category cannot exceed 50 characters"),
  query("minPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("minPrice must be a number, 0 or more"),
  query("maxPrice")
    .optional()
    .isFloat({ min: 0 })
    .withMessage("maxPrice must be a number, 0 or more")
    .custom((value, { req }) => {
      const min = req.query.minPrice;
      if (min !== undefined && Number(value) < Number(min)) {
        throw new Error("maxPrice cannot be less than minPrice");
      }
      return true;
    }),
  query("inStock")
    .optional()
    .isBoolean()
    .withMessage("inStock must be true or false"),
  query("sort")
    .optional()
    .isIn(["newest", "oldest", "price_asc", "price_desc", "name_asc"])
    .withMessage(
      "sort must be one of: newest, oldest, price_asc, price_desc, name_asc",
    ),
];
