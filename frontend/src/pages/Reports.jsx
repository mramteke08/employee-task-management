import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import AppShell from "../components/AppShell";
import api from "../services/api";

function escapeCsv(value) {
  const text = String(value ?? "");
  if (text.includes(",") || text.includes('"') || text.includes("\n")) {
    return `"${text.replaceAll('"', '""')}"`;
  }
  return text;
}

function Reports() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  async function fetchReportData() {
    setIsLoading(true);
    setError("");

    try {
      const [taskRes, employeeRes] = await Promise.all([
        api.get("/tasks"),
        api.get("/employees"),
      ]);
      setTasks(taskRes.data.tasks || []);
      setEmployees(employeeRes.data.employees || []);
    } catch (err) {
      console.log(err);
      setError("Unable to load reports.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchReportData();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const employeeReport = useMemo(() => {
    return employees.map((employee) => {
      const assignedTasks = tasks.filter(
        (task) => Number(task.assigned_employee) === Number(employee.id),
      );
      const completed = assignedTasks.filter(
        (task) => task.status === "Completed",
      ).length;
      const pending = assignedTasks.filter(
        (task) => task.status === "Pending",
      ).length;
      const inProgress = assignedTasks.filter(
        (task) => task.status === "In Progress",
      ).length;
      const progress =
        assignedTasks.length > 0
          ? Math.round((completed / assignedTasks.length) * 100)
          : 0;

      return {
        id: employee.id,
        name: employee.name,
        department: employee.department,
        designation: employee.designation,
        total: assignedTasks.length,
        pending,
        inProgress,
        completed,
        progress,
      };
    });
  }, [employees, tasks]);

  const totalCompleted = tasks.filter((task) => task.status === "Completed").length;
  const totalPending = tasks.filter((task) => task.status === "Pending").length;
  const totalInProgress = tasks.filter(
    (task) => task.status === "In Progress",
  ).length;
  const totalProgress =
    tasks.length > 0 ? Math.round((totalCompleted / tasks.length) * 100) : 0;

  const exportCsv = () => {
    const headers = [
      "Employee",
      "Department",
      "Designation",
      "Total Tasks",
      "Pending",
      "In Progress",
      "Completed",
      "Progress",
    ];

    const rows = employeeReport.map((row) => [
      row.name,
      row.department,
      row.designation,
      row.total,
      row.pending,
      row.inProgress,
      row.completed,
      `${row.progress}%`,
    ]);

    const csv = [headers, ...rows]
      .map((row) => row.map(escapeCsv).join(","))
      .join("\n");

    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "employee-task-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <AppShell
      title="Reports"
      subtitle="Employee-wise task report with status counts and progress."
      actions={
        <button
          type="button"
          onClick={exportCsv}
          disabled={employeeReport.length === 0}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Download size={16} />
          Export CSV
        </button>
      }
    >
      {error && (
        <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
          {error}
        </div>
      )}

      <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
          <h3 className="text-lg font-bold text-slate-950">
            Employee Workload Report
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Tasks grouped by employee with progress shown in the same table.
          </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-semibold text-slate-600 sm:grid-cols-4">
            <span className="rounded-md bg-slate-100 px-3 py-2">
              Employees: {isLoading ? "-" : employees.length}
            </span>
            <span className="rounded-md bg-slate-100 px-3 py-2">
              Tasks: {isLoading ? "-" : tasks.length}
            </span>
            <span className="rounded-md bg-emerald-50 px-3 py-2 text-emerald-700">
              Done: {isLoading ? "-" : totalCompleted}
            </span>
            <span className="rounded-md bg-teal-50 px-3 py-2 text-teal-700">
              Progress: {isLoading ? "-" : `${totalProgress}%`}
            </span>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1040px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-[0.12em] text-slate-500">
              <tr>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Pending</th>
                <th className="px-4 py-3">In Progress</th>
                <th className="px-4 py-3">Completed</th>
                <th className="px-4 py-3">Progress</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    <td className="px-4 py-4" colSpan="8">
                      <Skeleton height={28} />
                    </td>
                  </tr>
                ))
              ) : employeeReport.length === 0 ? (
                <tr>
                  <td className="px-4 py-8 text-center text-slate-500" colSpan="8">
                    No report data found.
                  </td>
                </tr>
              ) : (
                employeeReport.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-semibold text-slate-950">
                      {row.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{row.department}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {row.designation}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-700">
                      {row.total}
                    </td>
                    <td className="px-4 py-3 text-amber-700">{row.pending}</td>
                    <td className="px-4 py-3 text-sky-700">{row.inProgress}</td>
                    <td className="px-4 py-3 text-emerald-700">
                      {row.completed}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-2 w-28 overflow-hidden rounded-full bg-slate-200">
                          <div
                            className="h-full rounded-full bg-teal-600"
                            style={{ width: `${row.progress}%` }}
                          />
                        </div>
                        <span className="min-w-10 text-sm font-bold text-slate-700">
                          {row.progress}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))
              )}
              {!isLoading && employeeReport.length > 0 && (
                <tr className="bg-slate-950 text-white">
                  <td className="px-4 py-3 font-bold">Total</td>
                  <td className="px-4 py-3">-</td>
                  <td className="px-4 py-3">-</td>
                  <td className="px-4 py-3 font-bold">{tasks.length}</td>
                  <td className="px-4 py-3 font-bold">{totalPending}</td>
                  <td className="px-4 py-3 font-bold">{totalInProgress}</td>
                  <td className="px-4 py-3 font-bold">{totalCompleted}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="h-2 w-28 overflow-hidden rounded-full bg-white/20">
                        <div
                          className="h-full rounded-full bg-teal-300"
                          style={{ width: `${totalProgress}%` }}
                        />
                      </div>
                      <span className="min-w-10 text-sm font-bold">
                        {totalProgress}%
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}

export default Reports;
