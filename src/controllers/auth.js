const jwt = require("jsonwebtoken");
const { validationResult } = require("express-validator");

const { User } = require("../models");
const status = require("../helpers/Response");
const Role = require("../utils/userRoles");

const {APP_KEY} = process.env;

module.exports = {
  createUser: async (req, res) => {
        try {
          const errors = validationResult(req);
          if (!errors.isEmpty()) {
            return status.ResponseStatus(res, 400, "Validation Failed", errors);
          }
          const {
            full_name,
            email,
            role = Role.User,
          } = req.body;
          const user = {
            full_name,
            email,
            role,
          };
          const is_empty = await User.findAll();
          if(is_empty.length){
              const result_email = await User.findOne({ where: { email } });
              if (result_email) {
                return status.ResponseStatus(res, 409, "Email already exists");
              }
          }
            const createdUser = await User.create(user);
            // console.log(createdUser);
            if (createdUser) {
              const token = jwt.sign({ id: createdUser.id }, APP_KEY);
              await User.update({auth_token:token},{where:{id:createdUser.id}});
              return status.ResponseStatus(res, 201, "User created successfully");
            } else {
              return status.ResponseStatus(res, 400, "User registration failed");
            }
        } catch (error) {
          console.log(error.message);
          return status.ResponseStatus(res, 500, "Internal server error", {
            error: error.message,
          });
        }
  },
};
