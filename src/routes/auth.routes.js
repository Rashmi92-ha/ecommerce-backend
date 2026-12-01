const express = require("express");
const router = express.Router();
const { register, login } = require("../controllers/auth.controller");
const { registerRules, loginRules } = require("../validations/auth.validation");
const validate = require("../middleware/validate");

router.post("/register", registerRules, validate, register);
router.post("/login", loginRules, validate, login);

module.exports = router;
