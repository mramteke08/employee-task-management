import { useState } from "react";
import { motion } from "framer-motion";
import { FiBriefcase, FiLock, FiMail, FiUser } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import { ClipLoader } from "react-spinners";
import api from "../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [fullName, setFullName] = useState("");
  const [password, setPassword] = useState("");
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const switchMode = (nextMode) => {
    setMode(nextMode);
    resetMessages();
    setPassword("");
  };

  const handleLogin = async (e) => {
    e.preventDefault();
    resetMessages();
    setIsLoading(true);

    try {
      const res = await api.post("/auth/login", {
        email,
        password,
      });

      localStorage.setItem("token", res.data.token);
      navigate("/dashboard");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    } finally {
      setIsLoading(false);
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    resetMessages();
    setIsLoading(true);

    try {
      await api.post("/auth/register", {
        full_name: fullName,
        email,
        password,
        role: "Admin",
      });

      setSuccess("Account created. Please login with your credentials.");
      setMode("login");
      setFullName("");
      setPassword("");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen bg-slate-100 lg:grid-cols-[1.1fr_0.9fr]">
      <section className="hidden min-h-screen bg-slate-950 px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.22em] text-teal-300">
            <FiBriefcase />
            Team Desk
          </p>
          <h1 className="mt-5 max-w-xl text-5xl font-bold leading-tight">
            Manage employees and tasks from one focused workspace.
          </h1>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15, duration: 0.45 }}
          className="max-w-xl rounded-lg border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/20"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div>
              <p className="text-sm font-semibold text-slate-100">
                Today Overview
              </p>
              <p className="mt-1 text-xs text-slate-400">
                Team workload and delivery status
              </p>
            </div>
            <span className="rounded-md bg-teal-400/15 px-3 py-1 text-xs font-bold text-teal-200">
              Live
            </span>
          </div>

          <div className="mt-5 grid grid-cols-3 gap-3">
            {[
              ["24", "Employees"],
              ["18", "Open tasks"],
              ["72%", "Done"],
            ].map(([value, label]) => (
              <div key={label} className="rounded-lg bg-slate-900 p-4">
                <p className="text-2xl font-bold text-white">{value}</p>
                <p className="mt-1 text-xs font-medium text-slate-400">
                  {label}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-5 space-y-3">
            {["Design review", "Employee onboarding", "Sprint handoff"].map(
              (item, index) => (
                <motion.div
                  key={item}
                  initial={{ width: "65%" }}
                  animate={{ width: ["65%", `${82 - index * 10}%`, "65%"] }}
                  transition={{
                    duration: 2.8,
                    repeat: Infinity,
                    delay: index * 0.25,
                  }}
                  className="h-3 rounded-full bg-teal-300/70"
                />
              ),
            )}
          </div>
        </motion.div>

        <div className="grid grid-cols-3 gap-4">
          {["Employee records", "Task tracking", "Team progress"].map(
            (item) => (
              <div
                key={item}
                className="rounded-lg border border-white/15 bg-white/5 p-4"
              >
                <p className="text-sm font-semibold text-slate-100">{item}</p>
              </div>
            ),
          )}
        </div>
      </section>

      <section className="flex items-center justify-center px-4 py-10 sm:px-6">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className="w-full max-w-md rounded-lg border border-slate-200 bg-white p-6 shadow-sm sm:p-8"
        >
          <div className="mb-6">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-teal-700">
              {mode === "login" ? "Sign in" : "Register"}
            </p>
            <h2 className="mt-2 text-3xl font-bold text-slate-950">
              Employee Task Management
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              {mode === "login"
                ? "Use your admin account to continue."
                : "Create an account to start managing work."}
            </p>
          </div>

          <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => switchMode("login")}
              className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                mode === "login"
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-500 hover:text-slate-950"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => switchMode("register")}
              className={`rounded-md px-3 py-2 text-sm font-semibold transition ${
                mode === "register"
                  ? "bg-white text-slate-950 shadow-sm"
                  : "text-slate-500 hover:text-slate-950"
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="mb-4 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700">
              {success}
            </div>
          )}

          <form
            onSubmit={mode === "login" ? handleLogin : handleRegister}
            className="space-y-4"
          >
            {mode === "register" && (
              <label className="block">
                <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                  Full Name
                </span>
                <div className="relative">
                  <FiUser className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Your full name"
                    className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-3 text-slate-950 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                  />
                </div>
              </label>
            )}

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                Email
              </span>
              <div className="relative">
                <FiMail className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  placeholder="name@company.com"
                  className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-3 text-slate-950 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-semibold text-slate-700">
                Password
              </span>
              <div className="relative">
                <FiLock className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  placeholder="Enter password"
                  className="w-full rounded-lg border border-slate-300 py-3 pl-10 pr-3 text-slate-950 outline-none transition focus:border-teal-600 focus:ring-4 focus:ring-teal-100"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </label>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full rounded-lg bg-slate-950 px-4 py-3 font-semibold text-white transition hover:bg-teal-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isLoading ? (
                <ClipLoader color="#fff" size={18} />
              ) : mode === "login" ? (
                "Login"
              ) : (
                "Create Account"
              )}
            </button>
          </form>
        </motion.div>
      </section>
    </div>
  );
}

export default Login;
