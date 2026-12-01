const jwt = require("jsonwebtoken");
const User = require("../models/User");
const AppError = require("../utils/AppError");
const asyncHandler = require("../utils/asyncHandler");

// 1) Is the user logged in?
exports.protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    throw new AppError("Not authorized, token missing", 401);
  }

  const token = header.split(" ")[1];

  let decoded;
  try {
    decoded = jwt.verify(token, process.env.JWT_SECRET);
  } catch (err) {
    const message =
      err.name === "TokenExpiredError"
        ? "Token expired, please log in again"
        : "Invalid token";
    throw new AppError(message, 401);
  }
  const user = await User.findById(decoded.id);
  if (!user) {
    throw new AppError("User no longer exists", 401);
  }

  req.user = user; // available in every last middleware and controller
  next();  
});

  // 2) Is the user allowed? Usage: authorize("admin")
  exports.authorize =
    (...roles) =>
    (req, res, next) => {
      if (!roles.includes(req.user.role)) {
        return next(
          new AppError(
            "You do not have permission to perform this action",
            403,
          ),
        );
      }
      next();
    };