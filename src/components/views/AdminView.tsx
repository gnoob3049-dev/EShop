"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useProducts } from "@/context/ProductsContext";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import { PremiumButton, SectionLabel, Divider } from "@/components/premium";
import {
  Plus,
  Pencil,
  Trash2,
  X,
  Lock,
  Upload,
  Image as ImageIcon,
  Save,
  AlertTriangle,
} from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface FormState {
  name: string;
  description: string;
  price: string;
  category: string;
  stock: string;
  imageUrl: string;
}

const EMPTY: FormState = {
  name: "",
  description: "",
  price: "",
  category: "Electronics",
  stock: "",
  imageUrl: "",
};

export function AdminView() {
  const { user, isAdmin } = useAuth();
  const { products, refresh, loading } = useProducts();
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!user || !isAdmin) {
    return (
      <div className="px-5 sm:px-8 lg:px-12 py-32 text-center">
        <Lock className="size-9 text-[var(--text-tertiary)] mx-auto mb-8" strokeWidth={1.25} />
        <SectionLabel className="block mb-5">Restricted</SectionLabel>
        <h1 className="font-display text-4xl lg:text-5xl tracking-tight text-[var(--ink)] mb-4">
          Admin access required
        </h1>
        <p className="text-[var(--text-secondary)] mb-10">
          This area is reserved for store administrators.
        </p>
        <PremiumButton variant="accent" onClick={() => (window.location.hash = "#/login")}>
          Sign in as admin
        </PremiumButton>
      </div>
    );
  }

  const openAdd = () => {
    setForm(EMPTY);
    setEditingId(null);
    setShowForm(true);
  };

  const openEdit = (p: Product) => {
    setForm({
      name: p.name,
      description: p.description,
      price: String(p.price),
      category: p.category,
      stock: String(p.stock),
      imageUrl: p.imageUrl,
    });
    setEditingId(p.id);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(EMPTY);
    if (fileRef.current) fileRef.current.value = "";
  };

  const onFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2.5 * 1024 * 1024) {
      toast.error("Image too large (max 2.5MB)");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((f) => ({ ...f, imageUrl: reader.result as string }));
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim() || !form.price || !form.stock) {
      toast.error("Name, description, price and stock are required");
      return;
    }
    const price = parseFloat(form.price);
    const stock = parseInt(form.stock, 10);
    if (isNaN(price) || price < 0 || isNaN(stock) || stock < 0) {
      toast.error("Price and stock must be valid numbers");
      return;
    }
    setSaving(true);
    try {
      // Image is optional — fall back to a clean placeholder so the product
      // can always be created even without an image.
      const imageUrl = form.imageUrl.trim() ||
        `https://placehold.co/600x750/f6f6f5/141414?text=${encodeURIComponent(form.name.trim())}`;
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price,
        category: form.category,
        stock,
        imageUrl,
      };
      if (editingId) {
        await api.updateProduct(editingId, payload);
        toast.success("Product updated");
      } else {
        await api.createProduct(payload);
        toast.success("Product added");
      }
      await refresh();
      closeForm();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Save failed");
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteId) return;
    try {
      await api.deleteProduct(deleteId);
      toast.success("Product removed");
      await refresh();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Delete failed");
    } finally {
      setDeleteId(null);
    }
  };

  const totalStockValue = products.reduce((s, p) => s + p.price * p.stock, 0);
  const lowStockCount = products.filter((p) => p.stock > 0 && p.stock <= 5).length;
  const outStockCount = products.filter((p) => p.stock <= 0).length;

  return (
    <div>
      {/* Header */}
      <section className="px-5 sm:px-8 lg:px-12 pt-16 lg:pt-24 pb-8">
        <div className="max-w-[1400px] mx-auto flex items-end justify-between gap-6 flex-wrap">
          <div>
            <SectionLabel className="block mb-6">Admin</SectionLabel>
            <h1 className="font-display text-4xl sm:text-6xl lg:text-7xl tracking-tight text-[var(--ink)]">
              Dashboard
            </h1>
          </div>
          <PremiumButton variant="primary" onClick={openAdd}>
            <Plus className="size-4" /> New product
          </PremiumButton>
        </div>
      </section>

      <Divider />

      {/* Stats */}
      <section className="px-5 sm:px-8 lg:px-12 py-12 lg:py-16">
        <div className="max-w-[1400px] mx-auto grid grid-cols-2 lg:grid-cols-4 gap-px bg-[var(--line)] border border-[var(--line)]">
          <Stat label="Products" value={products.length} />
          <Stat label="Stock value" value={`$${Math.round(totalStockValue).toLocaleString()}`} />
          <Stat label="Low stock" value={lowStockCount} />
          <Stat label="Sold out" value={outStockCount} />
        </div>
      </section>

      {/* Form */}
      {showForm && (
        <section className="px-5 sm:px-8 lg:px-12 pb-12 lg:pb-16">
          <div className="max-w-[1400px] mx-auto">
            <div className="border border-[var(--line)] rounded-[var(--radius-lg)] p-8 lg:p-10 bg-white/80 backdrop-blur-xl gloss-panel">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-display text-2xl lg:text-3xl tracking-tight text-[var(--ink)]">
                  {editingId ? "Edit product" : "New product"}
                </h2>
                <button
                  onClick={closeForm}
                  className="size-9 rounded-full hover:bg-[var(--bg-warm)] flex items-center justify-center transition-colors"
                  aria-label="Close"
                >
                  <X className="size-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <FormField label="Name" required>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Product name"
                    required
                    className="input-premium"
                  />
                </FormField>
                <FormField label="Category" required>
                  <select
                    value={form.category}
                    onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                    className="input-premium"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </FormField>
                <FormField label="Price (USD)" required>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.price}
                    onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="0.00"
                    required
                    className="input-premium"
                  />
                </FormField>
                <FormField label="Stock (units)" required>
                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                    placeholder="0"
                    required
                    className="input-premium"
                  />
                </FormField>
                <div className="lg:col-span-2">
                  <FormField label="Description" required>
                    <textarea
                      value={form.description}
                      onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                      placeholder="A short, considered description…"
                      required
                      rows={3}
                      className="input-premium"
                    />
                  </FormField>
                </div>

                <div className="lg:col-span-2">
                  <FormField label="Image (optional)">
                    <div className="flex flex-col sm:flex-row gap-4">
                      <div className="w-24 h-28 shrink-0 product-stage flex items-center justify-center">
                        {form.imageUrl ? (
                          <img src={form.imageUrl} alt="preview" className="w-full h-full object-cover" />
                        ) : (
                          <ImageIcon className="size-7 text-[var(--text-tertiary)]" strokeWidth={1.25} />
                        )}
                      </div>
                      <div className="flex-1 space-y-3">
                        <input
                          ref={fileRef}
                          type="file"
                          accept="image/*"
                          onChange={onFile}
                          className="hidden"
                        />
                        <div className="flex gap-2">
                          <PremiumButton type="button" variant="outline" size="sm" onClick={() => fileRef.current?.click()}>
                            <Upload className="size-3.5" /> Upload file
                          </PremiumButton>
                        </div>
                        <input
                          type="text"
                          value={form.imageUrl.startsWith("data:") ? "" : form.imageUrl}
                          onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                          placeholder="…or paste an image URL"
                          className="input-premium"
                        />
                        <p className="text-[11px] text-[var(--text-tertiary)]">
                          {form.imageUrl.startsWith("data:")
                            ? "Image uploaded"
                            : "JPG/PNG up to 2.5MB, or paste a URL"}
                        </p>
                      </div>
                    </div>
                  </FormField>
                </div>

                <div className="lg:col-span-2 flex gap-3 pt-2">
                  <PremiumButton type="submit" variant="primary" disabled={saving}>
                    <Save className="size-4" /> {saving ? "Saving…" : editingId ? "Update" : "Publish"}
                  </PremiumButton>
                  <PremiumButton type="button" variant="ghost" onClick={closeForm}>
                    Cancel
                  </PremiumButton>
                </div>
              </form>
            </div>
          </div>
        </section>
      )}

      {/* Registry */}
      <section className="px-5 sm:px-8 lg:px-12 pb-24">
        <div className="max-w-[1400px] mx-auto">
          <div className="flex items-end justify-between mb-8">
            <SectionLabel>Product registry · {products.length}</SectionLabel>
          </div>

          {loading ? (
            <p className="text-[var(--text-secondary)] py-12">Loading…</p>
          ) : products.length === 0 ? (
            <div className="py-20 text-center">
              <p className="font-display text-2xl text-[var(--ink)] mb-2">No products yet</p>
              <p className="text-[var(--text-secondary)]">Add your first product to get started.</p>
            </div>
          ) : (
            <div className="overflow-x-auto border border-[var(--line)] rounded-[var(--radius-lg)] gloss-panel bg-white/60 backdrop-blur-xl">
              <table className="w-full text-[14px] min-w-[720px]">
                <thead>
                  <tr className="text-left border-b border-[var(--line)] bg-white/40">
                    <th className="py-4 px-5 font-medium eyebrow-tight">Product</th>
                    <th className="py-4 px-5 font-medium eyebrow-tight">Category</th>
                    <th className="py-4 px-5 font-medium eyebrow-tight text-right">Price</th>
                    <th className="py-4 px-5 font-medium eyebrow-tight text-right">Stock</th>
                    <th className="py-4 px-5 font-medium eyebrow-tight text-right">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((p) => (
                    <tr key={p.id} className="border-b border-[var(--line)] last:border-0 hover:bg-[var(--bg-warm)]/50 transition-colors">
                      <td className="py-4 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-12 shrink-0 product-stage">
                            <img src={p.imageUrl} alt={p.name} className="w-full h-full object-cover" />
                          </div>
                          <div className="min-w-0">
                            <p className="text-[var(--ink)] truncate max-w-[220px]">{p.name}</p>
                            <p className="text-[11px] text-[var(--text-tertiary)] tabular-nums">{p.id.slice(-6).toUpperCase()}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-4 px-5 text-[var(--text-secondary)]">{p.category}</td>
                      <td className="py-4 px-5 text-right text-[var(--ink)] tabular-nums">${p.price.toFixed(2)}</td>
                      <td className="py-4 px-5 text-right">
                        <span className={cn(
                          "text-[12px] px-2.5 py-1 rounded-full",
                          p.stock <= 0 ? "tag-out" : p.stock <= 5 ? "tag-low" : "tag-neutral"
                        )}>
                          {p.stock}
                        </span>
                      </td>
                      <td className="py-4 px-5">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => openEdit(p)}
                            className="size-9 rounded-full border border-[var(--line-strong)] flex items-center justify-center hover:border-[var(--ink)] hover:bg-[var(--ink)] hover:text-white transition-all duration-300"
                            aria-label={`Edit ${p.name}`}
                          >
                            <Pencil className="size-3.5" />
                          </button>
                          <button
                            onClick={() => setDeleteId(p.id)}
                            className="size-9 rounded-full border border-[var(--line-strong)] flex items-center justify-center hover:border-[var(--destructive)] hover:bg-[var(--destructive)] hover:text-white transition-all duration-300"
                            aria-label={`Delete ${p.name}`}
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>

      {/* Delete confirm modal */}
      {deleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/40 backdrop-blur-sm animate-fade-in"
          onClick={() => setDeleteId(null)}
        >
          <div
            className="bg-white/90 backdrop-blur-2xl rounded-[var(--radius-lg)] max-w-sm w-full p-8 shadow-lift gloss-panel"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="size-12 rounded-full bg-[#fdecec] flex items-center justify-center mb-5">
              <AlertTriangle className="size-5 text-[var(--destructive)]" />
            </div>
            <h3 className="font-display text-2xl tracking-tight text-[var(--ink)] mb-2">
              Remove product?
            </h3>
            <p className="text-[14px] text-[var(--text-secondary)] mb-7">
              This will permanently remove the product from your store. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <PremiumButton variant="primary" className="flex-1 bg-[var(--destructive)] border-[var(--destructive)] hover:bg-white hover:text-[var(--destructive)]" onClick={confirmDelete}>
                <Trash2 className="size-4" /> Delete
              </PremiumButton>
              <PremiumButton variant="ghost" className="flex-1" onClick={() => setDeleteId(null)}>
                Cancel
              </PremiumButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number | string }) {
  return (
    <div className="bg-white/60 backdrop-blur-sm p-6 lg:p-8">
      <p className="eyebrow-tight mb-3">{label}</p>
      <p className="font-display text-3xl lg:text-4xl text-[var(--ink)] tabular-nums">{value}</p>
    </div>
  );
}

function FormField({
  label,
  required,
  children,
}: {
  label: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block text-[12px] font-medium text-[var(--ink)] mb-2 tracking-wide">
        {label} {required && <span className="text-[var(--text-tertiary)]">*</span>}
      </span>
      {children}
    </label>
  );
}
