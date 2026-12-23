require("dotenv").config();
const express = require("express");
const cors = require("cors");
const bodyParser = require("body-parser");
const db = require("./src/models"); // Sequelize models directory
const status = require("./src/helpers/Response");

const app = express();

// Middleware to parse incoming JSON data ==================================
app.use(express.json({ limit: "10mb" }));
app.use(bodyParser.urlencoded({ limit: "10mb", extended: true }));

// Configuration for CORS Origin ------------------------------------------------------
// app.use(
//   cors({
//     origin: ["http://localhost:3000", "http://192.168.14.121:3000"],
//     methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
//     credentials: true,
//   })
// );
app.use(cors()); // To allow all orgins =============================

// Routes
app.use("/auth",require("./src/routes/auth"));

app.use("/api", require("./src/routes/attendanceLogs"));

app.all("/api/*", (req, res) => {
  return status.ResponseStatus(res, 404, "Endpoint Not Found");
});

// Sync the database and confirm connection
db.sequelize
  .authenticate()
  .then(() => {
    console.log(
      "Connection to the database has been established successfully."
    );
    return db.sequelize.sync(); // create missing tables only; do not alter existing AttendanceLogs 
  })
  .then(() => {
    console.log("Database synchronized");
    const PORT = process.env.PORT || 3000;
    app.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Unable to connect to the database:", err);
  });
