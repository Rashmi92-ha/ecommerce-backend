require("dotenv").config({ quiet: true });
const mongoose = require("mongoose");
const Product = require("../models/Product");

const products = [
  {
    name: "Wireless Mouse",
    description: "Ergonomic 2.4GHz wireless mouse",
    price: 799,
    category: "electronics",
    stock: 50,
  },
  {
    name: "Mechanical Keyboard",
    description: "RGB mechanical keyboard with blue switches",
    price: 2499,
    category: "electronics",
    stock: 25,
  },
  {
    name: "USB-C Hub",
    description: "7-in-1 USB-C hub with HDMI and card reader",
    price: 1499,
    category: "electronics",
    stock: 40,
  },
  {
    name: "Bluetooth Speaker",
    description: "Portable waterproof Bluetooth speaker",
    price: 1999,
    category: "electronics",
    stock: 15,
  },
  {
    name: "Noise Cancelling Headphones",
    description: "Over-ear wireless headphones",
    price: 5999,
    category: "electronics",
    stock: 0,
  },
  {
    name: "JavaScript Handbook",
    description: "Complete guide to modern JavaScript",
    price: 599,
    category: "books",
    stock: 30,
  },
  {
    name: "Node.js in Practice",
    description: "Build backend services with Node.js",
    price: 749,
    category: "books",
    stock: 20,
  },
  {
    name: "Clean Code",
    description: "A handbook of agile software craftsmanship",
    price: 650,
    category: "books",
    stock: 12,
  },
  {
    name: "Cotton T-Shirt",
    description: "Soft round-neck cotton t-shirt",
    price: 499,
    category: "clothing",
    stock: 100,
  },
  {
    name: "Denim Jacket",
    description: "Classic blue denim jacket",
    price: 2199,
    category: "clothing",
    stock: 8,
  },
  {
    name: "Ceramic Coffee Mug",
    description: "350ml ceramic mug, dishwasher safe",
    price: 249,
    category: "home",
    stock: 60,
  },
  {
    name: "LED Desk Lamp",
    description: "Adjustable LED desk lamp with USB charging",
    price: 899,
    category: "home",
    stock: 18,
  },
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    await Product.init(); // make sure indexes (including text) are built
    await Product.deleteMany({}); // clears ALL existing products
    await Product.insertMany(products);
    console.log(`Seeded ${products.length} products`);
  } catch (error) {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seed();