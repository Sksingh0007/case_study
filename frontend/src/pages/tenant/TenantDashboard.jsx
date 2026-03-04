import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getMyProducts } from "../../api/productApi";
import { getMyTenant, onboardTenant } from "../../api/tenantApi";
import { useToast } from "../../hooks/useToast";
import Spinner from "../../components/common/Spinner";
import Button from "../../components/common/Button";
import Input from "../../components/common/Input";
import Footer from "../../components/layout/Footer";
import { formatPrice } from "../../utils/helpers";

export default function TenantDashboard() {
  const { toast } = useToast();
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isTenant, setIsTenant] = useState(null); // null = loading, true = has tenant, false = no tenant
  const [tenant, setTenant] = useState(null);

  // Onboarding form state
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [onboardForm, setOnboardForm] = useState({ brand_name: "", domain: "" });
  const [onboardErrors, setOnboardErrors] = useState({});
  const [onboarding, setOnboarding] = useState(false);

  useEffect(() => {
    Promise.all([getMyTenant(), getMyProducts()])
      .then(([tenantRes, productsRes]) => {
        if (tenantRes.data) {
          setTenant(tenantRes.data);
          setIsTenant(true);
          setProducts(productsRes.data);
        } else {
          setIsTenant(true);
          setShowOnboarding(true);
        }
      })
      .catch((err) => {
        if (err.response?.status === 403) {
          // User doesn't have tenant role in Keycloak
          setIsTenant(false);
        } else {
          // Check if the error is about missing tenant profile
          const detail = err.response?.data?.detail || "";
          if (detail.includes("tenant")) {
            setIsTenant(true);
            setShowOnboarding(true);
          } else {
            setIsTenant(false);
          }
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const validateOnboard = () => {
    const e = {};
    if (!onboardForm.brand_name.trim()) e.brand_name = "Brand name is required";
    if (!onboardForm.domain.trim()) e.domain = "Domain is required";
    if (!/^[a-z0-9-]+$/.test(onboardForm.domain)) {
      e.domain = "Domain can only contain lowercase letters, numbers, and hyphens";
    }
    setOnboardErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleOnboard = async () => {
    if (!validateOnboard()) return;
    setOnboarding(true);
    try {
      const res = await onboardTenant(onboardForm);
      setTenant(res.data);
      setIsTenant(true);
      setShowOnboarding(false);
      toast.success("Tenant profile created successfully!");
      // Reload products
      getMyProducts()
        .then((r) => setProducts(r.data))
        .catch(() => {});
    } catch (err) {
      toast.error(err.response?.data?.detail || "Failed to create tenant profile");
    } finally {
      setOnboarding(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner size="lg" />
      </div>
    );
  }

  // User doesn't have tenant role in Keycloak
  if (isTenant === false) {
    return (
      <div className="min-h-screen flex flex-col bg-amber-50">
        <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center py-20 bg-white rounded-2xl border border-stone-100 max-w-lg mx-auto">
            <div className="w-16 h-16 bg-amber-50 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-amber-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
                />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-stone-800">
              Not a Tenant Account
            </h3>
            <p className="text-stone-400 text-sm mt-2 max-w-xs mx-auto leading-relaxed">
              Your account doesn't have tenant privileges. Contact a platform
              admin to get set up as a brand tenant.
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 mt-6 bg-slate-900 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-slate-700 transition-colors"
            >
              Back to Shop
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // User has tenant role but needs to set up tenant profile
  if (showOnboarding) {
    return (
      <div className="min-h-screen flex flex-col bg-amber-50">
        <main className="flex-1 max-w-2xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-white rounded-2xl border border-stone-100 p-8">
            <h1 className="text-2xl font-bold text-stone-900 mb-2">
              Set Up Your Brand Tenant
            </h1>
            <p className="text-stone-600 text-sm mb-6">
              Complete your tenant profile to start selling on PrimeMarket
            </p>

            <div className="space-y-4">
              <Input
                label="Brand Name"
                type="text"
                placeholder="Your brand name"
                value={onboardForm.brand_name}
                onChange={(e) =>
                  setOnboardForm({ ...onboardForm, brand_name: e.target.value })
                }
                error={onboardErrors.brand_name}
              />
              <Input
                label="Domain"
                type="text"
                placeholder="your-brand-domain"
                value={onboardForm.domain}
                onChange={(e) =>
                  setOnboardForm({ ...onboardForm, domain: e.target.value })
                }
                error={onboardErrors.domain}
              />
              <p className="text-xs text-stone-500">
                Domain must be unique and can only contain lowercase letters, numbers, and hyphens
              </p>
            </div>

            <Button
              onClick={handleOnboard}
              loading={onboarding}
              className="w-full mt-6"
              size="lg"
            >
              Create Tenant Profile
            </Button>

            <Link
              to="/"
              className="block text-center text-sm text-blue-600 hover:text-blue-800 mt-4"
            >
              Skip for now
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  // Has tenant profile - show dashboard
  const totalValue = products.reduce((s, p) => s + p.price * p.available_quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-amber-50">
      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-stone-900">
              Tenant Dashboard
            </h1>
            <p className="text-sm text-stone-400 mt-1">
              Manage your brand's products
            </p>
          </div>
          <Link
            to="/tenant/products"
            className="bg-slate-900 text-white text-sm font-semibold px-4 py-2.5 rounded-xl hover:bg-slate-700 transition-colors"
          >
            Manage Products
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="bg-white border border-stone-100 rounded-2xl p-5">
            <p className="text-3xl font-bold text-stone-900">
              {products.length}
            </p>
            <p className="text-sm text-stone-400 mt-1">Total Products</p>
          </div>
          <div className="bg-white border border-stone-100 rounded-2xl p-5">
            <p className="text-3xl font-bold text-stone-900">
              {products.reduce((s, p) => s + p.available_quantity, 0)}
            </p>
            <p className="text-sm text-stone-400 mt-1">Total Stock</p>
          </div>
          <div className="bg-white border border-stone-100 rounded-2xl p-5">
            <p className="text-3xl font-bold text-stone-900">
              {formatPrice(totalValue)}
            </p>
            <p className="text-sm text-stone-400 mt-1">Inventory Value</p>
          </div>
        </div>

        <div className="bg-white border border-stone-100 rounded-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-stone-100">
            <h2 className="font-semibold text-stone-900">Your Products</h2>
            <Link
              to="/tenant/products"
              className="text-xs text-stone-400 hover:text-stone-900 font-medium transition-colors"
            >
              View all →
            </Link>
          </div>
          {products.length === 0 ? (
            <div className="text-center py-12 text-stone-400 text-sm">
              No products yet.{" "}
              <Link
                to="/tenant/products"
                className="text-stone-900 font-semibold underline underline-offset-2"
              >
                Add your first product
              </Link>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-stone-50 border-b border-stone-100">
                  <th className="text-left px-6 py-3 font-semibold text-stone-500">
                    Product
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-stone-500">
                    Category
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-stone-500">
                    Price
                  </th>
                  <th className="text-left px-6 py-3 font-semibold text-stone-500">
                    Stock
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.slice(0, 8).map((p) => (
                  <tr
                    key={p.id}
                    className="border-b border-stone-50 hover:bg-stone-50 transition-colors last:border-0"
                  >
                    <td className="px-6 py-4 font-medium text-stone-900">
                      {p.name}
                    </td>
                    <td className="px-6 py-4 text-stone-400">
                      {p.category?.name}
                    </td>
                    <td className="px-6 py-4 font-semibold text-stone-700">
                      {formatPrice(p.price)}
                    </td>
                    <td className="px-6 py-4">
                      <span
                        className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          p.available_quantity > 0
                            ? "bg-emerald-100 text-emerald-700"
                            : "bg-red-100 text-red-600"
                        }`}
                      >
                        {p.available_quantity > 0
                          ? `${p.available_quantity} left`
                          : "Out of stock"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </main>
      <Footer />
    </div>
  );
}
