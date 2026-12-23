const router = require("express").Router();
const authController = require("../controllers/auth");
const {
  createUserSchema,
} = require("../middlewares/validator");
const auth = require("../middlewares/auth");
const { Admin } = require("../utils/userRoles");

router.post("/create_user",auth.authCheck,auth.authRole([Admin]),createUserSchema,authController.createUser);

module.exports = router;
