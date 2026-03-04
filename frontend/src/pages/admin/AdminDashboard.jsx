import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getTenants } from "../../api/tenantApi";
import { getAllUsers } from "../../api/userApi";
import Footer from "../../components/layout/Footer";
import Spinner from "../../components/common/Spinner";

function StatCard({ label, value, icon, color, to }) {
  const content = (
    <div
      className={`bg-white border border-stone-100 rounded-2xl p-6 hover:shadow-md transition-shadow flex items-center gap-5`}
    >
      <div
        className={`w-12 h-12 rounded-xl flex items-center justify-center ${color}`}
      >
        {icon}
      </div>
      <div>
        <p className="text-2xl font-bold text-stone-900">{value}</p>
        <p className="text-sm text-stone-500">{label}</p>
      </div>
    </div>
  );
  return to ? <Link to={to}>{content}</Link> : content;
}

export default function AdminDashboard() {
  const [tenants, setTenants] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getTenants(), getAllUsers()])
      .then(([t, u]) => {
        setTenants(t.data);
        setUsers(u.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );

  return (
    <div className="min-h-screen flex flex-col bg-amber-50">
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-stone-900">Admin Dashboard</h1>
          <p className="text-sm text-stone-500 mt-1">
            Platform overview and management
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          <StatCard
            label="Total Tenants"
            value={tenants.length}
            to="/admin/tenants"
            color="bg-violet-100"
            icon={
              <svg
                className="w-6 h-6 text-violet-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"
                />
              </svg>
            }
          />
          <StatCard
            label="Total Users"
            value={users.length}
            to="/admin/users"
            color="bg-blue-100"
            icon={
              <svg
                className="w-6 h-6 text-blue-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            }
          />
          <StatCard
            label="Admin Users"
            value={users.filter((u) => u.is_admin).length}
            color="bg-emerald-100"
            icon={
              <svg
                className="w-6 h-6 text-emerald-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"
                />
              </svg>
            }
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/admin/tenants"
            className="group bg-white border border-stone-100 rounded-2xl p-6 hover:shadow-md hover:border-violet-200 transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-stone-900">Manage Tenants</h3>
              <svg
                className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>
            <p className="text-sm text-stone-500">
              Add, view, and remove tenant brands from the platform.
            </p>
          </Link>
          <Link
            to="/admin/users"
            className="group bg-white border border-stone-100 rounded-2xl p-6 hover:shadow-md hover:border-blue-200 transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold text-stone-900">Manage Users</h3>
              <svg
                className="w-4 h-4 text-stone-400 group-hover:translate-x-1 transition-transform"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9 5l7 7-7 7"
                />
              </svg>
            </div>
            <p className="text-sm text-stone-500">
              View all platform users and their roles.
            </p>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
