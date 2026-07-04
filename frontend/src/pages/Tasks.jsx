import { useEffect, useMemo, useState } from "react";
import DatePicker from "react-datepicker";
import Select from "react-select";
import { motion } from "framer-motion";
import { CalendarDays, Edit3, Plus, Trash2 } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { ClipLoader } from "react-spinners";
import AppShell from "../components/AppShell";
import api from "../services/api";

const emptyTask = {
  title: "",
  description: "",
  priority: "Medium",
  status: "Pending",
  start_date: "",
  due_date: "",
  assigned_employee: "",
};

const priorityClasses = {
  High: "bg-rose-50 text-rose-700 border-rose-200",
  Medium: "bg-amber-50 text-amber-700 border-amber-200",
  Low: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

const statusClasses = {
  Pending: "bg-amber-50 text-amber-700 border-amber-200",
  "In Progress": "bg-sky-50 text-sky-700 border-sky-200",
  Completed: "bg-emerald-50 text-emerald-700 border-emerald-200",
};

function formatDate(value) {
  if (!value) return "-";
  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function toDateInput(value) {
  if (!value) return "";
  return new Date(value).toISOString().slice(0, 10);
}

function toDateObject(value) {
  if (!value) return null;
  return new Date(value);
}

function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState(emptyTask);
  const [selectedId, setSelectedId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("All");

  async function fetchPageData() {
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
      setError("Unable to load tasks.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPageData();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const filteredTasks = useMemo(() => {
    if (filter === "All") return tasks;
    return tasks.filter((task) => task.status === filter);
  }, [filter, tasks]);

  const employeeOptions = employees.map((employee) => ({
    value: employee.id,
    label: employee.name,
  }));

  const statusOptions = [
    { value: "All", label: "All statuses" },
    { value: "Pending", label: "Pending" },
    { value: "In Progress", label: "In Progress" },
    { value: "Completed", label: "Completed" },
  ];

  const priorityOptions = [
    { value: "Low", label: "Low" },
    { value: "Medium", label: "Medium" },
    { value: "High", label: "High" },
  ];

  const openAddModal = () => {
    setSelectedId(null);
    setFormData({
      ...emptyTask,
      assigned_employee: employees[0]?.id || "",
    });
    setShowModal(true);
  };

  const openEditModal = (task) => {
    setSelectedId(task.id);
    setFormData({
      title: task.title || "",
      description: task.description || "",
      priority: task.priority || "Medium",
      status: task.status || "Pending",
      start_date: toDateInput(task.start_date),
      due_date: toDateInput(task.due_date),
      assigned_employee: task.assigned_employee || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedId(null);
    setFormData(emptyTask);
  };

  const saveTask = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      if (selectedId) {
        await api.put(`/tasks/update/${selectedId}`, formData);
      } else {
        await api.post("/tasks/add", formData);
      }

      toast.success(selectedId ? "Task updated" : "Task created");
      closeModal();
      fetchPageData();
    } catch (err) {
      console.log(err);
      toast.error(err.response?.data?.message || "Operation failed");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteTask = async (id) => {
    const result = await Swal.fire({
      title: "Delete task?",
      text: "This task will be removed from the board.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Delete",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/tasks/delete/${id}`);
      toast.success("Task deleted");
      fetchPageData();
    } catch (err) {
      console.log(err);
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <AppShell
      title="Tasks"
      subtitle="Assign work, set dates, and keep task status current."
      actions={
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={employees.length === 0}
        >
          <Plus size={16} />
          Add Task
        </button>
      }
    >
      <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-950">Task Board</h3>
            <p className="mt-1 text-sm text-slate-500">
              {tasks.length} total tasks
            </p>
          </div>

          <div className="w-full sm:max-w-56">
            <Select
              value={statusOptions.find((option) => option.value === filter)}
              onChange={(option) => setFilter(option.value)}
              options={statusOptions}
              classNamePrefix="task-select"
              isSearchable={false}
            />
          </div>
        </div>

        {employees.length === 0 && !isLoading && (
          <div className="m-4 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800">
            Add at least one employee before creating tasks.
          </div>
        )}

        {error && (
          <div className="m-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[960px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-[0.12em] text-slate-500">
              <tr>
                <th className="px-4 py-3">Task</th>
                <th className="px-4 py-3">Employee</th>
                <th className="px-4 py-3">Priority</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Start</th>
                <th className="px-4 py-3">Due</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    <td className="px-4 py-4" colSpan="7">
                      <Skeleton height={30} />
                    </td>
                  </tr>
                ))
              ) : filteredTasks.length === 0 ? (
                <tr>
                  <td className="px-4 py-8 text-center text-slate-500" colSpan="7">
                    No tasks found.
                  </td>
                </tr>
              ) : (
                filteredTasks.map((task, index) => (
                  <motion.tr
                    key={task.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-4 py-3">
                      <p className="font-semibold text-slate-950">{task.title}</p>
                      <p className="mt-1 max-w-xs truncate text-xs text-slate-500">
                        {task.description || "No description"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {task.employee_name || "Unassigned"}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-md border px-2 py-1 text-xs font-bold ${
                          priorityClasses[task.priority] || priorityClasses.Medium
                        }`}
                      >
                        {task.priority}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`rounded-md border px-2 py-1 text-xs font-bold ${
                          statusClasses[task.status] || statusClasses.Pending
                        }`}
                      >
                        {task.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDate(task.start_date)}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {formatDate(task.due_date)}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(task)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
                        >
                          <Edit3 size={13} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTask(task.id)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-700 transition hover:bg-rose-50"
                        >
                          <Trash2 size={13} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showModal && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-slate-950/55 px-4 py-6">
          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-lg bg-white p-6 shadow-xl"
          >
            <div className="mb-5">
              <h3 className="text-xl font-bold text-slate-950">
                {selectedId ? "Edit Task" : "Add Task"}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Set assignment, priority, status, and delivery dates.
              </p>
            </div>

            <form onSubmit={saveTask} className="space-y-4">
              <input
                type="text"
                placeholder="Task title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
                required
              />

              <textarea
                placeholder="Description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                className="min-h-24 w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
              />

              <div className="grid gap-4 sm:grid-cols-3">
                <Select
                  value={
                    employeeOptions.find(
                      (option) => option.value === formData.assigned_employee,
                    ) || null
                  }
                  onChange={(option) =>
                    setFormData({
                      ...formData,
                      assigned_employee: option?.value || "",
                    })
                  }
                  options={employeeOptions}
                  placeholder="Select employee"
                  classNamePrefix="task-select"
                />

                <Select
                  value={priorityOptions.find(
                    (option) => option.value === formData.priority,
                  )}
                  onChange={(option) =>
                    setFormData({ ...formData, priority: option.value })
                  }
                  options={priorityOptions}
                  classNamePrefix="task-select"
                  isSearchable={false}
                />

                <Select
                  value={statusOptions
                    .filter((option) => option.value !== "All")
                    .find((option) => option.value === formData.status)}
                  onChange={(option) =>
                    setFormData({ ...formData, status: option.value })
                  }
                  options={statusOptions.filter((option) => option.value !== "All")}
                  classNamePrefix="task-select"
                  isSearchable={false}
                />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Start date
                  </span>
                  <div className="relative">
                    <CalendarDays
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                    />
                  <DatePicker
                    selected={toDateObject(formData.start_date)}
                    onChange={(date) =>
                      setFormData({
                        ...formData,
                        start_date: date ? toDateInput(date) : "",
                      })
                    }
                    dateFormat="yyyy-MM-dd"
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
                    required
                  />
                  </div>
                </label>

                <label className="block">
                  <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                    Due date
                  </span>
                  <div className="relative">
                    <CalendarDays
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 z-10 -translate-y-1/2 text-slate-400"
                    />
                  <DatePicker
                    selected={toDateObject(formData.due_date)}
                    onChange={(date) =>
                      setFormData({
                        ...formData,
                        due_date: date ? toDateInput(date) : "",
                      })
                    }
                    minDate={toDateObject(formData.start_date)}
                    dateFormat="yyyy-MM-dd"
                    className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
                    required
                  />
                  </div>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeModal}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="rounded-lg bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isSaving ? <ClipLoader color="#fff" size={16} /> : "Save"}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </AppShell>
  );
}

export default Tasks;
