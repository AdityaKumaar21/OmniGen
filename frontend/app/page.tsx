"use client";

import { useState, useEffect } from "react";
import { api, Product } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import { Search, X, Sparkles, TrendingUp, Package } from "lucide-react";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    api.getCategories().then(setCategories).catch(console.error);
  }, []);

  useEffect(() => {
    setLoading(true);
    api
      .getProducts({ category: selectedCategory || undefined, search: search || undefined })
      .then(setProducts)
      .catch(() => setError("Failed to load products"))
      .finally(() => setLoading(false));
  }, [selectedCategory, search]);

  return (
    <div>
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl mb-10 gradient-animated p-10 md:p-16 text-center">
        {/* Decorative blobs */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-80 h-80 bg-white/10 rounded-full translate-x-1/3 translate-y-1/3" />
        <div className="absolute top-1/2 left-1/4 w-32 h-32 bg-white/5 rounded-full" />

        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-4 py-2 rounded-full mb-5 animate-fade-in">
            <Sparkles size={12} /> New arrivals every week
          </div>
          <h1 className="text-4xl md:text-6xl font-black text-white mb-4 leading-tight animate-fade-in-up">
            Shop Everything<br />
            <span className="text-indigo-200">You Love</span>
          </h1>
          <p className="text-indigo-100 text-lg mb-8 max-w-md mx-auto animate-fade-in-up" style={{ animationDelay: "0.1s" }}>
            Discover curated products at unbeatable prices
          </p>

          {/* Search */}
          <div className="relative max-w-lg mx-auto animate-fade-in-up" style={{ animationDelay: "0.2s" }}>
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-12 py-4 rounded-2xl text-gray-900 placeholder:text-gray-400 outline-none shadow-xl focus:ring-4 focus:ring-white/30 text-sm font-medium"
            />
            {search && (
              <button onClick={() => setSearch("")} className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors">
                <X size={16} />
              </button>
            )}
          </div>

          {/* Stats */}
          <div className="flex items-center justify-center gap-8 mt-8 text-white/80 text-sm animate-fade-in-up" style={{ animationDelay: "0.3s" }}>
            <div className="flex items-center gap-1.5"><Package size={14} /><span>{products.length || "100+"}  products</span></div>
            <div className="w-px h-4 bg-white/30" />
            <div className="flex items-center gap-1.5"><TrendingUp size={14} /><span>{categories.length} categories</span></div>
          </div>
        </div>
      </div>

      {/* Category filters */}
      {categories.length > 0 && (
        <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2 scrollbar-none animate-fade-in">
          <button
            onClick={() => setSelectedCategory("")}
            className={`px-5 py-2.5 rounded-2xl text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
              selectedCategory === ""
                ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                : "bg-white dark:bg-[#1a1929] text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 border border-gray-200 dark:border-white/10"
            }`}
          >
            All
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat === selectedCategory ? "" : cat)}
              className={`px-5 py-2.5 rounded-2xl text-sm font-semibold whitespace-nowrap transition-all duration-200 ${
                selectedCategory === cat
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-200"
                  : "bg-white dark:bg-[#1a1929] text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 border border-gray-200 dark:border-white/10"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      )}

      {/* Results header */}
      {!loading && !error && (
        <div className="flex items-center justify-between mb-5 animate-fade-in">
          <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
            {search || selectedCategory
              ? <><span className="text-indigo-600 font-semibold">{products.length}</span> results</>
              : <><span className="text-indigo-600 font-semibold">{products.length}</span> products</>}
          </p>
        </div>
      )}

      {/* Product grid */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="bg-white dark:bg-[#1a1929] rounded-2xl border border-gray-100 dark:border-white/5 overflow-hidden">
              <div className="aspect-square shimmer" />
              <div className="p-4 space-y-3">
                <div className="h-3 shimmer rounded-full w-1/3" />
                <div className="h-4 shimmer rounded-full w-3/4" />
                <div className="h-3 shimmer rounded-full w-full" />
                <div className="flex justify-between">
                  <div className="h-5 shimmer rounded-full w-1/4" />
                  <div className="h-8 shimmer rounded-xl w-1/4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-24">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <X size={28} className="text-red-500" />
          </div>
          <p className="text-gray-500">{error}</p>
        </div>
      ) : products.length === 0 ? (
        <div className="text-center py-24">
          <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto mb-4 animate-float">
            <Search size={32} className="text-indigo-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 mb-1">No products found</h3>
          <p className="text-gray-400 text-sm">Try a different search or category</p>
          {(search || selectedCategory) && (
            <button
              onClick={() => { setSearch(""); setSelectedCategory(""); }}
              className="mt-4 text-indigo-600 text-sm hover:underline font-medium"
            >
              Clear filters
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 stagger">
          {products.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>
      )}
    </div>
  );
}
