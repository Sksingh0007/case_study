import { useState, useEffect } from "react";
import { getMyOrders } from "../../api/orderApi";
import OrderCard from "../../components/order/OrderCard";
import Spinner from "../../components/common/Spinner";
import Footer from "../../components/layout/Footer";

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyOrders()
      .then((r) => setOrders(r.data))
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-amber-50">
      <main className="flex-1 max-w-4xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-2xl font-bold text-stone-900">Order History</h1>
          <p className="text-sm text-stone-500 mt-1">
            {orders.length > 0
              ? `You have placed ${orders.length} order${orders.length > 1 ? "s" : ""}`
              : "All your past orders"}
          </p>
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Spinner />
          </div>
        ) : orders.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-stone-200">
            <div className="w-16 h-16 bg-amber-100 rounded-2xl flex items-center justify-center mx-auto mb-4">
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
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <h3 className="text-lg font-semibold text-stone-700">
              No orders yet
            </h3>
            <p className="text-stone-400 text-sm mt-1">
              Your order history will appear here.
            </p>
          </div>
        ) : (
          <div className="flex flex-col gap-4">
            {orders.map((order, idx) => (
              // index is 1-based and relative to THIS user's orders only
              <OrderCard key={order.id} order={order} index={idx + 1} />
            ))}
          </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
