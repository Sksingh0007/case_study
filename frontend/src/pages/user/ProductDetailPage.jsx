import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getProductById } from "../../api/productApi";
import {
  addFavorite,
  removeFavorite,
  getFavorites,
} from "../../api/favoriteApi";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import { formatPrice } from "../../utils/helpers";
import Spinner from "../../components/common/Spinner";
import Button from "../../components/common/Button";

const BACKEND_URL = "http://localhost:8000";

export default function ProductDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { toast } = useToast();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isFav, setIsFav] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        const [prodRes, favRes] = await Promise.all([
          getProductById(id),
          getFavorites(),
        ]);
        setProduct(prodRes.data);
        const favIds = new Set(favRes.data.map((f) => f.product_id));
        setIsFav(favIds.has(Number(id)));
      } catch {
        toast.error("Product not found");
        navigate("/");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [id]);

  const handleAddToCart = () => {
    addToCart(product, quantity);
    toast.success(`${product.name} added to cart`);
  };

  const handleFavorite = async () => {
    setFavLoading(true);
    try {
      if (isFav) {
        await removeFavorite(product.id);
        setIsFav(false);
        toast.info("Removed from favourites");
      } else {
        await addFavorite(product.id);
        setIsFav(true);
        toast.success("Added to favourites");
      }
    } catch (err) {
      toast.error(err.response?.data?.detail || "Action failed");
    } finally {
      setFavLoading(false);
    }
  };

  if (loading)
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <Spinner size="lg" />
      </div>
    );
  if (!product) return null;

  const outOfStock = product.available_quantity === 0;

  // Image URL Logic
  const rawImage = product.image_url || null;
  const imageUrl = rawImage
    ? rawImage.startsWith("http")
      ? rawImage
      : `${BACKEND_URL}/${rawImage.replace(/^\/+/, "")}`
    : null;

  return (
    <div className="min-h-screen bg-amber-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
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

        <div className="bg-white rounded-2xl border border-stone-100 overflow-hidden shadow-sm">
          <div className="grid md:grid-cols-2">
            {/* Image Container */}
            <div className="bg-gradient-to-br from-slate-50 to-slate-100 h-72 md:h-full flex items-center justify-center min-h-64 overflow-hidden relative">
              {imageUrl ? (
                <img
                  src={imageUrl}
                  alt={product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.style.display = "none";
                  }}
                />
              ) : (
                <div className="w-32 h-32 bg-white rounded-2xl shadow-sm flex items-center justify-center">
                  <svg
                    className="w-16 h-16 text-slate-200"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
                    />
                  </svg>
                </div>
              )}
            </div>

            {/* Product Info Panel */}
            <div className="p-8 flex flex-col gap-5">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs font-medium text-stone-500 bg-stone-100 px-3 py-1 rounded-full">
                  {product.category?.name}
                </span>
                <span className="text-xs text-stone-400">
                  by{" "}
                  <span className="font-semibold text-stone-600">
                    {product.tenant?.brand_name}
                  </span>
                </span>
              </div>

              <div>
                <h1 className="text-2xl font-bold text-stone-900">
                  {product.name}
                </h1>
                <p className="text-sm text-stone-500 leading-relaxed mt-2">
                  {product.description}
                </p>
              </div>

              <div className="flex items-end gap-3">
                <span className="text-3xl font-bold text-stone-900">
                  {formatPrice(product.price)}
                </span>
              </div>

              <div className="flex items-center gap-2">
                <span
                  className={`w-2 h-2 rounded-full ${outOfStock ? "bg-red-400" : "bg-emerald-400"}`}
                />
                <span className="text-sm text-stone-500">
                  {outOfStock
                    ? "Out of stock"
                    : `${product.available_quantity} available`}
                </span>
              </div>

              {!outOfStock && (
                <div className="flex items-center gap-3">
                  {/* Quantity selector logic unchanged */}
                  <span className="text-sm font-medium text-stone-600">
                    Quantity:
                  </span>
                  <div className="flex items-center border border-stone-200 rounded-xl overflow-hidden">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 flex items-center justify-center text-stone-500 hover:bg-stone-100 transition-colors"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M20 12H4"
                        />
                      </svg>
                    </button>
                    <span className="w-10 text-center font-bold text-stone-900 text-sm">
                      {quantity}
                    </span>
                    <button
                      onClick={() =>
                        setQuantity(
                          Math.min(product.available_quantity, quantity + 1),
                        )
                      }
                      className="w-10 h-10 flex items-center justify-center text-stone-500 hover:bg-stone-100 transition-colors"
                    >
                      <svg
                        className="w-3.5 h-3.5"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 4v16m8-8H4"
                        />
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              <div className="flex gap-3 mt-1">
                <Button
                  onClick={handleAddToCart}
                  disabled={outOfStock}
                  size="lg"
                  className="flex-1"
                >
                  {outOfStock ? "Out of Stock" : "Add to Cart"}
                </Button>
                <button
                  onClick={handleFavorite}
                  disabled={favLoading}
                  className="px-4 py-3 border border-stone-200 rounded-xl hover:border-red-300 hover:bg-red-50 transition-all disabled:opacity-50"
                >
                  <svg
                    className={`w-5 h-5 transition-colors ${isFav ? "text-red-500 fill-red-500" : "text-stone-400"}`}
                    fill={isFav ? "currentColor" : "none"}
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
