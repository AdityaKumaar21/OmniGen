"use client";

import Link from "next/link";
import { Product } from "@/lib/api";
import { useCartStore } from "@/lib/cart-store";
import { ShoppingCart, Package, Eye, Star } from "lucide-react";
import { useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export default function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const addItem = useCartStore((s) => s.addItem);
  const [added, setAdded] = useState(false);

  const imageUrl = product.image_url
    ? product.image_url.startsWith("http") ? product.image_url : `${API_URL}${product.image_url}`
    : null;

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1800);
  };

  return (
    <div
      className="animate-fade-in-up opacity-0 card-hover group bg-white dark:bg-[#1a1929] rounded-2xl overflow-hidden border border-gray-100 dark:border-white/5 shadow-sm"
      style={{ animationDelay: `${index * 0.06}s`, animationFillMode: "forwards" }}
    >
      {/* Image */}
      <Link href={`/products/${product.id}`} className="block relative overflow-hidden aspect-square bg-gray-50 dark:bg-[#13121f]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-gray-200 dark:text-gray-700">
            <Package size={56} />
          </div>
        )}

        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-indigo-900/0 group-hover:bg-indigo-900/20 transition-all duration-300 flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 translate-y-2 group-hover:translate-y-0">
            <span className="flex items-center gap-2 bg-white text-indigo-700 text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
              <Eye size={12} /> Quick view
            </span>
          </div>
        </div>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          <span className="text-xs font-semibold bg-white/90 dark:bg-black/60 backdrop-blur-sm text-indigo-600 dark:text-indigo-400 px-2.5 py-1 rounded-full shadow-sm">
            {product.category}
          </span>
          {product.stock > 0 && product.stock <= 5 && (
            <span className="text-xs font-semibold bg-orange-500 text-white px-2.5 py-1 rounded-full">
              Only {product.stock} left
            </span>
          )}
          {product.stock === 0 && (
            <span className="text-xs font-semibold bg-gray-800 text-white px-2.5 py-1 rounded-full">
              Sold out
            </span>
          )}
        </div>
      </Link>

      {/* Info */}
      <div className="p-4">
        <div className="flex items-center gap-0.5 mb-1">
          {[1,2,3,4,5].map(s => (
            <Star key={s} size={10} className="text-amber-400 fill-amber-400" />
          ))}
          <span className="text-xs text-gray-400 ml-1">5.0</span>
        </div>

        <Link href={`/products/${product.id}`}>
          <h3 className="font-semibold text-gray-900 dark:text-gray-100 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors text-sm line-clamp-2 leading-snug">
            {product.name}
          </h3>
        </Link>

        <div className="mt-3 flex items-center justify-between gap-2">
          <span className="text-lg font-black text-gray-900 dark:text-white">${product.price.toFixed(2)}</span>
          {product.stock === 0 ? (
            <span className="text-xs text-gray-400 font-medium">Out of stock</span>
          ) : (
            <button
              onClick={handleAdd}
              className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-2 rounded-xl transition-all duration-200 active:scale-95 ${
                added
                  ? "bg-green-500 text-white scale-95"
                  : "bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-200 dark:shadow-indigo-900/40 hover:shadow-indigo-300"
              }`}
            >
              <ShoppingCart size={13} />
              {added ? "Added!" : "Add"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
