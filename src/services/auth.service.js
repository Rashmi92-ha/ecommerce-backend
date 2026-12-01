const User = require("../models/User");
const AppError = require("../utils/AppError");

exports.registerUser = async ({ name, email, password }) => {
  const existingUser = await User.findOne({
    email,
  });
  if (existingUser) {
    throw new AppError("Email is already registered", 409);
  }

  const user = await User.create({ name, email, password });
  return user;
};
