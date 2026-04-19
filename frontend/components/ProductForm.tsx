"use client";

import { useState, useRef } from "react";
import { adminApi, Product } from "@/lib/api";
import { Upload, Loader2, X } from "lucide-react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

interface ProductFormProps {
  token: string;
  initial?: Partial<Product>;
  onSubmit: (data: Omit<Product, "id" | "created_at" | "updated_at">) => Promise<void>;
  submitLabel: string;
}

export default function ProductForm({ token, initial, onSubmit, submitLabel }: ProductFormProps) {
  const [form, setForm] = useState({
    name: initial?.name ?? "",
    description: initial?.description ?? "",
    price: initial?.price?.toString() ?? "",
    stock: initial?.stock?.toString() ?? "",
    category: initial?.category ?? "",
    image_url: initial?.image_url ?? "",
  });
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const url = await adminApi.uploadImage(token, file);
      setForm((f) => ({ ...f, image_url: url }));
    } catch {
      setError("Image upload failed");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await onSubmit({
        name: form.name,
        description: form.description,
        price: parseFloat(form.price),
        stock: parseInt(form.stock),
        category: form.category,
        image_url: form.image_url || null,
      });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const imagePreview = form.image_url
    ? form.image_url.startsWith("http") ? form.image_url : `${API_URL}${form.image_url}`
    : null;

  return (
    <form onSubmit={handleSubmit} className="space-y-6 bg-white rounded-xl border shadow-sm p-6">
      {/* Image upload */}
      <div>
        <label className="block text-sm font-semibold text-gray-800 mb-2">Product Image</label>
        <div className="flex items-start gap-4">
          <div className="w-24 h-24 bg-gray-100 rounded-xl overflow-hidden border flex items-center justify-center shrink-0">
            {imagePreview ? (
              <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <Upload size={24} className="text-gray-300" />
            )}
          </div>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex items-center gap-2 border px-3 py-2 rounded-lg text-sm font-medium text-gray-600 hover:bg-gray-50 transition-colors disabled:opacity-50"
            >
              {uploading ? <Loader2 size={14} className="animate-spin" /> : <Upload size={14} />}
              {uploading ? "Uploading..." : "Upload Image"}
            </button>
            <input
              name="image_url"
              value={form.image_url}
              onChange={handleChange}
              placeholder="Or paste image URL"
              className="block border rounded-lg px-3 py-2 text-sm w-64 outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder:text-gray-400"
            />
            {form.image_url && (
              <button type="button" onClick={() => setForm((f) => ({ ...f, image_url: "" }))} className="text-xs text-red-400 hover:text-red-600 flex items-center gap-1">
                <X size={12} /> Remove
              </button>
            )}
          </div>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleUpload} className="hidden" />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-4">
        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-gray-800 mb-1">Product Name *</label>
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            required
            placeholder="e.g. Wireless Headphones"
            className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder:text-gray-400"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-gray-800 mb-1">Description *</label>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            required
            rows={3}
            placeholder="Describe your product..."
            className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent resize-none text-gray-900 placeholder:text-gray-400"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-1">Price ($) *</label>
          <input
            name="price"
            type="number"
            step="0.01"
            min="0"
            value={form.price}
            onChange={handleChange}
            required
            placeholder="29.99"
            className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder:text-gray-400"
          />
        </div>

        <div>
          <label className="block text-sm font-semibold text-gray-800 mb-1">Stock *</label>
          <input
            name="stock"
            type="number"
            min="0"
            value={form.stock}
            onChange={handleChange}
            required
            placeholder="100"
            className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder:text-gray-400"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-sm font-semibold text-gray-800 mb-1">Category *</label>
          <input
            name="category"
            value={form.category}
            onChange={handleChange}
            required
            placeholder="e.g. Electronics, Clothing, Books"
            className="w-full border rounded-lg px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent text-gray-900 placeholder:text-gray-400"
          />
        </div>
      </div>

      {error && <p className="text-sm text-red-500 bg-red-50 px-3 py-2 rounded-lg">{error}</p>}

      <button
        type="submit"
        disabled={submitting || uploading}
        className="w-full flex items-center justify-center gap-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white py-3 rounded-xl font-semibold transition-colors"
      >
        {submitting ? <><Loader2 size={18} className="animate-spin" /> Saving...</> : submitLabel}
      </button>
    </form>
  );
}
