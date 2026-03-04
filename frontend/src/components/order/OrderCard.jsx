import { useState } from "react";
import { formatPrice, formatDate } from "../../utils/helpers";
import OrderItemRow from "./OrderItemRow";

export default function OrderCard({ order, index }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="bg-white border border-stone-200 rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
      <div
        className="flex items-center justify-between px-5 py-4 cursor-pointer hover:bg-amber-50 transition-colors"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 bg-amber-400 rounded-xl flex items-center justify-center shrink-0">
            <span className="text-stone-900 text-sm font-bold">#{index}</span>
          </div>
          <div>
            <p className="text-sm font-bold text-stone-900">Order #{index}</p>
            <p className="text-xs text-stone-400 mt-0.5">
              {formatDate(order.created_at)}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-5">
          <div className="text-right hidden sm:block">
            <p className="text-xs text-stone-400">
              {order.total_quantity} items
            </p>
            <p className="text-sm font-bold text-stone-900">
              {formatPrice(order.total_amount)}
            </p>
          </div>
          <svg
            className={`w-4 h-4 text-stone-400 transition-transform duration-200 ${expanded ? "rotate-180" : ""}`}
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 9l-7 7-7-7"
            />
          </svg>
        </div>
      </div>

      {expanded && (
        <div className="px-5 pb-5 border-t border-stone-100">
          <div className="divide-y divide-stone-100 mt-1">
            {order.order_items.map((item) => (
              <OrderItemRow key={item.id} item={item} />
            ))}
          </div>
          <div className="flex justify-between items-center mt-3 pt-3 border-t border-stone-100">
            <span className="text-sm text-stone-500">Order Total</span>
            <span className="text-base font-bold text-stone-900">
              {formatPrice(order.total_amount)}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
