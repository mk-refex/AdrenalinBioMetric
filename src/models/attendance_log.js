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
        type: DataTypes.DATE,
        allowNull: false,
      },
      IsTravelApproved: {
        type: DataTypes.BOOLEAN,
        allowNull: false,
        defaultValue: false,
      },
    },
    {
      sequelize,
      modelName: "AttendanceLogs",
      tableName: "AttendanceLogs",
      freezeTableName: true,
      timestamps: false,
    }
  );
  AttendanceLog.removeAttribute("id");
  return AttendanceLog;
};
