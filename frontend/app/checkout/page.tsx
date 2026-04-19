"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/lib/cart-store";
import { api } from "@/lib/api";
import Link from "next/link";
import { ArrowLeft, ShoppingBag, Loader2, CreditCard, CheckCircle2 } from "lucide-react";
import Script from "next/script";

declare global {
  interface Window {
    Razorpay: new (options: RazorpayOptions) => RazorpayInstance;
  }
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string };
  theme: { color: string };
  modal: { ondismiss: () => void };
  handler: (response: RazorpayResponse) => void;
}

interface RazorpayResponse {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayInstance {
  open: () => void;
}

type Step = "details" | "payment";

export default function CheckoutPage() {
  const router = useRouter();
  const { items, total, clearCart } = useCartStore();
  const [step, setStep] = useState<Step>("details");
  const [loading, setLoading] = useState(false);
  const [sdkReady, setSdkReady] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    customer_name: "",
    customer_email: "",
    customer_address: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleProceedToPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sdkReady) { setError("Payment SDK is still loading, please wait."); return; }
    setLoading(true);
    setError("");

    try {
      const amountInPaise = Math.round(total() * 100);
      const order = await api.createRazorpayOrder({
        amount: amountInPaise,
        currency: "INR",
        customer_name: form.customer_name,
        customer_email: form.customer_email,
      });

      const options: RazorpayOptions = {
        key: order.key_id,
        amount: order.amount,
        currency: order.currency,
        name: "OmniGen",
        description: `${items.length} item${items.length > 1 ? "s" : ""}`,
        order_id: order.razorpay_order_id,
        prefill: {
          name: form.customer_name,
          email: form.customer_email,
        },
        theme: { color: "#4f46e5" },
        modal: {
          ondismiss: () => {
            setLoading(false);
            setError("Payment cancelled.");
          },
        },
        handler: async (response: RazorpayResponse) => {
          try {
            const verification = await api.verifyPayment({
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });

            if (!verification.verified) {
              setError("Payment verification failed. Please contact support.");
              setLoading(false);
              return;
            }

            const createdOrder = await api.createOrder({
              ...form,
              payment_id: response.razorpay_payment_id,
              items: items.map((i) => ({ product_id: i.product.id, quantity: i.quantity })),
            });

            clearCart();
            router.push(`/order-confirmation?id=${createdOrder.id}`);
          } catch (err: unknown) {
            setError(err instanceof Error ? err.message : "Order creation failed.");
            setLoading(false);
          }
        },
      };

      const rzp = new window.Razorpay(options);
      rzp.open();
      setStep("payment");
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Failed to initiate payment.");
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="text-center py-24">
        <p className="text-gray-500 text-lg">No items in cart.</p>
        <Link href="/" className="mt-4 inline-block text-indigo-600 hover:underline">Go shopping</Link>
      </div>
    );
  }

  return (
    <>
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        onReady={() => setSdkReady(true)}
      />

      <div>
        <Link href="/cart" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-700 mb-6">
          <ArrowLeft size={16} /> Back to cart
        </Link>

        <h1 className="text-2xl font-bold text-gray-900 mb-2">Checkout</h1>

        {/* Step indicator */}
        <div className="flex items-center gap-3 mb-8">
          <div className={`flex items-center gap-2 text-sm font-medium ${step === "details" ? "text-indigo-600" : "text-green-600"}`}>
            {step === "payment"
              ? <CheckCircle2 size={16} />
              : <span className="w-5 h-5 rounded-full bg-indigo-600 text-white text-xs flex items-center justify-center">1</span>}
            Your Details
          </div>
          <div className="h-px w-8 bg-gray-300" />
          <div className={`flex items-center gap-2 text-sm font-medium ${step === "payment" ? "text-indigo-600" : "text-gray-400"}`}>
            <span className={`w-5 h-5 rounded-full text-xs flex items-center justify-center ${step === "payment" ? "bg-indigo-600 text-white" : "bg-gray-200 text-gray-500"}`}>2</span>
            Payment
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <form onSubmit={handleProceedToPayment} className="space-y-6">
              <div className="bg-white rounded-xl border shadow-sm p-6 space-y-4">
                <h2 className="text-lg font-semibold text-gray-900">Contact Information</h2>
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1">Full Name</label>
                  <input
                    name="customer_name"
                    value={form.customer_name}
                    onChange={handleChange}
                    required
                    placeholder="John Doe"
                    className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder:text-gray-400"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1">Email Address</label>
                  <input
                    name="customer_email"
                    type="email"
                    value={form.customer_email}
                    onChange={handleChange}
                    required
                    placeholder="john@example.com"
                    className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder:text-gray-400"
                  />
                </div>
              </div>

              <div className="bg-white rounded-xl border shadow-sm p-6 space-y-4">
                <h2 className="text-lg font-semibold text-gray-900">Shipping Address</h2>
                <div>
                  <label className="block text-sm font-semibold text-gray-800 mb-1">Address</label>
                  <textarea
                    name="customer_address"
                    value={form.customer_address}
                    onChange={handleChange}
                    required
                    rows={3}
                    placeholder="123 Main St, City, Country"
                    className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-gray-900 placeholder:text-gray-400"
                  />
                </div>
              </div>

              {error && (
                <div className="bg-red-50 text-red-600 px-4 py-3 rounded-xl text-sm">{error}</div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold transition-colors"
              >
                {loading
                  ? <><Loader2 size={18} className="animate-spin" /> Opening payment...</>
                  : <><CreditCard size={18} /> Pay ${total().toFixed(2)}</>}
              </button>

              {!sdkReady && (
                <p className="text-xs text-center text-gray-400 flex items-center justify-center gap-1">
                  <Loader2 size={12} className="animate-spin" /> Loading Razorpay...
                </p>
              )}
            </form>
          </div>

          {/* Order summary */}
          <div className="bg-white rounded-xl border shadow-sm p-6 h-fit sticky top-24">
            <h2 className="text-lg font-bold text-gray-900 mb-4">Your Order</h2>
            <div className="space-y-3">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex justify-between text-sm">
                  <span className="text-gray-600 truncate mr-2">
                    {product.name} <span className="text-gray-400">× {quantity}</span>
                  </span>
                  <span className="font-medium shrink-0">${(product.price * quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
            <div className="border-t mt-4 pt-4 flex justify-between font-bold text-gray-900">
              <span>Total</span>
              <span>${total().toFixed(2)}</span>
            </div>
            <p className="text-xs text-gray-400 mt-3 text-center">Secured by Razorpay</p>
          </div>
        </div>
      </div>
    </>
  );
}
