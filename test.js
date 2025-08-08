const Sequelize = require("sequelize");

// Database configuration
const sequelize = new Sequelize("etimetracklite1", "sa", "muruku333", {
  host: "localhost\\SQLEXPRESS",
  dialect: "mssql",
  dialectOptions: {
    options: {
      encrypt: true, // Use this if you're on Azure
      trustServerCertificate: true, // Change to false for production environments
    },
  },
});

// Test the connection
sequelize
  .authenticate()
  .then(() => {
    console.log("Connected to MSSQL");
    // Run a simple query
    return sequelize.query("SELECT * FROM dbo.Devices");
  })
  .then(([results, metadata]) => {
    console.log(results); // results will contain the rows returned by the query
  })
  .catch((err) => {
    console.error("Database connection failed: ", err);
  })
  .finally(() => {
    // Close the connection
    sequelize.close();
  });
