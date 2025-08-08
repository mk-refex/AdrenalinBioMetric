const sql = require("mssql");

const config = {
  user: "sa",
  password: "muruku333",
  server: "localhost\\SQLEXPRESS", // e.g., 'localhost' or 'RIL-MURUGESHK-1\\SQLEXPRESS'
  database: "etimetracklite1",
  options: {
    encrypt: true, // Use this if you're on Azure
    trustServerCertificate: true, // Change to false for production environments
  },
};

sql
  .connect(config)
  .then((pool) => {
    if (pool.connected) {
      console.log("Connected to MSSQL");
    }
    return pool;
  })
  .catch((err) => {
    console.error("Database connection failed: ", err);
  });

sql
  .connect(config)
  .then((pool) => {
    return pool.request().query("SELECT * FROM dbo.Devices");
  })
  .then((result) => {
    console.log(result.recordset);
  })
  .catch((err) => {
    console.error(err);
  });
