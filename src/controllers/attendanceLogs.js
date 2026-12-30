const { sequelize } = require("../models");
const status = require("../helpers/Response");
const moment = require("moment");

const DATE_FORMATS = ["DD-MM-YYYY", "YYYY-MM-DD"];

const parseDutyDate = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }
  const parsedDate = moment(value.trim(), DATE_FORMATS, true);
  return parsedDate.isValid() ? parsedDate.startOf("day") : null;
};

const isOffDay = (date) => {
  const weekday = date.day();
  if (weekday === 0) {
    return true;
  }
  if (weekday === 6) {
    const saturdayNumber = Math.ceil(date.date() / 7);
    return saturdayNumber === 2 || saturdayNumber === 4;
  }
  return false;
};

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
          return status.ResponseStatus(res, 400, "Invalid start date format. Please provide a valid date in DD-MM-YYYY or DD-MM-YYYY HH:mm:ss format.");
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
            return status.ResponseStatus(res, 400, "Invalid end date format. Please provide a valid date in DD-MM-YYYY or DD-MM-YYYY HH:mm:ss format.");
          }
          endDate = endDate.endOf("day"); // If only date is provided, set time to 23:59:59
        }
      } else {
        // If end is not provided, set to current time
        endDate = moment();
      }

      // Check if start date is greater than end date
      if (startDate.isAfter(endDate)) {
        return status.ResponseStatus(res, 400, "Start date cannot be greater than end date.");
      }

      // Execute query to fetch attendance logs between the start and end dates
      const [result, metadata] = await sequelize.query(`
        SELECT [EmployeeCode] AS [emp_code],
               [LogDate] AS [log_date],
               MIN([LogDateTime]) AS [in_time],
               MAX([LogDateTime]) AS [out_time],
               MAX(CAST([OnDuty] AS INT)) AS [on_duty]
        FROM [ADRENALIN_ATTENDANCE].[dbo].[AttendanceLogs]
        WHERE [LogDateTime] BETWEEN :startDate AND :endDate
        GROUP BY [EmployeeCode], [LogDate]
      `, {
        replacements: {
          startDate: startDate.format("YYYY-MM-DD HH:mm:ss"),
          endDate: endDate.format("YYYY-MM-DD HH:mm:ss")
        }
      });

      const logs = result.map((row) => {
        const item = {
          emp_code: row.emp_code,
          log_date: row.log_date,
          in_time: row.in_time,
          out_time: row.out_time,
        };
        if (row.on_duty === true || row.on_duty === 1) {
          item.on_duty = true;
        }
        return item;
      });

      // Return the response with logs
      return status.ResponseStatus(res, 200, "Attendance logs fetched successfully", logs);
    } catch (error) {
      console.log(error);
      return status.ResponseStatus(res, 500, "Internal server error", error);
    }
  },
  createOnDutyLogs: async (req, res) => {
    try {
      const { emp_code, on_duty_from, on_duty_to } = req.body;

      if (!emp_code || typeof emp_code !== "string" || !emp_code.trim()) {
        return status.ResponseStatus(res, 400, "emp_code is required");
      }

      if (!on_duty_from || !on_duty_to) {
        return status.ResponseStatus(res, 400, "on_duty_from and on_duty_to are required");
      }

      const employeeCode = emp_code.trim();
      if (employeeCode.length > 10) {
        return status.ResponseStatus(res, 400, "emp_code cannot be longer than 10 characters");
      }

      const fromDate = parseDutyDate(on_duty_from);
      const toDate = parseDutyDate(on_duty_to);
      if (!fromDate || !toDate) {
        return status.ResponseStatus(
          res,
          400,
          "Invalid date format. Please provide on_duty_from and on_duty_to in DD-MM-YYYY or YYYY-MM-DD format."
        );
      }

      if (fromDate.isAfter(toDate)) {
        return status.ResponseStatus(res, 400, "on_duty_from cannot be greater than on_duty_to.");
      }

      const parsedDates = [];
      const currentDate = fromDate.clone();
      while (currentDate.isSameOrBefore(toDate)) {
        if (!isOffDay(currentDate)) {
          parsedDates.push(currentDate.clone());
        }
        currentDate.add(1, "day");
      }

      if (parsedDates.length === 0) {
        return status.ResponseStatus(
          res,
          400,
          "No working days found between on_duty_from and on_duty_to."
        );
      }

      const created = [];
      for (const parsedDate of parsedDates) {
        const logDate = parsedDate.format("YYYY-MM-DD");
        const inTime = `${logDate} 09:00:00`;
        const outTime = parsedDate.day() === 6 ? `${logDate} 13:00:00` : `${logDate} 17:30:00`;

        const [existing] = await sequelize.query(
          `
          SELECT COUNT(*) AS [record_count]
          FROM [ADRENALIN_ATTENDANCE].[dbo].[AttendanceLogs]
          WHERE [EmployeeCode] = :employeeCode
            AND [LogDate] = :logDate
            AND [OnDuty] = 1
            AND ([LogDateTime] = :inTime OR [LogDateTime] = :outTime)
          `,
          {
            replacements: {
              employeeCode,
              logDate,
              inTime,
              outTime,
            },
          }
        );

        if (existing[0] && Number(existing[0].record_count) >= 2) {
          created.push({
            emp_code: employeeCode,
            log_date: logDate,
            in_time: inTime,
            out_time: outTime,
            on_duty: true,
            skipped: true,
          });
          continue;
        }

        await sequelize.query(
          `
          INSERT INTO [ADRENALIN_ATTENDANCE].[dbo].[AttendanceLogs]
            ([EmployeeCode], [LogDate], [LogDateTime], [OnDuty])
          VALUES
            (:employeeCode, :logDate, :inTime, 1),
            (:employeeCode, :logDate, :outTime, 1)
          `,
          {
            replacements: {
              employeeCode,
              logDate,
              inTime,
              outTime,
            },
          }
        );

        created.push({
          emp_code: employeeCode,
          log_date: logDate,
          in_time: inTime,
          out_time: outTime,
          on_duty: true,
        });
      }

      return status.ResponseStatus(
        res,
        201,
        "On duty attendance logs created successfully",
        created
      );
    } catch (error) {
      console.log(error);
      return status.ResponseStatus(res, 500, "Internal server error", error);
    }
  },
};
