const { sequelize } = require("../models");
const status = require("../helpers/Response");
module.exports = {
  getTodayAttendanceLogs: async (req, res) => {
    try {
      const [result, metadata] =
        await sequelize.query(`SELECT [EmployeeCode] [emp_code]
      ,[LogDate] [log_date]
      ,min([LogDateTime]) [in_time], max([LogDateTime]) [out_time]
  FROM [ADRENALIN_ATTENDANCE].[dbo].[AttendanceLogs] WHERE [LogDate] = CAST(CURRENT_TIMESTAMP AS DATE) GROUP BY [EmployeeCode], [LogDate]`);
      return status.ResponseStatus(res, 200, "Attendance logs", result);
    } catch (error) {
      console.log(error);
      return status.ResponseStatus(res, 500, "Internal server error", error);
    }
  },
};
