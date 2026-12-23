const { check } = require("express-validator");
const Role = require("../utils/userRoles");

const validation = {
  createUserSchema: [
    check("full_name")
      .trim()
      .notEmpty()
      .withMessage("This field is required and can't be empty..!"),
  check("email")
      .exists()
      .withMessage("Email is required")
      .isEmail()
      .withMessage("Must be a valid email")
      .normalizeEmail(),
    check("role")
      .optional()
      .isIn([Role.Admin, Role.User])
      .withMessage("Invalid Role type"),
  ],
};

module.exports = validation;
