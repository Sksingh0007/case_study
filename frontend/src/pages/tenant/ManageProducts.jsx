import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import {
  getMyProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  getCategories,
  createCategory,
} from "../../api/productApi";
import { getMyTenant } from "../../api/tenantApi";
import { useToast } from "../../hooks/useToast";
import Modal from "../../components/common/Modal";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Spinner from "../../components/common/Spinner";
import Footer from "../../components/layout/Footer";
import { formatPrice } from "../../utils/helpers";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  available_quantity: "",
  category_id: "",
};

export default function ManageProducts() {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [hasTenant, setHasTenant] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(null);
  const [newCategory, setNewCategory] = useState("");
  const [addingCategory, setAddingCategory] = useState(false);
  const [showCatInput, setShowCatInput] = useState(false);

  // Image state
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState(null);
  const fileInputRef = useRef(null);

  const fetchData = () => {
    Promise.all([getMyTenant(), getMyProducts(), getCategories()])
      .then(([tenantRes, p, c]) => {
        if (!tenantRes.data) {
          setHasTenant(false);
          navigate("/tenant");
          return;
        }
        setHasTenant(true);
        setProducts(p.data);
        setCategories(c.data);
      })
      .catch((err) => {
        if (err.response?.status === 403 || err.response?.data?.detail?.includes("tenant")) {
          setHasTenant(false);
          navigate("/tenant");
        }
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchData();
  }, []);

  const openAdd = () => {
    setEditing(null);
    setForm(emptyForm);
    setImageFile(null);
    setImagePreview(null);
    setExistingImageUrl(null);
    setShowModal(true);
  };

  const openEdit = (product) => {
    setEditing(product);
    setForm({
      name: product.name,
      description: product.description,
      price: product.price,
      available_quantity: product.available_quantity,
      category_id: product.category?.id || "",
    });
    setImageFile(null);
    setImagePreview(null);
    setExistingImageUrl(product.image_url || null);
    setShowModal(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
    setExistingImageUrl(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSave = async () => {
    if (
      !form.name.trim() ||
      !form.price ||
      !form.available_quantity ||
      !form.category_id
    ) {
      toast.error("Please fill in all required fields");
      return;
    }
    setSaving(true);
    try {
      const formData = new FormData();
      formData.append("name", form.name.trim());
      formData.append("description", form.description.trim());
      formData.append("price", parseFloat(form.price));
      formData.append("available_quantity", parseInt(form.available_quantity));
      formData.append("category_id", parseInt(form.category_id));
      if (imageFile) {
        formData.append("image", imageFile);
      }

      if (editing) {
        await updateProduct(editing.id, formData);
        toast.success("Product updated");
      } else {
        await createProduct(formData);
        toast.success("Product created");
      }
      setShowModal(false);
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this product? This cannot be undone.")) return;
    setDeleting(id);
    try {
      await deleteProduct(id);
      toast.success("Product deleted");
      fetchData();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to delete");
    } finally {
      setDeleting(null);
    }
  };

  const handleAddCategory = async () => {
    if (!newCategory.trim()) return;
    setAddingCategory(true);
    try {
      await createCategory({ name: newCategory.trim() });
      toast.success("Category added");
      setNewCategory("");
      setShowCatInput(false);
      getCategories()
        .then((r) => setCategories(r.data))
        .catch(() => {});
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to add category");
    } finally {
      setAddingCategory(false);
    }
  };

  const displayImage = imagePreview || existingImageUrl;

  return (
    <div className="min-h-screen flex flex-col bg-amber-50">
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
          <div>
            <h1 className="text-2xl font-bold text-stone-900">My Products</h1>
            <p className="text-sm text-stone-500 mt-1">
              Add, edit, and remove your brand's products
            </p>
          </div>
          <div className="flex gap-2">
            <Button
              variant="secondary"
              onClick={() => setShowCatInput(!showCatInput)}
            >
              + Category
            </Button>
            <Button onClick={openAdd}>+ Add Product</Button>
          </div>
        </div>

        {showCatInput && (
          <div className="bg-white border border-stone-100 rounded-2xl p-4 mb-5 flex items-end gap-3">
            <div className="flex-1">
              <Input
                label="New Category Name"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                placeholder="e.g. Sneakers"
                onKeyDown={(e) => e.key === "Enter" && handleAddCategory()}
              />
            </div>
            <Button onClick={handleAddCategory} loading={addingCategory}>
              Add
            </Button>
            <Button variant="secondary" onClick={() => setShowCatInput(false)}>
              Cancel
            </Button>
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-stone-100">
            <h3 className="text-lg font-semibold text-stone-700">
              No products yet
            </h3>
            <p className="text-stone-400 text-sm mt-1">
              Click "Add Product" to create your first listing.
            </p>
          </div>
        ) : (
          <div className="bg-white border border-stone-100 rounded-2xl overflow-hidden">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-stone-100 bg-stone-50">
                  <th className="text-left px-6 py-3 font-semibold text-stone-600">
                    Product
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-stone-600">
                    Category
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-stone-600">
                    Price
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-stone-600">
                    Stock
                  </th>
                  <th className="text-right px-6 py-3 font-semibold text-stone-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-stone-50 hover:bg-stone-50 transition-colors"
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        {p.image_url ? (
                          <img
                            src={`http://localhost:8000${p.image_url}`}
                            alt={p.name}
                            className="w-10 h-10 rounded-lg object-cover border border-stone-100 flex-shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                            <svg
                              className="w-5 h-5 text-amber-400"
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={1.5}
                                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                              />
                            </svg>
                          </div>
                        )}
                        <div>
                          <p className="font-medium text-stone-900">{p.name}</p>
                          <p className="text-xs text-stone-400 mt-0.5 max-w-xs truncate">
                            {p.description}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-stone-500">
                      {p.category?.name}
                    </td>
                    <td className="px-6 py-4 font-medium text-stone-800">
                      {formatPrice(p.price)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-semibold px-2 py-1 rounded-full ${p.available_quantity > 0 ? "bg-emerald-100 text-emerald-700" : "bg-red-100 text-red-600"}`}
                      >
                        {p.available_quantity}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right flex justify-end gap-2">
                      <button
                        onClick={() => openEdit(p)}
                        className="text-stone-600 hover:text-stone-900 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-stone-100 transition-colors"
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(p.id)}
                        disabled={deleting === p.id}
                        className="text-red-500 hover:text-red-700 text-xs font-medium px-3 py-1.5 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                      >
                        {deleting === p.id ? "Deleting…" : "Delete"}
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
        title={editing ? "Edit Product" : "Add Product"}
      >
        <div className="flex flex-col gap-4">
          {/* Image Upload */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-stone-700">
              Product Image
            </label>
            {displayImage ? (
              <div className="relative w-full h-44 rounded-xl overflow-hidden border border-stone-200 bg-stone-50">
                <img
                  src={
                    displayImage.startsWith("blob:")
                      ? displayImage
                      : `http://localhost:8000${displayImage}`
                  }
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                  <button
                    onClick={() => fileInputRef.current?.click()}
                    className="bg-white text-stone-900 text-xs font-bold px-3 py-2 rounded-xl hover:bg-amber-50 transition-colors"
                  >
                    Change
                  </button>
                  <button
                    onClick={handleRemoveImage}
                    className="bg-red-500 text-white text-xs font-bold px-3 py-2 rounded-xl hover:bg-red-600 transition-colors"
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-32 border-2 border-dashed border-amber-300 rounded-xl bg-amber-50 hover:bg-amber-100 hover:border-amber-400 transition-all flex flex-col items-center justify-center gap-2 group"
              >
                <div className="w-8 h-8 bg-amber-400 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform">
                  <svg
                    className="w-4 h-4 text-stone-900"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                    />
                  </svg>
                </div>
                <span className="text-sm font-semibold text-stone-600">
                  Click to upload image
                </span>
                <span className="text-xs text-stone-400">
                  PNG, JPG, WEBP up to 5MB
                </span>
              </button>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleImageChange}
            />
          </div>

          <Input
            label="Product Name *"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="e.g. Air Max 90"
          />

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              rows={3}
              placeholder="Product description…"
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Price *"
              type="number"
              min="0"
              step="0.01"
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="0.00"
            />
            <Input
              label="Available Quantity *"
              type="number"
              min="0"
              value={form.available_quantity}
              onChange={(e) =>
                setForm({ ...form, available_quantity: e.target.value })
              }
              placeholder="0"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-medium text-stone-700">
              Category *
            </label>
            <select
              value={form.category_id}
              onChange={(e) =>
                setForm({ ...form, category_id: e.target.value })
              }
              className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white"
            >
              <option value="">Select a category…</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button onClick={handleSave} loading={saving}>
              {editing ? "Save Changes" : "Create Product"}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
