const Product = require("../models/Product");
const AppError = require("../utils/AppError");

// Only these fields may be written by the client
const ALLOWED_FIELDS = [
  "name",
  "description",
  "price",
  "category",
  "stock",
  "image",
];

const pickAllowed = (data) =>
  Object.fromEntries(
    Object.entries(data).filter(([key]) => ALLOWED_FIELDS.includes(key)),
  );

exports.createProduct = (data) => Product.create(pickAllowed(data));

exports.getProductById = async (id) => {
  const product = await Product.findById(id);
  if (!product) throw new AppError("Product not found", 404);
  return product;
};

exports.updateProduct = async (id, data) => {
  const product = await Product.findByIdAndUpdate(id, pickAllowed(data), {
    new: true, // return the updated document
    runValidators: true, // apply schema rules on update too
  });
  if (!product) throw new AppError("Product not found", 404);
  return product;
};

exports.deleteProduct = async (id) => {
  const product = await Product.findByIdAndDelete(id);
  if (!product) throw new AppError("Product not found", 404);
  return product;
};