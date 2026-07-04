import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Edit3, Plus, Search, Trash2 } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import toast from "react-hot-toast";
import Swal from "sweetalert2";
import { ClipLoader } from "react-spinners";
import AppShell from "../components/AppShell";
import api from "../services/api";

const emptyEmployee = {
  name: "",
  email: "",
  department: "",
  designation: "",
};

function Employees() {
  const [employees, setEmployees] = useState([]);
  const [formData, setFormData] = useState(emptyEmployee);
  const [selectedId, setSelectedId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  async function fetchEmployees() {
    setIsLoading(true);
    setError("");

    try {
      const res = await api.get("/employees");
      setEmployees(res.data.employees || []);
    } catch (err) {
      console.log(err);
      setError("Unable to load employees.");
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchEmployees();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const filteredEmployees = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return employees;

    return employees.filter((employee) =>
      [employee.name, employee.email, employee.department, employee.designation]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(query)),
    );
  }, [employees, search]);

  const openAddModal = () => {
    setSelectedId(null);
    setFormData(emptyEmployee);
    setShowModal(true);
  };

  const openEditModal = (employee) => {
    setSelectedId(employee.id);
    setFormData({
      name: employee.name || "",
      email: employee.email || "",
      department: employee.department || "",
      designation: employee.designation || "",
    });
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setSelectedId(null);
    setFormData(emptyEmployee);
  };

  const saveEmployee = async (e) => {
    e.preventDefault();
    setIsSaving(true);

    try {
      if (selectedId) {
        await api.put(`/employees/update/${selectedId}`, formData);
      } else {
        await api.post("/employees/add", formData);
      }

      toast.success(selectedId ? "Employee updated" : "Employee added");
      closeModal();
      fetchEmployees();
    } catch (err) {
      console.log(err);
      toast.error(err.response?.data?.message || "Operation failed");
    } finally {
      setIsSaving(false);
    }
  };

  const deleteEmployee = async (id) => {
    const result = await Swal.fire({
      title: "Delete employee?",
      text: "This employee record will be removed.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#e11d48",
      confirmButtonText: "Delete",
    });

    if (!result.isConfirmed) return;

    try {
      await api.delete(`/employees/delete/${id}`);
      toast.success("Employee deleted");
      fetchEmployees();
    } catch (err) {
      console.log(err);
      toast.error(err.response?.data?.message || "Delete failed");
    }
  };

  return (
    <AppShell
      title="Employees"
      subtitle="Create, update, search, and maintain employee records."
      actions={
        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 rounded-lg bg-slate-950 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-700"
        >
          <Plus size={16} />
          Add Employee
        </button>
      }
    >
      <section className="rounded-lg border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-950">
              Employee Directory
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              {employees.length} total employees
            </p>
          </div>

          <div className="relative w-full sm:max-w-xs">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search employees"
              className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
            />
          </div>
        </div>

        {error && (
          <div className="m-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
            {error}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-[0.12em] text-slate-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Department</th>
                <th className="px-4 py-3">Designation</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {isLoading ? (
                Array.from({ length: 5 }).map((_, index) => (
                  <tr key={index}>
                    <td className="px-4 py-4" colSpan="6">
                      <Skeleton height={26} />
                    </td>
                  </tr>
                ))
              ) : filteredEmployees.length === 0 ? (
                <tr>
                  <td className="px-4 py-8 text-center text-slate-500" colSpan="6">
                    No employees found.
                  </td>
                </tr>
              ) : (
                filteredEmployees.map((employee, index) => (
                  <motion.tr
                    key={employee.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.03 }}
                    className="hover:bg-slate-50"
                  >
                    <td className="px-4 py-3 font-semibold text-slate-600">
                      #{employee.id}
                    </td>
                    <td className="px-4 py-3 font-semibold text-slate-950">
                      {employee.name}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{employee.email}</td>
                    <td className="px-4 py-3 text-slate-600">
                      {employee.department}
                    </td>
                    <td className="px-4 py-3 text-slate-600">
                      {employee.designation}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(employee)}
                          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:border-teal-300 hover:bg-teal-50 hover:text-teal-700"
                        >
                          <Edit3 size={13} />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteEmployee(employee.id)}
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
            className="w-full max-w-lg rounded-lg bg-white p-6 shadow-xl"
          >
            <div className="mb-5">
              <h3 className="text-xl font-bold text-slate-950">
                {selectedId ? "Edit Employee" : "Add Employee"}
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Fill all fields before saving the employee record.
              </p>
            </div>

            <form onSubmit={saveEmployee} className="space-y-4">
              <input
                type="text"
                placeholder="Full name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
                required
              />

              <input
                type="email"
                placeholder="Email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
                required
              />

              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Department"
                  value={formData.department}
                  onChange={(e) =>
                    setFormData({ ...formData, department: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
                  required
                />

                <input
                  type="text"
                  placeholder="Designation"
                  value={formData.designation}
                  onChange={(e) =>
                    setFormData({ ...formData, designation: e.target.value })
                  }
                  className="w-full rounded-lg border border-slate-300 px-3 py-2.5 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
                  required
                />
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

export default Employees;
