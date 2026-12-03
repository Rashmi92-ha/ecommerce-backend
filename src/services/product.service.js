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

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  name_asc: { name: 1 },
};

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

exports.listProducts = async (queryParams) => {
  const page = parseInt(queryParams.page, 10) || 1;
  const limit = Math.min(parseInt(queryParams.limit, 10) || 10, 50);
  const skip = (page - 1) * limit;

  // Build the filter ourselves, field by field
  const filter = {};

  if (queryParams.search) {
    filter.$text = { $search: queryParams.search };
  }
  if (queryParams.category) {
    filter.category = queryParams.category.toLowerCase();
  }
  if (
    queryParams.minPrice !== undefined ||
    queryParams.maxPrice !== undefined
  ) {
    filter.price = {};
    if (queryParams.minPrice !== undefined)
      filter.price.$gte = Number(queryParams.minPrice);
    if (queryParams.maxPrice !== undefined)
      filter.price.$lte = Number(queryParams.maxPrice);
  }
  if (queryParams.inStock === "true") {
    filter.stock = { $gt: 0 };
  }

  // _id as a tie-breaker keeps page order stable when values are equal
  const sort = {
    ...(SORT_OPTIONS[queryParams.sort] || SORT_OPTIONS.newest),
    _id: 1,
  };

  // Run both queries at the same time
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sort).skip(skip).limit(limit),
    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
};

exports.getCategories = async () => {
  const categories = await Product.distinct("category");
  return categories.sort();
};
