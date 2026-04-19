"use client";

import { useState } from "react";
import {
  ChevronDown,
  Search,
  MessageCircle,
  Mail,
  Phone,
  Package,
  CreditCard,
  RotateCcw,
  Truck,
  ShieldCheck,
  CheckCircle2,
  HelpCircle,
} from "lucide-react";

const faqs: { category: string; icon: React.ReactNode; color: string; items: { q: string; a: string }[] }[] = [
  {
    category: "Orders",
    icon: <Package size={18} />,
    color: "indigo",
    items: [
      {
        q: "How do I place an order?",
        a: "Browse our products, add items to your cart, and proceed to checkout. Fill in your delivery details and complete payment via Razorpay. You'll receive an order confirmation with your order ID.",
      },
      {
        q: "Can I modify or cancel my order?",
        a: "Orders can be cancelled within 1 hour of placement. Once dispatched, cancellations are no longer possible. Contact our support team immediately if you need to make changes.",
      },
      {
        q: "How do I track my order?",
        a: "After placing an order, you'll receive an order ID. Use this ID in the order confirmation page or contact our support team with the ID to get real-time tracking updates.",
      },
    ],
  },
  {
    category: "Payments",
    icon: <CreditCard size={18} />,
    color: "violet",
    items: [
      {
        q: "What payment methods do you accept?",
        a: "We accept all major credit/debit cards, UPI (GPay, PhonePe, Paytm), net banking, and wallets through Razorpay — one of India's most trusted payment gateways.",
      },
      {
        q: "Is my payment information secure?",
        a: "Yes. All transactions are processed by Razorpay with PCI DSS Level 1 compliance. We never store your card details on our servers.",
      },
      {
        q: "I was charged but didn't receive an order confirmation.",
        a: "In rare cases, payments can be deducted but the order may fail due to network issues. Contact our support team with your transaction reference number and we'll resolve it within 24 hours.",
      },
    ],
  },
  {
    category: "Shipping",
    icon: <Truck size={18} />,
    color: "blue",
    items: [
      {
        q: "How long does delivery take?",
        a: "Standard delivery takes 3–7 business days. Express delivery (1–2 business days) is available at checkout for select pin codes.",
      },
      {
        q: "Do you offer free shipping?",
        a: "Yes! We offer free standard shipping on all orders. No minimum order value required.",
      },
      {
        q: "Do you ship internationally?",
        a: "Currently we ship within India only. International shipping is on our roadmap — stay tuned!",
      },
    ],
  },
  {
    category: "Returns & Refunds",
    icon: <RotateCcw size={18} />,
    color: "emerald",
    items: [
      {
        q: "What is your return policy?",
        a: "We offer a hassle-free 7-day return policy from the date of delivery. Items must be unused, in original packaging, and accompanied by the invoice.",
      },
      {
        q: "How do I initiate a return?",
        a: "Contact our support team via email or phone with your order ID. Our team will schedule a pickup within 48 hours and process your refund once the item is received.",
      },
      {
        q: "When will I receive my refund?",
        a: "Refunds are processed within 5–7 business days after we receive and inspect the returned item. The amount is credited back to the original payment method.",
      },
    ],
  },
];

const colorMap: Record<string, string> = {
  indigo: "bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400",
  violet: "bg-violet-50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400",
  blue: "bg-blue-50 dark:bg-blue-950/30 text-blue-600 dark:text-blue-400",
  emerald: "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400",
};

function Accordion({ q, a }: { q: string; a: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={`border border-gray-100 dark:border-white/5 rounded-2xl overflow-hidden transition-all duration-200 ${open ? "bg-indigo-50/50 dark:bg-indigo-950/20 border-indigo-100 dark:border-indigo-900/50" : "bg-white dark:bg-[#1a1929]"}`}>
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center justify-between gap-4 px-5 py-4 text-left"
      >
        <span className="text-sm font-semibold text-gray-800 dark:text-gray-100">{q}</span>
        <ChevronDown
          size={16}
          className={`shrink-0 text-gray-400 transition-transform duration-300 ${open ? "rotate-180 text-indigo-500" : ""}`}
        />
      </button>
      {open && (
        <div className="px-5 pb-4 text-sm text-gray-500 dark:text-gray-400 leading-relaxed animate-fade-in">
          {a}
        </div>
      )}
    </div>
  );
}

export default function HelpPage() {
  const [search, setSearch] = useState("");
  const [sent, setSent] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", message: "" });

  const filtered = faqs.map((cat) => ({
    ...cat,
    items: cat.items.filter(
      (item) =>
        !search ||
        item.q.toLowerCase().includes(search.toLowerCase()) ||
        item.a.toLowerCase().includes(search.toLowerCase())
    ),
  })).filter((cat) => cat.items.length > 0);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
    setForm({ name: "", email: "", message: "" });
    setTimeout(() => setSent(false), 4000);
  };

  return (
    <div className="animate-fade-in max-w-4xl mx-auto">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-3xl gradient-animated p-10 text-center mb-12">
        <div className="absolute top-0 left-0 w-48 h-48 bg-white/10 rounded-full -translate-x-1/2 -translate-y-1/2" />
        <div className="absolute bottom-0 right-0 w-64 h-64 bg-white/10 rounded-full translate-x-1/3 translate-y-1/3" />
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white text-xs font-semibold px-4 py-2 rounded-full mb-4">
            <HelpCircle size={12} /> We&apos;re here to help
          </div>
          <h1 className="text-4xl font-black text-white mb-3">Help &amp; Support</h1>
          <p className="text-indigo-100 text-sm mb-7 max-w-sm mx-auto">Search our FAQ or get in touch with our support team.</p>

          {/* Search */}
          <div className="relative max-w-md mx-auto">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={16} />
            <input
              type="text"
              placeholder="Search for answers..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-gray-900 placeholder:text-gray-400 outline-none shadow-xl focus:ring-4 focus:ring-white/30 text-sm font-medium"
            />
          </div>
        </div>
      </div>

      {/* Contact options */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-12">
        {[
          { icon: <Mail size={22} />, label: "Email Us", value: "support@omnigen.com", sub: "Reply within 24 hours", color: "indigo" },
          { icon: <Phone size={22} />, label: "Call Us", value: "+91 98765 43210", sub: "Mon–Sat, 9am–6pm", color: "violet" },
          { icon: <MessageCircle size={22} />, label: "Live Chat", value: "Start a chat", sub: "Typically replies in minutes", color: "emerald" },
        ].map(({ icon, label, value, sub, color }) => (
          <div key={label} className="bg-white dark:bg-[#1a1929] border border-gray-100 dark:border-white/5 rounded-2xl p-5 flex flex-col items-center text-center gap-3 shadow-sm card-hover">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${colorMap[color]}`}>
              {icon}
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-400 dark:text-gray-500 uppercase tracking-wide mb-0.5">{label}</p>
              <p className="font-bold text-gray-900 dark:text-white text-sm">{value}</p>
              <p className="text-xs text-gray-400 mt-0.5">{sub}</p>
            </div>
          </div>
        ))}
      </div>

      {/* FAQ */}
      <div className="mb-12">
        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">Frequently Asked Questions</h2>
        <p className="text-sm text-gray-400 mb-8">
          {search ? `${filtered.reduce((a, c) => a + c.items.length, 0)} results for "${search}"` : "Browse by category below"}
        </p>

        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 bg-indigo-50 dark:bg-indigo-950/30 rounded-full flex items-center justify-center mx-auto mb-4 animate-float">
              <Search size={28} className="text-indigo-400" />
            </div>
            <p className="text-gray-500 dark:text-gray-400 font-medium">No results found for &quot;{search}&quot;</p>
            <button onClick={() => setSearch("")} className="mt-3 text-indigo-600 dark:text-indigo-400 text-sm hover:underline">Clear search</button>
          </div>
        ) : (
          <div className="space-y-8">
            {filtered.map((cat) => (
              <div key={cat.category}>
                <div className="flex items-center gap-2.5 mb-4">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${colorMap[cat.color]}`}>
                    {cat.icon}
                  </div>
                  <h3 className="font-bold text-gray-900 dark:text-white">{cat.category}</h3>
                </div>
                <div className="space-y-2">
                  {cat.items.map((item) => (
                    <Accordion key={item.q} q={item.q} a={item.a} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Contact form */}
      <div className="bg-white dark:bg-[#1a1929] border border-gray-100 dark:border-white/5 rounded-3xl p-8 shadow-sm">
        <div className="flex items-center gap-3 mb-6">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
            <MessageCircle size={18} />
          </div>
          <div>
            <h2 className="text-xl font-black text-gray-900 dark:text-white">Still need help?</h2>
            <p className="text-sm text-gray-400">Send us a message and we&apos;ll get back to you soon.</p>
          </div>
        </div>

        {sent ? (
          <div className="flex flex-col items-center py-10 animate-fade-in">
            <div className="w-16 h-16 bg-green-50 dark:bg-green-950/30 rounded-full flex items-center justify-center mb-4">
              <CheckCircle2 size={32} className="text-green-500" />
            </div>
            <p className="font-bold text-gray-900 dark:text-white text-lg">Message sent!</p>
            <p className="text-sm text-gray-400 mt-1">We&apos;ll reply to your email within 24 hours.</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Your Name</label>
                <input
                  required
                  type="text"
                  placeholder="John Doe"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-sm transition-all"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Email Address</label>
                <input
                  required
                  type="email"
                  placeholder="john@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-sm transition-all"
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-400 mb-1.5">Message</label>
              <textarea
                required
                rows={5}
                placeholder="Describe your issue or question in detail..."
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-gray-200 dark:border-white/10 bg-gray-50 dark:bg-white/5 text-gray-900 dark:text-gray-100 placeholder:text-gray-400 outline-none focus:ring-2 focus:ring-indigo-400 focus:border-indigo-400 text-sm transition-all resize-none"
              />
            </div>
            <div className="flex items-center gap-3">
              <button
                type="submit"
                className="flex items-center gap-2 gradient-animated text-white px-7 py-3 rounded-xl font-bold text-sm shadow-lg shadow-indigo-200 dark:shadow-indigo-900/40 hover:scale-105 active:scale-95 transition-all duration-200"
              >
                <ShieldCheck size={16} /> Send Message
              </button>
              <p className="text-xs text-gray-400">We typically respond within 24 hours.</p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
