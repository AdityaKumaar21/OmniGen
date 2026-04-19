"use client";

import { useState, useEffect, useRef } from "react";
import { api, Product } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import { Search, X, Sparkles, TrendingUp, Package, ArrowRight, Zap, ShieldCheck, Truck } from "lucide-react";
import { motion, AnimatePresence, useInView } from "framer-motion";

const ROTATING_WORDS = ["Electronics", "Fashion", "Home & Garden", "Sports", "Beauty", "Books"];

const MARQUEE_ITEMS = [
  "⚡ Free Shipping on All Orders",
  "🛡️ Secure Payments via Razorpay",
  "🔄 7-Day Easy Returns",
  "✨ New Arrivals Every Week",
  "🎁 Exclusive Member Deals",
  "📦 100+ Products & Growing",
];

function RotatingWord() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const t = setInterval(() => setIndex((i) => (i + 1) % ROTATING_WORDS.length), 2000);
    return () => clearInterval(t);
  }, []);

  return (
    <span className="relative inline-block overflow-hidden h-[1.1em] align-bottom w-56 md:w-72">
      <AnimatePresence mode="wait">
        <motion.span
          key={index}
          className="absolute left-0 right-0 text-center gradient-text"
          initial={{ y: 40, opacity: 0, filter: "blur(6px)" }}
          animate={{ y: 0,  opacity: 1, filter: "blur(0px)" }}
          exit={{   y: -40, opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease: [0.25, 0.1, 0.25, 1] }}
        >
          {ROTATING_WORDS[index]}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

function Marquee() {
  const items = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];
  return (
    <div className="relative overflow-hidden bg-indigo-600 dark:bg-indigo-700 py-2.5 mb-10 -mx-4 sm:-mx-6 lg:-mx-8">
      <motion.div
        className="flex gap-10 whitespace-nowrap"
        animate={{ x: ["0%", "-50%"] }}
        transition={{ duration: 22, ease: "linear", repeat: Infinity }}
      >
        {items.map((item, i) => (
          <span key={i} className="text-white/90 text-xs font-semibold tracking-wide shrink-0">
            {item}
          </span>
        ))}
      </motion.div>
    </div>
  );
}

function FloatingBlob({ className }: { className: string }) {
  return (
    <motion.div
      className={`absolute rounded-full bg-white/10 blur-2xl ${className}`}
      animate={{ scale: [1, 1.15, 1], x: [0, 10, 0], y: [0, -12, 0] }}
      transition={{ duration: 7, ease: "easeInOut", repeat: Infinity }}
    />
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <motion.div
      className="flex flex-col items-center gap-1 bg-white/15 backdrop-blur-sm rounded-2xl px-6 py-3"
      whileHover={{ scale: 1.05, backgroundColor: "rgba(255,255,255,0.22)" }}
      transition={{ type: "spring", stiffness: 300 }}
    >
      <div className="text-white/70">{icon}</div>
      <span className="text-white font-black text-lg leading-none">{value}</span>
      <span className="text-white/60 text-xs">{label}</span>
    </motion.div>
  );
}

function ProductGrid({ products }: { products: Product[] }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5"
    >
      {products.map((product, i) => (
        <motion.div
          key={product.id}
          initial={{ opacity: 0, y: 32, filter: "blur(4px)" }}
          animate={inView ? { opacity: 1, y: 0, filter: "blur(0px)" } : {}}
          transition={{ duration: 0.4, delay: i * 0.06, ease: [0.25, 0.1, 0.25, 1] }}
        >
          <ProductCard product={product} index={i} />
        </motion.div>
      ))}
    </motion.div>
  );
}

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([]);
  const [selectedCategory, setSelectedCategory] = useState("");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);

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
      {/* ── Hero ── */}
      <motion.div
        className="relative overflow-hidden rounded-3xl mb-4 gradient-animated p-10 md:p-20 text-center"
        initial={{ opacity: 0, scale: 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.25, 0.1, 0.25, 1] }}
      >
        <FloatingBlob className="w-72 h-72 top-0 left-0 -translate-x-1/2 -translate-y-1/2" />
        <FloatingBlob className="w-96 h-96 bottom-0 right-0 translate-x-1/3 translate-y-1/3" />
        <FloatingBlob className="w-40 h-40 top-1/2 left-1/3" />

        <div className="relative z-10">
          {/* Badge */}
          <motion.div
            className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-4 py-2 rounded-full mb-6"
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Sparkles size={12} className="animate-pulse" /> New arrivals every week
          </motion.div>

          {/* Headline */}
          <motion.h1
            className="text-4xl md:text-6xl lg:text-7xl font-black text-white mb-4 leading-tight"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3, duration: 0.6 }}
          >
            Shop the Best<br />
            <RotatingWord />
          </motion.h1>

          <motion.p
            className="text-indigo-100 text-lg mb-10 max-w-md mx-auto"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
          >
            Discover curated products at unbeatable prices — delivered free.
          </motion.p>

          {/* Search */}
          <motion.div
            className="relative max-w-xl mx-auto mb-10"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.55 }}
          >
            <motion.div
              animate={{ boxShadow: searchFocused ? "0 0 0 4px rgba(255,255,255,0.3)" : "0 20px 60px rgba(0,0,0,0.15)" }}
              className="rounded-2xl overflow-hidden"
            >
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 z-10" size={18} />
              <input
                type="text"
                placeholder="Search for products, brands..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => setSearchFocused(false)}
                className="w-full pl-12 pr-12 py-4 text-gray-900 placeholder:text-gray-400 outline-none text-sm font-medium bg-white"
              />
              <AnimatePresence>
                {search && (
                  <motion.button
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.8 }}
                    onClick={() => setSearch("")}
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    <X size={16} />
                  </motion.button>
                )}
              </AnimatePresence>
            </motion.div>
          </motion.div>

          {/* Stats */}
          <motion.div
            className="flex items-center justify-center gap-4 flex-wrap"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.65 }}
          >
            <StatCard icon={<Package size={16} />} value={`${products.length || "100"}+`} label="Products" />
            <StatCard icon={<TrendingUp size={16} />} value={`${categories.length || "10"}+`} label="Categories" />
            <StatCard icon={<Zap size={16} />} value="Free" label="Shipping" />
          </motion.div>
        </div>
      </motion.div>

      {/* ── Marquee ── */}
      <Marquee />

      {/* ── Feature pills ── */}
      <motion.div
        className="flex items-center justify-center gap-3 flex-wrap mb-10"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.2 }}
      >
        {[
          { icon: <Truck size={14} />, label: "Free Delivery" },
          { icon: <ShieldCheck size={14} />, label: "Secure Payments" },
          { icon: <Zap size={14} />, label: "Fast Checkout" },
        ].map(({ icon, label }) => (
          <span key={label} className="inline-flex items-center gap-1.5 text-xs font-semibold text-gray-500 dark:text-gray-400 bg-white dark:bg-[#1a1929] border border-gray-100 dark:border-white/5 px-4 py-2 rounded-full shadow-sm">
            <span className="text-indigo-500">{icon}</span> {label}
          </span>
        ))}
      </motion.div>

      {/* ── Category filters ── */}
      {categories.length > 0 && (
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {["All", ...categories].map((cat) => {
              const active = cat === "All" ? selectedCategory === "" : selectedCategory === cat;
              return (
                <motion.button
                  key={cat}
                  onClick={() => setSelectedCategory(cat === "All" ? "" : cat === selectedCategory ? "" : cat)}
                  className={`relative px-5 py-2.5 rounded-2xl text-sm font-semibold whitespace-nowrap transition-colors duration-150 ${
                    active
                      ? "text-white"
                      : "bg-white dark:bg-[#1a1929] text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 border border-gray-200 dark:border-white/10"
                  }`}
                  whileTap={{ scale: 0.95 }}
                >
                  {active && (
                    <motion.span
                      layoutId="category-pill"
                      className="absolute inset-0 rounded-2xl gradient-animated"
                      transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    />
                  )}
                  <span className="relative z-10">{cat}</span>
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* ── Results count ── */}
      <AnimatePresence mode="wait">
        {!loading && !error && (
          <motion.div
            key="results"
            className="flex items-center justify-between mb-5"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">
              <span className="text-indigo-600 font-bold">{products.length}</span>{" "}
              {search || selectedCategory ? "results" : "products"}
            </p>
            {(search || selectedCategory) && (
              <button
                onClick={() => { setSearch(""); setSelectedCategory(""); }}
                className="text-xs text-indigo-600 dark:text-indigo-400 flex items-center gap-1 hover:underline font-medium"
              >
                Clear filters <X size={11} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Product grid ── */}
      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
          {Array.from({ length: 8 }).map((_, i) => (
            <motion.div
              key={i}
              className="bg-white dark:bg-[#1a1929] rounded-2xl border border-gray-100 dark:border-white/5 overflow-hidden"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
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
            </motion.div>
          ))}
        </div>
      ) : error ? (
        <motion.div className="text-center py-24" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <X size={28} className="text-red-500" />
          </div>
          <p className="text-gray-500">{error}</p>
        </motion.div>
      ) : products.length === 0 ? (
        <motion.div className="text-center py-24" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <div className="w-20 h-20 bg-indigo-50 dark:bg-indigo-950/30 rounded-full flex items-center justify-center mx-auto mb-4 animate-float">
            <Search size={32} className="text-indigo-400" />
          </div>
          <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-100 mb-1">No products found</h3>
          <p className="text-gray-400 text-sm">Try a different search or category</p>
          <button
            onClick={() => { setSearch(""); setSelectedCategory(""); }}
            className="mt-5 inline-flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 text-sm hover:underline font-medium"
          >
            Browse all products <ArrowRight size={13} />
          </button>
        </motion.div>
      ) : (
        <ProductGrid products={products} />
      )}
    </div>
  );
}
