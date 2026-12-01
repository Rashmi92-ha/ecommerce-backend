const express = require("express");
const router = express.Router();
const { register, login, getMe } = require("../controllers/auth.controller");
const { registerRules, loginRules } = require("../validations/auth.validation");
const validate = require("../middleware/validate");
const { protect, authorize } = require("../middleware/auth");

router.post("/register", registerRules, validate, register);
router.post("/login", loginRules, validate, login);

//Protected
router.get("/me", protect, getMe);

// TEMPORARY: admin-only test route (remove after product routes use authorize)
router.get("/admin-check", protect, authorize("admin"), (req, res) => {
  res.status(200).json({ success: true, message: "Welcome, admin" });
});

module.exports = router;
