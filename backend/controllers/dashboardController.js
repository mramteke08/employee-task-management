const db = require("../config/db");

const getDashboard = (req, res) => {
  const dashboard = {};

  db.query("SELECT COUNT(*) AS totalEmployees FROM employees", (err, emp) => {
    if (err) return res.status(500).json(err);

    dashboard.totalEmployees = emp[0].totalEmployees;

    db.query("SELECT COUNT(*) AS totalTasks FROM tasks", (err, task) => {
      if (err) return res.status(500).json(err);

      dashboard.totalTasks = task[0].totalTasks;

      db.query(
        "SELECT COUNT(*) AS pendingTasks FROM tasks WHERE status='Pending'",
        (err, pending) => {
          if (err) return res.status(500).json(err);

          dashboard.pendingTasks = pending[0].pendingTasks;

          db.query(
            "SELECT COUNT(*) AS completedTasks FROM tasks WHERE status='Completed'",
            (err, completed) => {
              if (err) return res.status(500).json(err);

              dashboard.completedTasks = completed[0].completedTasks;

              return res.json({
                success: true,
                dashboard,
              });
            }
          );
        }
      );
    });
  });
};

module.exports = { getDashboard };