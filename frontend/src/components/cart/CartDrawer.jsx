import { useState } from "react";
import { useCart } from "../../hooks/useCart";
import { useToast } from "../../hooks/useToast";
import { createOrder } from "../../api/orderApi";
import { formatPrice } from "../../utils/helpers";
import CartItem from "./CartItem";
import Button from "../common/Button";

export default function CartDrawer() {
  const { cartItems, isOpen, setIsOpen, totalItems, totalAmount, clearCart } =
    useCart();
  const { toast } = useToast();
  const [placing, setPlacing] = useState(false);

  const handlePlaceOrder = async () => {
    if (cartItems.length === 0) return;
    setPlacing(true);
    try {
      await createOrder({
        order_items: cartItems.map((i) => ({
          product_id: i.product.id,
          quantity: i.quantity,
        })),
      });
      clearCart();
      setIsOpen(false);
      toast.success("Order placed successfully! 🎉");
    } catch (err) {
      toast.error(
        err.response?.data?.detail ||
          "Failed to place order. Please try again.",
      );
    } finally {
      setPlacing(false);
    }
  };

  return (
    <>
      <div
        className={`fixed inset-0 bg-black/40 backdrop-blur-sm transition-opacity duration-300 ${
          isOpen
            ? "opacity-100 pointer-events-auto z-[998]"
            : "opacity-0 pointer-events-none -z-10"
        }`}
        onClick={() => setIsOpen(false)}
      />

      <div
        className={`fixed top-0 right-0 bottom-0 w-full max-w-sm bg-white shadow-2xl flex flex-col
        transition-transform duration-300 ease-in-out z-[999]
        ${isOpen ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200 shrink-0">
          <div className="flex items-center gap-2.5">
            <h2 className="text-lg font-bold text-stone-900">Cart</h2>
            {totalItems > 0 && (
              <span className="bg-amber-400 text-stone-900 text-xs font-bold px-2 py-0.5 rounded-full">
                {totalItems}
              </span>
            )}
          </div>
          <button
            onClick={() => setIsOpen(false)}
            className="p-2 rounded-xl text-stone-400 hover:text-stone-700 hover:bg-amber-50 transition-colors"
          >
            <svg
              className="w-5 h-5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5 py-2">
          {cartItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full gap-4 py-16">
              <div className="w-20 h-20 bg-amber-50 rounded-2xl flex items-center justify-center">
                <svg
                  className="w-10 h-10 text-amber-300"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={1.5}
                    d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"
                  />
                </svg>
              </div>
              <div className="text-center">
                <p className="text-sm font-semibold text-stone-600">
                  Your cart is empty
                </p>
                <p className="text-xs text-stone-400 mt-1">
                  Add products to get started
                </p>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-sm text-amber-600 font-semibold hover:text-amber-700 transition-colors"
              >
                Continue shopping →
              </button>
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {cartItems.map((item) => (
                <CartItem key={item.product.id} item={item} />
              ))}
            </div>
          )}
        </div>

        {cartItems.length > 0 && (
          <div className="shrink-0 px-5 py-5 border-t border-stone-100 bg-amber-50">
            <div className="flex items-center justify-between mb-1">
              <span className="text-sm text-stone-500">Subtotal</span>
              <span className="text-sm font-semibold text-stone-700">
                {formatPrice(totalAmount)}
              </span>
            </div>
            <div className="flex items-center justify-between mb-5">
              <span className="text-base font-bold text-stone-900">Total</span>
              <span className="text-xl font-bold text-stone-900">
                {formatPrice(totalAmount)}
              </span>
            </div>
            <div className="flex flex-col gap-2">
              <Button
                onClick={handlePlaceOrder}
                loading={placing}
                size="lg"
                className="w-full"
              >
                {placing
                  ? "Placing Order…"
                  : `Place Order · ${formatPrice(totalAmount)}`}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={clearCart}
                className="w-full text-stone-400 hover:text-red-500"
              >
                Clear cart
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
