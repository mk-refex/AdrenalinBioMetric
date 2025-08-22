const { sequelize } = require("../models");
const status = require("../helpers/Response");
const moment = require("moment");
module.exports = {
  // getAttendanceLogs: async (req, res) => {
  //   try {
  //     const [result, metadata] =
  //       await sequelize.query(`SELECT [EmployeeCode] [emp_code]
  //     ,[LogDate] [log_date]
  //     ,min([LogDateTime]) [in_time], max([LogDateTime]) [out_time]
  // FROM [ADRENALIN_ATTENDANCE].[dbo].[AttendanceLogs] WHERE [LogDate] = CAST(CURRENT_TIMESTAMP AS DATE) GROUP BY [EmployeeCode], [LogDate]`);
  //     return status.ResponseStatus(res, 200, "Attendance logs", result);
  //   } catch (error) {
  //     console.log(error);
  //     return status.ResponseStatus(res, 500, "Internal server error", error);
  //   }
  // },
  getAttendanceLogs: async (req, res) => {
    try {
      // Extract query parameters
      let { start, end } = req.query;

      // If both start and end are missing, use today’s date for both
      if (!start && !end) {
        const today = moment().startOf("day"); // Set start to 00:00:00
        start = today.format("DD-MM-YYYY"); // Start date as today
        end = today.endOf("day").format("DD-MM-YYYY"); // End date as today 23:59:59
      }

      // Validate and set start date (default to today if not provided)
      let startDate = moment(start, "DD-MM-YYYY HH:mm:ss", true);
      if (!startDate.isValid()) {
        startDate = moment(start, "DD-MM-YYYY", true); // If only date is provided
        if (!startDate.isValid()) {
          return status.ResponseStatus(
            res,
            400,
            "Invalid start date format. Please provide a valid date in DD-MM-YYYY or DD-MM-YYYY HH:mm:ss format."
          );
        }
        startDate = startDate.startOf("day"); // Set to 00:00:00 if only date is provided
      }

      // Validate and set end date (default to current time if not provided)
      let endDate;
      if (end) {
        endDate = moment(end, "DD-MM-YYYY HH:mm:ss", true);
        if (!endDate.isValid()) {
          endDate = moment(end, "DD-MM-YYYY", true); // Check if end is provided only with date
          if (!endDate.isValid()) {
            return status.ResponseStatus(
              res,
              400,
              "Invalid end date format. Please provide a valid date in DD-MM-YYYY or DD-MM-YYYY HH:mm:ss format."
            );
          }
          endDate = endDate.endOf("day"); // If only date is provided, set time to 23:59:59
        }
      } else {
        // If end is not provided, set to current time
        endDate = moment();
      }

      // Check if start date is greater than end date
      if (startDate.isAfter(endDate)) {
        return status.ResponseStatus(
          res,
          400,
          "Start date cannot be greater than end date."
        );
      }

      // Execute query to fetch attendance logs between the start and end dates
      const [result, metadata] = await sequelize.query(
        `
        SELECT [EmployeeCode] AS [emp_code],
               [LogDate] AS [log_date],
               MIN([LogDateTime]) AS [in_time],
               MAX([LogDateTime]) AS [out_time]
        FROM [ADRENALIN_ATTENDANCE].[dbo].[AttendanceLogs]
        WHERE [LogDateTime] BETWEEN :startDate AND :endDate
        GROUP BY [EmployeeCode], [LogDate]
      `,
        {
          replacements: {
            startDate: startDate.format("YYYY-MM-DD HH:mm:ss"),
            endDate: endDate.format("YYYY-MM-DD HH:mm:ss"),
          },
        }
      );

      // Return the response with logs
      return status.ResponseStatus(
        res,
        200,
        "Attendance logs fetched successfully",
        result
      );
    } catch (error) {
      console.log(error);
      return status.ResponseStatus(res, 500, "Internal server error", error);
    }
  },
};
