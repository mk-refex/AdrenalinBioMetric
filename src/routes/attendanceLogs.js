const router = require("express").Router();
const attendance = require("../controllers/attendanceLogs");
const auth = require("../middlewares/auth");

router.route("/attendance_logs").get(auth.authCheck,attendance.getAttendanceLogs);
router.route("/attendance_logs").post(auth.authCheck, attendance.createTravelApprovedLogs);

// router.route("/attendance_logs_between").get(auth.authCheck, attendance.attendanceLogsBetween);

module.exports = router;
