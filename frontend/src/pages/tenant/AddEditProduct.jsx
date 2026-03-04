import { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  createProduct,
  updateProduct,
  getProductById,
  getCategories,
  createCategory,
} from "../../api/productApi";
import { useToast } from "../../hooks/useToast";
import Input from "../../components/common/Input";
import Button from "../../components/common/Button";
import Spinner from "../../components/common/Spinner";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  available_quantity: "",
  category_id: "",
};

export default function AddEditProduct() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { toast } = useToast();

  const [form, setForm] = useState(emptyForm);
  const [errors, setErrors] = useState({});
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [existingImageUrl, setExistingImageUrl] = useState(null);
  const fileInputRef = useRef(null);

  const [newCatName, setNewCatName] = useState("");
  const [showCatInput, setShowCatInput] = useState(false);
  const [addingCat, setAddingCat] = useState(false);

  useEffect(() => {
    const loadCategories = getCategories().then((r) => setCategories(r.data));

    if (isEdit) {
      Promise.all([loadCategories, getProductById(id)])
        .then(([, prodRes]) => {
          const p = prodRes.data;
          setForm({
            name: p.name,
            description: p.description,
            price: p.price,
            available_quantity: p.available_quantity,
            category_id: p.category?.id ?? "",
          });
          if (p.image_url) setExistingImageUrl(p.image_url);
        })
        .catch(() => {
          toast.error("Failed to load product");
          navigate("/tenant/products");
        })
        .finally(() => setLoading(false));
    } else {
      loadCategories.finally(() => setLoading(false));
    }
  }, [id]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = "Name is required";
    if (!form.price || isNaN(form.price) || Number(form.price) <= 0)
      e.price = "Enter a valid price";
    if (
      !form.available_quantity ||
      isNaN(form.available_quantity) ||
      Number(form.available_quantity) < 0
    )
      e.available_quantity = "Enter valid quantity";
    if (!form.category_id) e.category_id = "Select a category";
    setErrors(e);
    return Object.keys(e).length === 0;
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

  const handleSubmit = async () => {
    if (!validate()) return;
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

      if (isEdit) {
        await updateProduct(id, formData);
        toast.success("Product updated successfully");
      } else {
        await createProduct(formData);
        toast.success("Product created successfully");
      }
      navigate("/tenant/products");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to save product");
    } finally {
      setSaving(false);
    }
  };

  const handleAddCategory = async () => {
    if (!newCatName.trim()) return;
    setAddingCat(true);
    try {
      const res = await createCategory({ name: newCatName.trim() });
      setCategories((prev) => [...prev, res.data]);
      setForm((f) => ({ ...f, category_id: res.data.id }));
      setNewCatName("");
      setShowCatInput(false);
      toast.success("Category added");
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to add category");
    } finally {
      setAddingCat(false);
    }
  };

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) setErrors((er) => ({ ...er, [field]: "" }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-amber-50">
        <Spinner size="lg" />
      </div>
    );
  }

  const displayImage = imagePreview || existingImageUrl;

  return (
    <div className="min-h-screen bg-amber-50">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate("/tenant/products")}
          className="flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900 mb-6 transition-colors"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M15 19l-7-7 7-7"
            />
          </svg>
          Back to Products
        </button>

        <div className="bg-white border border-stone-200 rounded-2xl shadow-sm overflow-hidden">
          <div className="px-6 py-5 border-b border-stone-100">
            <h1 className="text-xl font-bold text-stone-900">
              {isEdit ? "Edit Product" : "Add New Product"}
            </h1>
            <p className="text-sm text-stone-400 mt-0.5">
              {isEdit
                ? "Update your product details below."
                : "Fill in the details for your new product."}
            </p>
          </div>

          <div className="px-6 py-6 flex flex-col gap-5">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-stone-700">
                Product Image
              </label>

              {displayImage ? (
                <div className="relative w-full h-52 rounded-2xl overflow-hidden border border-stone-200 bg-stone-50">
                  <img
                    src={displayImage}
                    alt="Product preview"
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
                  className="w-full h-40 border-2 border-dashed border-amber-300 rounded-2xl bg-amber-50 hover:bg-amber-100 hover:border-amber-400 transition-all flex flex-col items-center justify-center gap-2 group"
                >
                  <div className="w-10 h-10 bg-amber-400 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                    <svg
                      className="w-5 h-5 text-stone-900"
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
              onChange={set("name")}
              error={errors.name}
              placeholder="e.g. Air Max 90"
              autoFocus
            />

            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-stone-700">
                Description
              </label>
              <textarea
                value={form.description}
                onChange={set("description")}
                rows={3}
                placeholder="Describe your product…"
                className="w-full px-3 py-2.5 rounded-xl border border-stone-200 text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 resize-none placeholder-stone-400 text-stone-900"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Price (₹) *"
                type="number"
                min="0"
                step="0.01"
                value={form.price}
                onChange={set("price")}
                error={errors.price}
                placeholder="0.00"
              />
              <Input
                label="Available Quantity *"
                type="number"
                min="0"
                value={form.available_quantity}
                onChange={set("available_quantity")}
                error={errors.available_quantity}
                placeholder="0"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between">
                <label className="text-sm font-semibold text-stone-700">
                  Category *
                </label>
                <button
                  type="button"
                  onClick={() => setShowCatInput(!showCatInput)}
                  className="text-xs text-amber-600 hover:text-amber-700 font-semibold transition-colors"
                >
                  + Add category
                </button>
              </div>

              <select
                value={form.category_id}
                onChange={set("category_id")}
                className={`w-full px-3 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-amber-400 bg-white text-stone-900 ${
                  errors.category_id ? "border-red-400" : "border-stone-200"
                }`}
              >
                <option value="">Select a category…</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {errors.category_id && (
                <p className="text-xs text-red-500">{errors.category_id}</p>
              )}

              {showCatInput && (
                <div className="flex items-center gap-2 mt-1 p-3 bg-amber-50 rounded-xl border border-amber-200">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleAddCategory()}
                    placeholder="New category name…"
                    className="flex-1 bg-transparent text-sm focus:outline-none placeholder-stone-400 text-stone-900"
                    autoFocus
                  />
                  <Button
                    size="sm"
                    onClick={handleAddCategory}
                    loading={addingCat}
                  >
                    Add
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setShowCatInput(false)}
                  >
                    Cancel
                  </Button>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-2 border-t border-stone-100">
              <Button
                variant="secondary"
                onClick={() => navigate("/tenant/products")}
              >
                Cancel
              </Button>
              <Button onClick={handleSubmit} loading={saving}>
                {isEdit ? "Save Changes" : "Create Product"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
