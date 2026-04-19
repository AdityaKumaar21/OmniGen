"use client";

import { useCartStore } from "@/lib/cart-store";
import Link from "next/link";
import { Trash2, ShoppingBag, ArrowRight, Package, Minus, Plus, ShoppingCart, Tag } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function CartPage() {
  const { items, removeItem, updateQuantity, total } = useCartStore();

  if (items.length === 0) {
    return (
      <div className="text-center py-28 animate-fade-in">
        <div className="w-24 h-24 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-5 animate-float">
          <ShoppingCart size={40} className="text-indigo-300" />
        </div>
        <h2 className="text-2xl font-black text-gray-800 mb-2">Your cart is empty</h2>
        <p className="text-gray-400 text-sm mb-8">Looks like you haven&apos;t added anything yet.</p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-7 py-3.5 rounded-2xl font-bold transition-all duration-200 shadow-lg shadow-indigo-200 hover:shadow-indigo-300 hover:scale-105 active:scale-95"
        >
          <ShoppingBag size={17} /> Browse Products
        </Link>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-black text-gray-900 dark:text-white">Shopping Cart</h1>
          <p className="text-sm text-gray-400 mt-1">{items.length} {items.length === 1 ? "item" : "items"} in your cart</p>
        </div>
        <Link href="/" className="text-sm text-indigo-600 hover:underline font-medium">
          Continue Shopping
        </Link>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2 space-y-4">
          {items.map(({ product, quantity }, i) => {
            const imageUrl = product.image_url
              ? product.image_url.startsWith("http") ? product.image_url : `${API_URL}${product.image_url}`
              : null;

            return (
              <div
                key={product.id}
                className="bg-white dark:bg-[#1a1929] rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm p-4 flex gap-4 animate-fade-in-up opacity-0"
                style={{ animationDelay: `${i * 0.07}s`, animationFillMode: "forwards" }}
              >
                {/* Product image */}
                <Link href={`/products/${product.id}`} className="w-24 h-24 bg-gray-50 dark:bg-white/5 rounded-xl overflow-hidden shrink-0 group">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-200">
                      <Package size={32} />
                    </div>
                  )}
                </Link>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-semibold text-indigo-500 bg-indigo-50 px-2 py-0.5 rounded-full">
                        {product.category}
                      </span>
                      <Link href={`/products/${product.id}`}>
                        <h3 className="font-semibold text-gray-900 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors mt-1 text-sm line-clamp-2">
                          {product.name}
                        </h3>
                      </Link>
                    </div>
                    <button
                      onClick={() => removeItem(product.id)}
                      className="text-gray-300 hover:text-red-500 transition-colors p-1 shrink-0"
                      title="Remove"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    {/* Qty controls */}
                    <div className="flex items-center bg-gray-100 dark:bg-white/10 rounded-xl overflow-hidden">
                      <button
                        onClick={() => updateQuantity(product.id, quantity - 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-200 text-gray-600 transition-colors"
                      >
                        <Minus size={12} />
                      </button>
                      <span className="w-8 text-center text-sm font-bold text-gray-900 dark:text-white">{quantity}</span>
                      <button
                        onClick={() => updateQuantity(product.id, quantity + 1)}
                        className="w-8 h-8 flex items-center justify-center hover:bg-gray-200 text-gray-600 transition-colors"
                      >
                        <Plus size={12} />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-xs text-gray-400">${product.price.toFixed(2)} each</p>
                      <p className="font-black text-gray-900 dark:text-white">${(product.price * quantity).toFixed(2)}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Order Summary */}
        <div className="h-fit sticky top-24 animate-fade-in-up opacity-0" style={{ animationDelay: "0.15s", animationFillMode: "forwards" }}>
          <div className="bg-white dark:bg-[#1a1929] rounded-2xl border border-gray-100 dark:border-white/5 shadow-sm p-6">
            <h2 className="text-lg font-black text-gray-900 dark:text-white mb-5 flex items-center gap-2">
              <Tag size={18} className="text-indigo-500" /> Order Summary
            </h2>

            <div className="space-y-3 text-sm">
              {items.map(({ product, quantity }) => (
                <div key={product.id} className="flex justify-between text-gray-500">
                  <span className="truncate mr-2 max-w-40">{product.name} <span className="text-gray-400">×{quantity}</span></span>
                  <span className="shrink-0 font-medium text-gray-700">${(product.price * quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-gray-100 dark:border-white/10 mt-5 pt-5">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-500 dark:text-gray-400">Subtotal</span>
                <span className="font-semibold text-gray-800 dark:text-gray-200">${total().toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center mt-2">
                <span className="text-sm text-gray-500 dark:text-gray-400">Shipping</span>
                <span className="text-sm text-green-600 font-semibold">Free</span>
              </div>
            </div>

            <div className="border-t border-gray-100 dark:border-white/10 mt-5 pt-5 flex justify-between items-center">
              <span className="font-black text-gray-900 dark:text-white text-lg">Total</span>
              <span className="font-black text-gray-900 dark:text-white text-2xl">${total().toFixed(2)}</span>
            </div>

            <Link
              href="/checkout"
              className="mt-6 w-full flex items-center justify-center gap-2 gradient-animated text-white py-4 rounded-2xl font-bold transition-all duration-200 shadow-lg shadow-indigo-200 hover:scale-105 active:scale-95 text-sm"
            >
              Proceed to Checkout <ArrowRight size={16} />
            </Link>

            <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-400 dark:text-gray-500">
              <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="1" y="4" width="22" height="16" rx="2" ry="2" />
                <line x1="1" y1="10" x2="23" y2="10" />
              </svg>
              Secure checkout powered by Razorpay
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
