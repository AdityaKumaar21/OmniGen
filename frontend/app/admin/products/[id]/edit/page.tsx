"use client";

import { useEffect, useState } from "react";
import { use } from "react";
import { useRouter } from "next/navigation";
import { useAdminStore } from "@/lib/admin-store";
import { adminApi, api, Product } from "@/lib/api";
import ProductForm from "@/components/ProductForm";
import Link from "next/link";
import { ArrowLeft, Loader2 } from "lucide-react";

export default function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { token } = useAdminStore();
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) { router.push("/admin/login"); return; }
    api.getProduct(id).then(setProduct).finally(() => setLoading(false));
  }, [token, id, router]);

  if (!token) return null;

  const handleSubmit = async (data: Omit<Product, "id" | "created_at" | "updated_at">) => {
    await adminApi.updateProduct(token, id, data);
    router.push("/admin/products");
  };

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/products" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Edit Product</h1>
      </div>
      {loading ? (
        <div className="flex justify-center py-20"><Loader2 size={32} className="animate-spin text-indigo-600" /></div>
      ) : product ? (
        <ProductForm token={token} initial={product} onSubmit={handleSubmit} submitLabel="Save Changes" />
      ) : (
        <p className="text-gray-500">Product not found.</p>
      )}
    </div>
  );
}
