const express = require("express");

const router = express.Router();

const {
  addEmployee,
  getAllEmployees,
  updateEmployee,
  deleteEmployee,
} = require("../controllers/employeeController");

router.post("/add", addEmployee);

router.get("/", getAllEmployees);

router.put("/update/:id", updateEmployee);

router.delete("/delete/:id", deleteEmployee);

module.exports = router;