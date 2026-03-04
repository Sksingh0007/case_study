import { useState, useEffect } from "react";
import { getTenants, createTenant, deleteTenant } from "../../api/tenantApi";
import { getAllUsers } from "../../api/userApi";
import { useToast } from "../../hooks/useToast";
import Modal from "../../components/common/Modal";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Spinner from "../../components/common/Spinner";
import Footer from "../../components/layout/Footer";

export default function ManageTenants() {
  const { toast } = useToast();
  const [tenants, setTenants] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [form, setForm] = useState({ brand_name: "", domain: "", user_id: "" });
  const [saving, setSaving] = useState(false);

  const fetchData = () => {
    Promise.all([getTenants(), getAllUsers()])
      .then(([t, u]) => {
        setTenants(t.data);
        setUsers(u.data);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleCreate = async () => {
    if (!form.brand_name.trim() || !form.domain.trim() || !form.user_id) {
      toast.error("All fields are required");
      return;
    }
    setSaving(true);
    try {
      await createTenant({ ...form, user_id: Number(form.user_id) });
      toast.success("Tenant created successfully");
      setShowModal(false);
      setForm({ brand_name: "", domain: "", user_id: "" });
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create tenant");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this tenant? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await deleteTenant(id);
      toast.success("Tenant deleted");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to delete");
    } finally {
      setDeleting(null);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-amber-50">
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-stone-900">
              Manage Tenants
            </h1>
            <p className="text-sm text-stone-500 mt-1">
              Add and remove brand tenants
            </p>
          </div>
          <Button onClick={() => setShowModal(true)}>+ Add Tenant</Button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner />
          </div>
        ) : tenants.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-stone-100">
            <h3 className="text-lg font-semibold text-stone-700">
              No tenants yet
            </h3>
            <p className="text-stone-400 text-sm mt-1">
              Click "Add Tenant" to get started.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-stone-100 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50">
                  <th className="text-left px-6 py-3 font-semibold text-stone-600">
                    Brand
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-stone-600">
                    Domain
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-stone-600">
                    Owner
                  </th>
                  <th className="text-right px-6 py-3 font-semibold text-stone-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {tenants.map((t) => (
                  <tr
                    key={t.id}
                    className="border-b border-stone-50 hover:bg-stone-50 transition-colors"
                  >
                    <td className="px-6 py-4 font-medium text-stone-900">
                      {t.brand_name}
                    </td>
                    <td className="px-6 py-4 text-stone-500">{t.domain}</td>
                    <td className="px-6 py-4 text-stone-500">
                      {t.user?.name || "—"}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        onClick={() => handleDelete(t.id)}
                        disabled={deleting === t.id}
                        className="text-red-500 hover:text-red-700 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                      >
                        {deleting === t.id ? "Deleting…" : "Delete"}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>
      <Footer />

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title="Add New Tenant"
      >
        <div className="flex flex-col gap-4">
          <Input
            label="Brand Name"
            value={form.brand_name}
            onChange={(e) => setForm({ ...form, brand_name: e.target.value })}
            placeholder="e.g. Nike"
          />
          <Input
            label="Domain"
            value={form.domain}
            onChange={(e) => setForm({ ...form, domain: e.target.value })}
            placeholder="e.g. nike"
          />
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700">
              Assign User
            </label>
            <select
              value={form.user_id}
              onChange={(e) => setForm({ ...form, user_id: e.target.value })}
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm text-stone-900 focus:outline-none focus:ring-2 focus:ring-slate-900 bg-white"
            >
              <option value="">Select a user…</option>
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </div>
          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreate} loading={saving}>
              Create Tenant
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
