"use strict";
const { Model, DataTypes, Sequelize } = require("sequelize");
module.exports = (sequelize) => {
  class AttendanceLog extends Model {
    /**
     * Helper method for defining associations.
     * This method is not a part of Sequelize lifecycle.
     * The `models/index` file will call this method automatically.
     */
    static associate(models) {
      // define association here
    }
  }
  AttendanceLog.init(
    {
      EmployeeCode: {
        type: DataTypes.STRING(10),
        allowNull: false,
      },
      LogDate: {
        type: DataTypes.DATEONLY,
        allowNull: false,
      },
      LogDateTime: {
        type: DataTypes.CHAR,
        allowNull: false,
      },
    },
    {
      sequelize,
      modelName: "AttendanceLog",
      id: false,
      createdAt: false,
      updatedAt: false,
    }
  );
  AttendanceLog.removeAttribute("id");
  return AttendanceLog;
};
