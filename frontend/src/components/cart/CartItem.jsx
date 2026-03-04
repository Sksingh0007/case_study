import { useCart } from "../../hooks/useCart";
import { formatPrice } from "../../utils/helpers";

const BACKEND_URL = "http://localhost:8000";

export default function CartItem({ item }) {
  const { updateQuantity, removeFromCart } = useCart();
  const { product, quantity } = item;

  // Image URL Logic
  const rawImage = product.image_url || null;
  const imageUrl = rawImage
    ? rawImage.startsWith("http")
      ? rawImage
      : `${BACKEND_URL}/${rawImage.replace(/^\/+/, "")}`
    : null;

  return (
    <div className="flex items-start gap-3 py-4 border-b border-stone-100 last:border-0">
      {/* Image Thumbnail */}
      <div className="w-10 h-10 bg-stone-100 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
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
          <svg
            className="w-5 h-5 text-stone-400"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
            />
          </svg>
        )}
      </div>

      <div className="flex-1 min-w-0">
        <p className="text-sm font-semibold text-stone-900 truncate">
          {product.name}
        </p>
        <p className="text-xs text-stone-400 mt-0.5">
          {product.category?.name}
        </p>
        <p className="text-sm font-bold text-stone-900 mt-1">
          {formatPrice(product.price)}
        </p>
      </div>

      <div className="flex flex-col items-end gap-2 shrink-0">
        {/* Quantity Controls */}
        <div className="flex items-center gap-1 border border-stone-200 rounded-lg overflow-hidden">
          <button
            onClick={() => updateQuantity(product.id, quantity - 1)}
            className="w-7 h-7 flex items-center justify-center text-stone-500 hover:bg-stone-100 transition-colors"
          >
            <svg
              className="w-3 h-3"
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
          <span className="w-6 text-center text-sm font-semibold text-stone-900">
            {quantity}
          </span>
          <button
            onClick={() => updateQuantity(product.id, quantity + 1)}
            disabled={quantity >= product.available_quantity}
            className="w-7 h-7 flex items-center justify-center text-stone-500 hover:bg-stone-100 disabled:opacity-30 transition-colors"
          >
            <svg
              className="w-3 h-3"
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

        <p className="text-xs font-semibold text-stone-700">
          {formatPrice(product.price * quantity)}
        </p>
        <button
          onClick={() => removeFromCart(product.id)}
          className="text-xs text-red-400 hover:text-red-600 transition-colors"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
