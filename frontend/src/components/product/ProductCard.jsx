import { useState } from "react";
import { Link } from "react-router-dom";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import { addFavorite, removeFavorite } from "../../api/favoriteApi";
import { formatPrice, truncate } from "../../utils/helpers";

const BACKEND_URL = "http://localhost:8000";

export default function ProductCard({
  product,
  isFavorited = false,
  onFavoriteChange,
}) {
  const { addToCart } = useCart();
  const { toast } = useToast();
  const [fav, setFav] = useState(isFavorited);
  const [favLoading, setFavLoading] = useState(false);
  const outOfStock = product.available_quantity === 0;

  // Image URL Logic
  const rawImage = product.image_url || null;
  const imageUrl = rawImage
    ? rawImage.startsWith("http")
      ? rawImage
      : `${BACKEND_URL}/${rawImage.replace(/^\/+/, "")}`
    : null;

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (outOfStock) return;
    addToCart(product, 1);
    toast.success(`${product.name} added to cart`);
  };

  const handleFavorite = async (e) => {
    e.preventDefault();
    setFavLoading(true);
    try {
      if (fav) {
        await removeFavorite(product.id);
        setFav(false);
        toast.info("Removed from favourites");
      } else {
        await addFavorite(product.id);
        setFav(true);
        toast.success("Added to favourites");
      }
      onFavoriteChange?.();
    } catch (err) {
      toast.error(err.response?.data?.detail || "Action failed");
    } finally {
      setFavLoading(false);
    }
  };

  return (
    <Link
      to={`/product/${product.id}`}
      className="group bg-white border border-gray-300 rounded-amazon overflow-hidden hover:shadow-amazon transition-all duration-200 flex flex-col"
    >
      <div className="relative bg-gray-100 h-48 flex items-center justify-center overflow-hidden">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        ) : (
          <div className="w-20 h-20 bg-white rounded shadow-sm flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
            <svg
              className="w-10 h-10 text-gray-300"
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

        <button
          onClick={handleFavorite}
          disabled={favLoading}
          className="absolute top-3 right-3 w-8 h-8 bg-white rounded shadow-sm flex items-center justify-center hover:scale-110 transition-transform disabled:opacity-60"
        >
          <svg
            className={`w-4 h-4 transition-colors ${fav ? "text-red-500 fill-red-500" : "text-gray-300 hover:text-red-400"}`}
            fill={fav ? "currentColor" : "none"}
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

        {outOfStock && (
          <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
            <span className="bg-gray-800 text-white text-xs font-bold px-3 py-1.5 rounded">
              Out of Stock
            </span>
          </div>
        )}
      </div>

      <div className="p-4 flex flex-col gap-2 flex-1">
        <div>
          <span className="inline-block text-xs text-amazon-700 font-semibold bg-amazon-100 px-2 py-0.5 rounded mb-1.5">
            {product.category?.name}
          </span>
          <h3 className="text-sm font-bold text-gray-900 leading-snug">
            {product.name}
          </h3>
          <p className="text-xs text-gray-500 mt-0.5">
            {product.tenant?.brand_name}
          </p>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed flex-1">
          {truncate(product.description, 70)}
        </p>
        <div className="flex items-center justify-between mt-1">
          <div>
            <p className="text-base font-bold text-amazon-600">
              {formatPrice(product.price)}
            </p>
            <p className="text-xs text-gray-500">
              {product.available_quantity} in stock
            </p>
          </div>
          <button
            onClick={handleAddToCart}
            disabled={outOfStock}
            className="flex items-center gap-1.5 bg-amazon-500 hover:bg-amazon-600 disabled:bg-gray-200 text-white disabled:text-gray-400 text-xs font-bold px-3 py-2 rounded-amazon transition-colors"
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
            Add
          </button>
        </div>
      </div>
    </Link>
  );
}
