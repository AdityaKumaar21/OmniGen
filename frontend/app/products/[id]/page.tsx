"use client";

import { useState, useEffect } from "react";
import { use } from "react";
import { api, Product } from "@/lib/api";
import { useCartStore } from "@/lib/cart-store";
import Link from "next/link";
import { ShoppingCart, ArrowLeft, Package, Star, Minus, Plus, Shield, Truck, RotateCcw, Check } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const addItem = useCartStore((s) => s.addItem);

  useEffect(() => {
    api.getProduct(id)
      .then(setProduct)
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, quantity);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  if (loading) {
    return (
      <div className="grid md:grid-cols-2 gap-10">
        <div className="aspect-square shimmer rounded-3xl" />
        <div className="space-y-5 pt-4">
          <div className="h-5 shimmer rounded-full w-1/4" />
          <div className="h-9 shimmer rounded-full w-3/4" />
          <div className="h-4 shimmer rounded-full w-full" />
          <div className="h-4 shimmer rounded-full w-4/5" />
          <div className="h-4 shimmer rounded-full w-2/3" />
          <div className="h-12 shimmer rounded-2xl w-1/3 mt-6" />
          <div className="h-14 shimmer rounded-2xl w-full mt-2" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="text-center py-24">
        <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 animate-float">
          <Package size={36} className="text-indigo-400" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Product not found</h2>
        <p className="text-gray-400 text-sm mb-6">This product may have been removed or doesn&apos;t exist.</p>
        <Link href="/" className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200">
          <ArrowLeft size={16} /> Back to shop
        </Link>
      </div>
    );
  }

  const imageUrl = product.image_url
    ? product.image_url.startsWith("http") ? product.image_url : `${API_URL}${product.image_url}`
    : null;

  const inStock = product.stock > 0;

  return (
    <div className="animate-fade-in">
      <Link href="/" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-indigo-600 mb-8 transition-colors group">
        <ArrowLeft size={15} className="group-hover:-translate-x-1 transition-transform duration-200" /> Back to shop
      </Link>

      <div className="grid md:grid-cols-2 gap-10">
        {/* Image panel */}
        <div className="relative group">
          <div className="aspect-square bg-white dark:bg-[#1a1929] rounded-3xl overflow-hidden border border-gray-100 dark:border-white/5 shadow-sm">
            {imageUrl ? (
              <img
                src={imageUrl}
                alt={product.name}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-200">
                <Package size={100} />
              </div>
            )}
          </div>

          {/* Stock badge */}
          {!inStock && (
            <div className="absolute top-4 left-4 bg-gray-800 text-white text-xs font-bold px-3 py-1.5 rounded-full">
              Sold Out
            </div>
          )}
          {inStock && product.stock <= 5 && (
            <div className="absolute top-4 left-4 bg-orange-500 text-white text-xs font-bold px-3 py-1.5 rounded-full">
              Only {product.stock} left!
            </div>
          )}
        </div>

        {/* Details panel */}
        <div className="flex flex-col animate-fade-in-up">
          <span className="inline-flex items-center text-xs font-semibold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full w-fit mb-3">
            {product.category}
          </span>

          <h1 className="text-3xl md:text-4xl font-black text-gray-900 dark:text-white leading-tight">{product.name}</h1>

          <div className="flex items-center gap-1.5 mt-3">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} size={14} className="text-amber-400 fill-amber-400" />
            ))}
            <span className="text-sm text-gray-400 ml-1">5.0 · 128 reviews</span>
          </div>

          <p className="text-gray-500 dark:text-gray-400 mt-5 leading-relaxed text-sm">{product.description}</p>

          <div className="mt-6 pt-6 border-t border-gray-100 dark:border-white/10">
            <div className="flex items-end gap-3">
              <span className="text-5xl font-black text-gray-900 dark:text-white">${product.price.toFixed(2)}</span>
            </div>
          </div>

          {!inStock ? (
            <div className="mt-6 flex items-center gap-3 bg-gray-50 border border-gray-200 text-gray-500 px-5 py-4 rounded-2xl font-medium">
              <Package size={18} /> This product is currently out of stock
            </div>
          ) : (
            <div className="mt-6 space-y-4">
              {/* Quantity */}
              <div className="flex items-center gap-4">
                <span className="text-sm font-semibold text-gray-700">Quantity</span>
                <div className="flex items-center bg-gray-100 dark:bg-white/10 rounded-2xl overflow-hidden">
                  <button
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-200 text-gray-600 transition-colors"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="w-10 text-center font-bold text-gray-900 dark:text-white text-sm">{quantity}</span>
                  <button
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="w-10 h-10 flex items-center justify-center hover:bg-gray-200 text-gray-600 transition-colors"
                  >
                    <Plus size={14} />
                  </button>
                </div>
                <span className="text-xs text-gray-400">{product.stock} in stock</span>
              </div>

              {/* Add to Cart */}
              <button
                onClick={handleAddToCart}
                className={`w-full flex items-center justify-center gap-2.5 py-4 px-6 rounded-2xl font-bold text-white text-sm transition-all duration-300 active:scale-98 ${
                  added
                    ? "bg-green-500 scale-98"
                    : "bg-indigo-600 hover:bg-indigo-700 shadow-lg shadow-indigo-200 hover:shadow-indigo-300"
                }`}
              >
                {added ? <Check size={18} /> : <ShoppingCart size={18} />}
                {added ? "Added to Cart!" : "Add to Cart"}
              </button>

              <Link
                href="/cart"
                className="block w-full text-center py-4 px-6 rounded-2xl font-bold text-sm border-2 border-indigo-100 dark:border-indigo-900 text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/50 hover:border-indigo-200 transition-all duration-200"
              >
                View Cart →
              </Link>
            </div>
          )}

          {/* Trust badges */}
          <div className="mt-8 grid grid-cols-3 gap-3">
            {[
              { icon: <Truck size={16} />, label: "Free Delivery", sub: "On orders above ₹499" },
              { icon: <Shield size={16} />, label: "Secure Pay", sub: "100% protected" },
              { icon: <RotateCcw size={16} />, label: "Easy Returns", sub: "7-day policy" },
            ].map(({ icon, label, sub }) => (
              <div key={label} className="bg-gray-50 dark:bg-white/5 rounded-2xl p-3 text-center">
                <div className="text-indigo-500 flex justify-center mb-1">{icon}</div>
                <p className="text-xs font-semibold text-gray-700 dark:text-gray-300">{label}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-0.5">{sub}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
