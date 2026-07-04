const db = require("../config/db");

// Add Employee
const addEmployee = (req, res) => {
  const { name, email, department, designation } = req.body;

  if (!name || !email || !department || !designation) {
    return res.status(400).json({
      success: false,
      message: "All fields are required",
    });
  }

  db.query(
    "INSERT INTO employees (name, email, department, designation) VALUES (?, ?, ?, ?)",
    [name, email, department, designation],
    (err) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message,
        });
      }

      return res.status(201).json({
        success: true,
        message: "Employee added successfully",
      });
    }
  );
};

// Get All Employees
const getAllEmployees = (req, res) => {
  db.query("SELECT * FROM employees", (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }

    return res.status(200).json({
      success: true,
      employees: result,
    });
  });
};



// Update Employee
const updateEmployee = (req, res) => {
  const { id } = req.params;
  const { name, email, department, designation } = req.body;

  db.query(
    "UPDATE employees SET name=?, email=?, department=?, designation=? WHERE id=?",
    [name, email, department, designation, id],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message,
        });
      }

      return res.status(200).json({
        success: true,
        message: "Employee updated successfully",
      });
    }
  );
};

// Delete Employee
const deleteEmployee = (req, res) => {
  const { id } = req.params;

  db.query(
    "DELETE FROM employees WHERE id = ?",
    [id],
    (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message,
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          success: false,
          message: "Employee not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Employee deleted successfully",
      });
    }
  );
};

module.exports = {
  addEmployee,
  getAllEmployees,
  updateEmployee,
  deleteEmployee,
};