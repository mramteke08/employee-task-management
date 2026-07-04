import { useEffect, useState } from "react";
import CountUpModule from "react-countup";
import { motion } from "framer-motion";
import { CheckCircle2, Clock3, ListTodo, Users } from "lucide-react";
import Skeleton from "react-loading-skeleton";
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import AppShell from "../components/AppShell";
import api from "../services/api";

const CountUp = CountUpModule.default || CountUpModule;

function Dashboard() {
  const [dashboard, setDashboard] = useState({
    totalEmployees: 0,
    totalTasks: 0,
    pendingTasks: 0,
    completedTasks: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  async function fetchDashboard() {
    try {
      const res = await api.get("/dashboard");
      setDashboard(res.data.dashboard);
    } catch (error) {
      console.log(error);
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchDashboard();
    }, 0);

    return () => clearTimeout(timer);
  }, []);

  const stats = [
    {
      label: "Employees",
      value: dashboard.totalEmployees,
      tone: "border-teal-200 bg-teal-50 text-teal-700",
      icon: Users,
    },
    {
      label: "Total Tasks",
      value: dashboard.totalTasks,
      tone: "border-sky-200 bg-sky-50 text-sky-700",
      icon: ListTodo,
    },
    {
      label: "Pending Tasks",
      value: dashboard.pendingTasks,
      tone: "border-amber-200 bg-amber-50 text-amber-700",
      icon: Clock3,
    },
    {
      label: "Completed",
      value: dashboard.completedTasks,
      tone: "border-emerald-200 bg-emerald-50 text-emerald-700",
      icon: CheckCircle2,
    },
  ];

  const completionRate =
    dashboard.totalTasks > 0
      ? Math.round((dashboard.completedTasks / dashboard.totalTasks) * 100)
      : 0;

  const chartData = [
    { name: "Pending", tasks: dashboard.pendingTasks },
    { name: "Completed", tasks: dashboard.completedTasks },
  ];

  return (
    <AppShell
      title="Dashboard"
      subtitle="Live overview of employee capacity and task progress."
    >
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat, index) => {
          const Icon = stat.icon;

          return (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
            className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="mb-5 flex items-center justify-between gap-3">
              <div
                className={`inline-flex rounded-md border px-2.5 py-1 text-xs font-bold uppercase tracking-[0.12em] ${stat.tone}`}
              >
                {stat.label}
              </div>
              <Icon className="text-slate-400" size={20} />
            </div>
            <p className="text-4xl font-bold text-slate-950">
              {isLoading ? (
                <Skeleton width={72} />
              ) : (
                <CountUp end={stat.value} duration={1.2} separator="," />
              )}
            </p>
          </motion.div>
          );
        })}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_0.8fr]">
        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h3 className="text-lg font-bold text-slate-950">
                Completion Rate
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Completed tasks compared with total assigned work.
              </p>
            </div>
            <p className="text-3xl font-bold text-teal-700">
              {isLoading ? (
                <Skeleton width={70} />
              ) : (
                <CountUp end={completionRate} duration={1.2} suffix="%" />
              )}
            </p>
          </div>

          <div className="mt-6 h-3 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-teal-600 transition-all"
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="text-lg font-bold text-slate-950">Work Queue</h3>
          <div className="mt-5 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">
                Pending
              </span>
              <span className="rounded-md bg-amber-50 px-2 py-1 text-sm font-bold text-amber-700">
                {dashboard.pendingTasks}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-slate-600">
                Completed
              </span>
              <span className="rounded-md bg-emerald-50 px-2 py-1 text-sm font-bold text-emerald-700">
                {dashboard.completedTasks}
              </span>
            </div>
          </div>
        </section>
      </div>

      <section className="mt-6 rounded-lg border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-bold text-slate-950">Task Status Chart</h3>
        <div className="mt-5 h-72">
          {isLoading ? (
            <Skeleton height="100%" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="name" tickLine={false} axisLine={false} />
                <YAxis allowDecimals={false} tickLine={false} axisLine={false} />
                <Tooltip cursor={{ fill: "#f1f5f9" }} />
                <Bar dataKey="tasks" fill="#0f766e" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>
      </section>
    </AppShell>
  );
}

export default Dashboard;
