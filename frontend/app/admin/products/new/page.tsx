"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminStore } from "@/lib/admin-store";
import { adminApi, Product } from "@/lib/api";
import ProductForm from "@/components/ProductForm";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NewProductPage() {
  const { token } = useAdminStore();
  const router = useRouter();

  useEffect(() => {
    if (!token) router.push("/admin/login");
  }, [token, router]);

  if (!token) return null;

  const handleSubmit = async (data: Omit<Product, "id" | "created_at" | "updated_at">) => {
    await adminApi.createProduct(token, data);
    router.push("/admin/products");
  };

  return (
    <div className="max-w-2xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/products" className="text-gray-400 hover:text-gray-600">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-gray-900">Add Product</h1>
      </div>
      <ProductForm token={token} onSubmit={handleSubmit} submitLabel="Create Product" />
    </div>
  );
}
