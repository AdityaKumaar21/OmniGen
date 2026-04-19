"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAdminStore } from "@/lib/admin-store";
import Link from "next/link";
import { Package, ShoppingBag, LogOut, Plus, BarChart3 } from "lucide-react";

export default function AdminDashboard() {
  const { token, email, logout } = useAdminStore();
  const router = useRouter();

  useEffect(() => {
    if (!token) router.push("/admin/login");
  }, [token, router]);

  if (!token) return null;

  const handleLogout = () => {
    logout();
    router.push("/admin/login");
  };

  return (
    <div>
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Admin Panel</h1>
          <p className="text-sm text-gray-400 mt-0.5">Logged in as {email}</p>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-red-600 transition-colors px-3 py-2 rounded-lg hover:bg-red-50"
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>

      {/* Quick actions */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Link
          href="/admin/products"
          className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow group"
        >
          <Package size={32} className="text-indigo-600 mb-3" />
          <h2 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">Products</h2>
          <p className="text-sm text-gray-400 mt-1">Manage your product catalog</p>
        </Link>

        <Link
          href="/admin/products/new"
          className="bg-indigo-600 border border-indigo-600 rounded-xl p-6 shadow-sm hover:bg-indigo-700 transition-colors group"
        >
          <Plus size={32} className="text-white mb-3" />
          <h2 className="font-semibold text-white">Add Product</h2>
          <p className="text-sm text-indigo-200 mt-1">Create a new product listing</p>
        </Link>

        <Link
          href="/admin/orders"
          className="bg-white border rounded-xl p-6 shadow-sm hover:shadow-md transition-shadow group"
        >
          <ShoppingBag size={32} className="text-indigo-600 mb-3" />
          <h2 className="font-semibold text-gray-900 group-hover:text-indigo-600 transition-colors">Orders</h2>
          <p className="text-sm text-gray-400 mt-1">View and manage customer orders</p>
        </Link>
      </div>

      <div className="mt-6 bg-white rounded-xl border shadow-sm p-6">
        <div className="flex items-center gap-2 text-gray-500 mb-3">
          <BarChart3 size={18} />
          <span className="font-medium">Quick Links</span>
        </div>
        <div className="flex gap-3 flex-wrap">
          <Link href="/" className="text-sm text-indigo-600 hover:underline">View Storefront →</Link>
          <Link href="/admin/products/new" className="text-sm text-indigo-600 hover:underline">Add New Product →</Link>
          <Link href="/admin/orders" className="text-sm text-indigo-600 hover:underline">Latest Orders →</Link>
        </div>
      </div>
    </div>
  );
}
