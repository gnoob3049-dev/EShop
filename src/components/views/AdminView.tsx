"use client";

import { useEffect, useRef, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { useProducts } from "@/context/ProductsContext";
import { api } from "@/lib/api";
import type { Product } from "@/lib/types";
import { CATEGORIES } from "@/lib/types";
import {
  SolariPanel,
  GrooveDivider,
  FlapButton,
  FlapText,
  StatNumber,
  LoadingFlaps,
} from "@/components/solari";
import {
  Shield,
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
      <div className="space-y-6">
        <GrooveDivider label="RESTRICTED TERMINAL" />
        <SolariPanel deep className="text-center py-12">
          <Lock className="size-10 text-amber-dim mx-auto mb-4" />
          <div className="text-xl text-amber-glow tracking-[0.15em] mb-2">
            <FlapText text="ACCESS DENIED" stagger={0.04} />
          </div>
          <p className="text-amber-dim text-sm mb-6">
            This terminal is restricted to station masters only.
          </p>
          <FlapButton variant="primary" onClick={() => (window.location.hash = "#/login")}>
            LOGIN AS ADMIN
          </FlapButton>
        </SolariPanel>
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
    reader.onload = () => {
      setForm((f) => ({ ...f, imageUrl: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.description.trim() || !form.price || !form.stock || !form.imageUrl) {
      toast.error("All fields including image are required");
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
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price,
        category: form.category,
        stock,
        imageUrl: form.imageUrl,
      };
      if (editingId) {
        await api.updateProduct(editingId, payload);
        toast.success("Product updated");
      } else {
        await api.createProduct(payload);
        toast.success("Product added to the board");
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
    <div className="space-y-6">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <GrooveDivider label="STATION MASTER TERMINAL" />
          <h1 className="text-2xl sm:text-3xl text-amber-glow tracking-[0.15em] mt-3 flex items-center gap-2">
            <Shield className="size-7" />
            ADMIN DASHBOARD
          </h1>
        </div>
        <FlapButton variant="primary" onClick={openAdd}>
          <Plus className="size-4" /> ADD PRODUCT
        </FlapButton>
      </div>

      {/* stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <AdminStat label="TOTAL PRODUCTS" value={products.length} />
        <AdminStat label="STOCK VALUE" value={Math.round(totalStockValue)} prefix="$" />
        <AdminStat label="LOW STOCK" value={lowStockCount} />
        <AdminStat label="SOLD OUT" value={outStockCount} />
      </div>

      {/* form */}
      {showForm && (
        <SolariPanel deep title={editingId ? "EDIT PRODUCT" : "NEW PRODUCT"}>
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField label="NAME" required>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Product name"
                  required
                  className="solari-input w-full h-10 px-3 text-sm"
                />
              </FormField>
              <FormField label="CATEGORY" required>
                <select
                  value={form.category}
                  onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))}
                  className="solari-input w-full h-10 px-3 text-sm"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c} className="bg-[#1a1a1a]">
                      {c}
                    </option>
                  ))}
                </select>
              </FormField>
              <FormField label="PRICE ($)" required>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.price}
                  onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))}
                  placeholder="0.00"
                  required
                  className="solari-input w-full h-10 px-3 text-sm"
                />
              </FormField>
              <FormField label="STOCK (units)" required>
                <input
                  type="number"
                  min="0"
                  value={form.stock}
                  onChange={(e) => setForm((f) => ({ ...f, stock: e.target.value }))}
                  placeholder="0"
                  required
                  className="solari-input w-full h-10 px-3 text-sm"
                />
              </FormField>
            </div>

            <FormField label="DESCRIPTION" required>
              <textarea
                value={form.description}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="Short description..."
                required
                rows={3}
                className="solari-input w-full px-3 py-2 text-sm resize-none"
              />
            </FormField>

            {/* image */}
            <FormField label="PRODUCT IMAGE" required>
              <div className="flex flex-col sm:flex-row gap-3">
                <div className="w-24 h-24 shrink-0 border border-[#2a2a2a] overflow-hidden bg-[#0e0e0e] flex items-center justify-center">
                  {form.imageUrl ? (
                    <img
                      src={form.imageUrl}
                      alt="preview"
                      className="w-full h-full object-cover"
                      style={{ filter: "brightness(0.85) sepia(0.15)" }}
                    />
                  ) : (
                    <ImageIcon className="size-8 text-amber-dim" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <div className="flex gap-2">
                    <input
                      ref={fileRef}
                      type="file"
                      accept="image/*"
                      onChange={onFile}
                      className="hidden"
                    />
                    <FlapButton
                      type="button"
                      size="sm"
                      onClick={() => fileRef.current?.click()}
                    >
                      <Upload className="size-3.5" /> UPLOAD FILE
                    </FlapButton>
                  </div>
                  <input
                    type="text"
                    value={form.imageUrl.startsWith("data:") ? "" : form.imageUrl}
                    onChange={(e) => setForm((f) => ({ ...f, imageUrl: e.target.value }))}
                    placeholder="...or paste image URL"
                    className="solari-input w-full h-9 px-3 text-xs"
                  />
                  <div className="text-[10px] text-amber-dim">
                    {form.imageUrl.startsWith("data:")
                      ? "✓ Image uploaded (base64)"
                      : "JPG/PNG up to 2.5MB, or paste a URL"}
                  </div>
                </div>
              </div>
            </FormField>

            <div className="flex gap-2 pt-2">
              <FlapButton type="submit" variant="primary" disabled={saving}>
                <Save className="size-4" /> {saving ? "SAVING..." : editingId ? "UPDATE" : "PUBLISH"}
              </FlapButton>
              <FlapButton type="button" onClick={closeForm}>
                <X className="size-4" /> CANCEL
              </FlapButton>
            </div>
          </form>
        </SolariPanel>
      )}

      {/* product list */}
      <SolariPanel deep title={`PRODUCT REGISTRY · ${products.length}`}>
        {loading ? (
          <div className="text-center py-8">
            <LoadingFlaps text="LOADING REGISTRY" housed duration={1500} />
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-8 text-amber-dim text-sm">
            No products yet. Add your first product.
          </div>
        ) : (
          <div className="overflow-x-auto -mx-2">
            <table className="w-full text-sm min-w-[640px]">
              <thead>
                <tr className="text-left text-[10px] text-amber-dim tracking-[0.2em] border-b border-[#333]">
                  <th className="py-2 px-2 font-normal">#</th>
                  <th className="py-2 px-2 font-normal">PRODUCT</th>
                  <th className="py-2 px-2 font-normal">CATEGORY</th>
                  <th className="py-2 px-2 font-normal text-right">PRICE</th>
                  <th className="py-2 px-2 font-normal text-right">STOCK</th>
                  <th className="py-2 px-2 font-normal text-right">ACTIONS</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p, i) => (
                  <tr
                    key={p.id}
                    className="border-b border-[#222] hover:bg-[#1f1f1f]/50 transition-colors"
                  >
                    <td className="py-2 px-2 text-amber-dim text-xs">
                      {String(i + 1).padStart(2, "0")}
                    </td>
                    <td className="py-2 px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 shrink-0 border border-[#2a2a2a] overflow-hidden bg-[#0e0e0e]">
                          <img
                            src={p.imageUrl}
                            alt={p.name}
                            className="w-full h-full object-cover"
                            style={{ filter: "brightness(0.8) sepia(0.2)" }}
                          />
                        </div>
                        <div className="min-w-0">
                          <div className="text-amber-glow truncate max-w-[180px]">{p.name}</div>
                          <div className="text-[10px] text-amber-dim truncate max-w-[180px]">
                            {p.id.slice(-6).toUpperCase()}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-2 px-2 text-amber-dim text-xs">{p.category}</td>
                    <td className="py-2 px-2 text-right text-amber-glow">${p.price.toFixed(2)}</td>
                    <td className="py-2 px-2 text-right">
                      <span
                        className={cn(
                          "text-xs px-1.5 py-0.5 border",
                          p.stock <= 0
                            ? "badge-out-stock"
                            : p.stock <= 5
                            ? "badge-low-stock"
                            : "badge-in-stock"
                        )}
                      >
                        {p.stock}
                      </span>
                    </td>
                    <td className="py-2 px-2">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => openEdit(p)}
                          className="solari-btn h-8 w-8 p-0"
                          aria-label={`Edit ${p.name}`}
                        >
                          <Pencil className="size-3.5" />
                        </button>
                        <button
                          onClick={() => setDeleteId(p.id)}
                          className="solari-btn solari-btn-danger h-8 w-8 p-0"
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
      </SolariPanel>

      {/* delete confirm */}
      {deleteId && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70"
          onClick={() => setDeleteId(null)}
        >
          <SolariPanel deep glow className="max-w-sm w-full" >
            <div onClick={(e) => e.stopPropagation()}>
              <div className="flex items-center gap-3 mb-4">
                <div className="solari-flap inline-flex items-center justify-center w-11 h-11 text-amber-bright">
                  <AlertTriangle className="size-5" />
                </div>
                <div>
                  <div className="text-amber-glow tracking-[0.15em]">CONFIRM REMOVAL</div>
                  <div className="text-xs text-amber-dim">This cannot be undone.</div>
                </div>
              </div>
              <p className="text-sm text-amber-dim mb-4">
                Remove this product from the departure board?
              </p>
              <div className="flex gap-2">
                <FlapButton variant="danger" onClick={confirmDelete} className="flex-1">
                  <Trash2 className="size-4" /> DELETE
                </FlapButton>
                <FlapButton onClick={() => setDeleteId(null)} className="flex-1">
                  CANCEL
                </FlapButton>
              </div>
            </div>
          </SolariPanel>
        </div>
      )}
    </div>
  );
}

function AdminStat({
  label,
  value,
  prefix,
}: {
  label: string;
  value: number;
  prefix?: string;
}) {
  return (
    <SolariPanel className="text-center">
      <div className="text-[10px] text-amber-dim tracking-[0.2em] mb-2">{label}</div>
      <div className="text-xl sm:text-2xl">
        <StatNumber value={value} prefix={prefix} digits={value >= 100 ? 3 : 2} />
      </div>
    </SolariPanel>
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
      <span className="text-[10px] text-amber-dim tracking-[0.25em] flex items-center gap-1 mb-1.5">
        {label} {required && <span className="text-amber-bright">*</span>}
      </span>
      {children}
    </label>
  );
}
