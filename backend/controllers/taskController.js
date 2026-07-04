const db = require("../config/db");

// Create Task
const createTask = (req, res) => {
  const {
    title,
    description,
    priority,
    status,
    start_date,
    due_date,
    assigned_employee,
  } = req.body;

  // Validation
  if (
    !title ||
    !priority ||
    !start_date ||
    !due_date ||
    !assigned_employee
  ) {
    return res.status(400).json({
      success: false,
      message: "Required fields are missing",
    });
  }

  // Due date validation
  if (new Date(due_date) < new Date(start_date)) {
    return res.status(400).json({
      success: false,
      message: "Due Date cannot be earlier than Start Date",
    });
  }

  db.query(
    `INSERT INTO tasks
    (title, description, priority, status, start_date, due_date, assigned_employee)
    VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      title,
      description,
      priority,
      status || "Pending",
      start_date,
      due_date,
      assigned_employee,
    ],
    (err) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message,
        });
      }

      return res.status(201).json({
        success: true,
        message: "Task created successfully",
      });
    }
  );
};

// Get All Tasks
const getAllTasks = (req, res) => {
  const query = `
    SELECT
      tasks.*,
      employees.name AS employee_name
    FROM tasks
    LEFT JOIN employees
      ON tasks.assigned_employee = employees.id
  `;

  db.query(query, (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: err.message,
      });
    }

    return res.status(200).json({
      success: true,
      tasks: result,
    });
  });
};

// Update Task
const updateTask = (req, res) => {
  const { id } = req.params;

  const {
    title,
    description,
    priority,
    status,
    start_date,
    due_date,
    assigned_employee,
  } = req.body;

  db.query(
    `UPDATE tasks
     SET title=?, description=?, priority=?, status=?,
         start_date=?, due_date=?, assigned_employee=?
     WHERE id=?`,
    [
      title,
      description,
      priority,
      status,
      start_date,
      due_date,
      assigned_employee,
      id,
    ],
    (err) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: err.message,
        });
      }

      return res.status(200).json({
        success: true,
        message: "Task updated successfully",
      });
    }
  );
};

// Delete Task
const deleteTask = (req, res) => {
  const { id } = req.params;

  db.query(
    "DELETE FROM tasks WHERE id = ?",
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
          message: "Task not found",
        });
      }

      return res.status(200).json({
        success: true,
        message: "Task deleted successfully",
      });
    }
  );
};

module.exports = {
  createTask,
  getAllTasks,
  updateTask,
  deleteTask,
};

