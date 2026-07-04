const cors = require("cors");



const dashboardRoutes = require("./routes/dashboardRoutes");

const taskRoutes = require("./routes/taskRoutes");

const employeeRoutes = require("./routes/employeeRoutes");

const authRoutes = require("./routes/authRoutes");

const db = require("./config/db");

const express = require("express");

const app = express();

app.use(cors());     

app.use(express.json());

app.use("/api/auth", authRoutes);

app.use("/api/employees", employeeRoutes);

app.use("/api/tasks", taskRoutes);

app.use("/api/dashboard", dashboardRoutes);

app.get("/", (req, res) => {
  res.send("Employee Task Management API is Running...");
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});