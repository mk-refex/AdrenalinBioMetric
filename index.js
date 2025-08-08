const express = require("express");
const db = require("./src/models"); // Sequelize models directory

const app = express();

// Middleware to parse JSON requests
app.use(express.json());

// Routes
app.use("/api", require("./src/routes/attendanceLogs"));

// Sync the database and confirm connection
db.sequelize
  .authenticate()
  .then(() => {
    console.log(
      "Connection to the database has been established successfully."
    );
    return db.sequelize.sync({ force: true }); // sync models, use `force: true` to drop tables and recreate them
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
