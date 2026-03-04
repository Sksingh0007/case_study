import { formatPrice } from "../../utils/helpers";

const BACKEND_URL = "http://localhost:8000";

export default function OrderItemRow({ item }) {
  const productName =
    item.product_name || item.product?.name || `Product #${item.product_id}`;

  const rawImage = item.product?.image_url || item.image_url || null;

  const imageUrl = rawImage
    ? rawImage.startsWith("http")
      ? rawImage
      : `${BACKEND_URL}/${rawImage.replace(/^\/+/, "")}`
    : null;
  console.log("Order Item Data:", item);
  return (
    <div className="flex items-center justify-between py-3 text-sm">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-amber-50 border border-stone-100 rounded-xl flex items-center justify-center shrink-0 overflow-hidden">
          {imageUrl ? (
            <img
              src={imageUrl}
              alt={productName}
              className="w-full h-full object-cover"
            />
          ) : (
            <svg
              className="w-4 h-4 text-amber-300"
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

        <div>
          <p className="font-semibold text-stone-800">{productName}</p>
          <p className="text-xs text-stone-400">
            Unit price: {formatPrice(item.price)}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-4 text-stone-500 shrink-0">
        <span className="text-xs bg-amber-100 text-amber-800 px-2.5 py-1 rounded-full font-semibold">
          × {item.quantity}
        </span>
        <span className="font-bold text-stone-900 min-w-16 text-right">
          {formatPrice(item.price * item.quantity)}
        </span>
      </div>
    </div>
  );
}
