const express = require("express");
const router = express.Router();
const {
  createProduct,
  getProduct,
  updateProduct,
  deleteProduct,
  listProducts,
  getCategories,
} = require("../controllers/product.controller");
const {
  idRule,
  createProductRules,
  updateProductRules,
  listProductsRules,
} = require("../validations/product.validation");
const validate = require("../middleware/validate");
const { protect, authorize } = require("../middleware/auth");

// Public
router.get("/", listProductsRules, validate, listProducts);
router.get("/categories", getCategories);
router.get("/:id", idRule, validate, getProduct);

// Admin only
router.post("/", protect, authorize("admin"), createProductRules, validate, createProduct);
router.patch("/:id", protect, authorize("admin"), idRule, updateProductRules, validate, updateProduct);
router.delete("/:id", protect, authorize("admin"), idRule, validate, deleteProduct);

module.exports = router;