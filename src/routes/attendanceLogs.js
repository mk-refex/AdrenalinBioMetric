const router = require("express").Router();
const attendance = require("../controllers/attendanceLogs");

router.route("/attendance_logs").get(attendance.getTodayAttendanceLogs);

module.exports = router;
