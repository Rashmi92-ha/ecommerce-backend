const User = require("../models/User");
const AppError = require("../utils/AppError");
const generateToken = require("../utils/generateToken");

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

exports.loginUser = async ({ email, password }) => {
  //password has select:false in the schema, so we must ask for it explicitly
  const user = await User.findOne({ email }).select("+password");

  const isMatch = user && (await user.comparePassword(password));
  if (!isMatch) {
    throw new AppError("Invalid email or password", 401);
  }

  const token = generateToken(user);
  return { user, token };
};
