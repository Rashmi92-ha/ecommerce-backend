const mongoose = require("mongoose");

const productSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Product name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name cannot exceed 100 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      maxlength: [1000, "Description cannot be exceed 1000 characters"],
    },
    price: {
      type: Number,
      required: [true, "Prfice is required"],
      min: [0, "Price cannot be negative"],
    },
    category: {
      type: String,
      required: [true, "Category is required"],
      trim: true,
      lowercase: true,
      index: true, // we will filter by category often
    },
    stock: {
      type: Number,
      default: 0,
      min: [0, "Stock cannot be negative"],
    },
    image: {
      type: String,
      trim: true,
      default: "",
    },
  },
  { timestamps: true },
);

// Full-text search on name and description
productSchema.index({ name: "text", description: "text" });

// Default sort (newest first)
productSchema.index({ createdAt: -1 });

module.exports = mongoose.model("Product", productSchema);
