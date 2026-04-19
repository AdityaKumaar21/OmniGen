"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle, Package } from "lucide-react";

function ConfirmationContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get("id");

  return (
    <div className="max-w-md mx-auto text-center py-20">
      <CheckCircle size={80} className="mx-auto text-green-500 mb-6" />
      <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Placed!</h1>
      <p className="text-gray-500 mb-2">Thank you for shopping with OmniGen.</p>
      {orderId && (
        <p className="text-sm text-gray-400 mb-8 font-mono bg-gray-100 px-3 py-2 rounded-lg">
          Order ID: {orderId}
        </p>
      )}
      <p className="text-gray-500 mb-8">
        We&apos;ll process your order shortly. You&apos;ll receive a confirmation at your email.
      </p>
      <Link
        href="/"
        className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors"
      >
        <Package size={18} />
        Continue Shopping
      </Link>
    </div>
  );
}

export default function OrderConfirmationPage() {
  return (
    <Suspense>
      <ConfirmationContent />
    </Suspense>
  );
}
