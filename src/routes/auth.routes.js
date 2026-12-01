const express = require("express");
const router = express.Router();
const { register } = require("../controllers/auth.controller");
const { registerRules } = require("../validations/auth.validation");
const validate = require("../middleware/validate");

router.post("/register", registerRules, validate, register);

module.exports = router;
