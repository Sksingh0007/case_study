import { useState, useEffect } from "react";
import { getAllUsers } from "../../api/userApi";
import Spinner from "../../components/common/Spinner";
import Footer from "../../components/layout/Footer";

export default function ManageUsers() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterType, setFilterType] = useState("all"); // all, admin, tenant, regular

  useEffect(() => {
    getAllUsers()
      .then((r) => setUsers(r.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filtered = users
    .filter((u) => {
      if (filterType === "regular" && (u.is_admin || u.has_tenant)) return false;
      if (filterType === "tenant" && !u.has_tenant) return false;
      if (filterType === "admin" && !u.is_admin) return false;
      return (
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
      );
    });

  const adminCount = users.filter((u) => u.is_admin).length;
  const tenantCount = users.filter((u) => u.has_tenant && !u.is_admin).length;
  const regularCount = users.filter((u) => !u.has_tenant && !u.is_admin).length;

  return (
    <div className="min-h-screen flex flex-col bg-amber-50">
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-stone-900">Manage Users</h1>
          <p className="text-sm text-stone-500 mt-1">
            All registered platform users
          </p>
        </div>

        <div className="mb-6 grid grid-cols-4 gap-4">
          <div className="bg-white border border-stone-100 rounded-2xl p-4">
            <p className="text-sm text-stone-500">Total Users</p>
            <p className="text-3xl font-bold text-stone-900 mt-1">
              {users.length}
            </p>
          </div>
          <div className="bg-white border border-stone-100 rounded-2xl p-4">
            <p className="text-sm text-stone-500">Admins</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1">
              {adminCount}
            </p>
          </div>
          <div className="bg-white border border-stone-100 rounded-2xl p-4">
            <p className="text-sm text-stone-500">Tenant Sellers</p>
            <p className="text-3xl font-bold text-amber-600 mt-1">
              {tenantCount}
            </p>
          </div>
          <div className="bg-white border border-stone-100 rounded-2xl p-4">
            <p className="text-sm text-stone-500">Regular Users</p>
            <p className="text-3xl font-bold text-blue-600 mt-1">
              {regularCount}
            </p>
          </div>
        </div>

        <div className="mb-5 flex flex-col sm:flex-row gap-4">
          <input
            type="text"
            placeholder="Search by name or email…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white"
          />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white"
          >
            <option value="all">All Users</option>
            <option value="admin">Admins Only</option>
            <option value="tenant">Tenant Sellers Only</option>
            <option value="regular">Regular Users Only</option>
          </select>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner />
          </div>
        ) : (
          <div className="bg-white border border-stone-100 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50">
                  <th className="text-left px-6 py-3 font-semibold text-stone-600">
                    ID
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-stone-600">
                    Name
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-stone-600">
                    Email
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-stone-600">
                    Status
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => (
                  <tr
                    key={u.id}
                    className="border-b border-stone-50 hover:bg-stone-50 transition-colors"
                  >
                    <td className="px-6 py-4 text-stone-400 font-mono text-xs">
                      #{u.id}
                    </td>
                    <td className="px-6 py-4 font-medium text-stone-900">
                      {u.name}
                    </td>
                    <td className="px-6 py-4 text-stone-500">{u.email}</td>
                    <td className="px-6 py-4">
                      {u.is_admin ? (
                        <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-700 text-xs font-semibold px-2.5 py-1 rounded-full">
                          Admin
                        </span>
                      ) : u.has_tenant ? (
                        <div className="flex flex-col gap-1">
                          <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-xs font-semibold px-2.5 py-1 rounded-full w-fit">
                            Tenant Seller
                          </span>
                          <span className="text-xs text-stone-500">
                            {u.tenant_brand}
                          </span>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-blue-100 text-blue-600 text-xs font-medium px-2.5 py-1 rounded-full">
                          Regular User
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="text-center py-10 text-stone-400"
                    >
                      No users found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
