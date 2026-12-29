"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { Plus, Pencil, Trash2, ArrowUp, ArrowDown, ExternalLink, X, Search } from "lucide-react";
import { toast } from "sonner";
import { RichEditor } from "./RichEditor";

interface FieldDef {
  name: string;
  label: string;
  type: "text" | "number" | "textarea" | "richtext" | "select" | "array" | "boolean";
  required?: boolean;
  options?: string[];
}

interface ResourceUiMeta {
  title: string;
  previewPrefix?: string;
  orderable?: boolean;
  hasStatus?: boolean;
  fields: FieldDef[];
  primaryField: string;
  secondaryField?: string;
}

const RESOURCE_META: Record<string, ResourceUiMeta> = {
  services: {
    title: "Services (20)",
    previewPrefix: "/services/",
    orderable: true,
    hasStatus: true,
    primaryField: "name",
    secondaryField: "slug",
    fields: [
      { name: "name", label: "Service Name", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true },
      {
        name: "category",
        label: "Category",
        type: "select",
        options: ["SOFTWARE_ERP", "DATA_AI", "DIGITAL_GROWTH", "CREATIVE_CONTENT", "SECURITY_QA_SUPPORT", "ACADEMIC"],
      },
      { name: "shortPitch", label: "Short Pitch", type: "textarea", required: true },
      { name: "description", label: "Full Description (Markdown)", type: "richtext", required: true },
      { name: "deliverables", label: "Deliverables (comma separated)", type: "array" },
      { name: "techStack", label: "Tech Stack (comma separated)", type: "array" },
      { name: "basePriceUsd", label: "Base Price (USD)", type: "number" },
      { name: "icon", label: "Icon Name", type: "text" },
      { name: "isFeatured", label: "Featured on Home", type: "boolean" },
      { name: "status", label: "Status", type: "select", options: ["PUBLISHED", "DRAFT", "ARCHIVED"] },
    ],
  },
  "case-studies": {
    title: "Case Studies",
    previewPrefix: "/portfolio/",
    hasStatus: true,
    primaryField: "title",
    secondaryField: "clientName",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true },
      { name: "clientName", label: "Client Name", type: "text", required: true },
      { name: "headlineMetric", label: "Headline Metric", type: "text", required: true },
      { name: "summary", label: "Summary", type: "textarea", required: true },
      { name: "challenge", label: "Challenge (Markdown)", type: "richtext", required: true },
      { name: "solution", label: "Solution (Markdown)", type: "richtext", required: true },
      { name: "serviceSlugs", label: "Service Slugs (comma separated)", type: "array" },
      { name: "isFeatured", label: "Featured", type: "boolean" },
      { name: "status", label: "Status", type: "select", options: ["DRAFT", "PUBLISHED", "ARCHIVED"] },
    ],
  },
  posts: {
    title: "Blog Posts",
    previewPrefix: "/blog/",
    hasStatus: true,
    primaryField: "title",
    secondaryField: "category",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true },
      { name: "category", label: "Category", type: "text", required: true },
      { name: "authorName", label: "Author Name", type: "text", required: true },
      { name: "excerpt", label: "Excerpt", type: "textarea", required: true },
      { name: "content", label: "Content (Markdown / Tiptap)", type: "richtext", required: true },
      { name: "tags", label: "Tags (comma separated)", type: "array" },
      { name: "status", label: "Status", type: "select", options: ["DRAFT", "PUBLISHED", "ARCHIVED"] },
    ],
  },
  testimonials: {
    title: "Testimonials",
    hasStatus: true,
    primaryField: "clientName",
    secondaryField: "company",
    fields: [
      { name: "clientName", label: "Client Name", type: "text", required: true },
      { name: "role", label: "Role", type: "text", required: true },
      { name: "company", label: "Company", type: "text", required: true },
      { name: "rating", label: "Rating (1-5)", type: "number" },
      { name: "quote", label: "Quote", type: "textarea", required: true },
      { name: "status", label: "Status", type: "select", options: ["DRAFT", "PUBLISHED", "ARCHIVED"] },
    ],
  },
  faqs: {
    title: "FAQs",
    orderable: true,
    hasStatus: true,
    primaryField: "question",
    secondaryField: "category",
    fields: [
      { name: "question", label: "Question", type: "text", required: true },
      { name: "answer", label: "Answer", type: "textarea", required: true },
      { name: "category", label: "Category", type: "text" },
      { name: "status", label: "Status", type: "select", options: ["PUBLISHED", "DRAFT", "ARCHIVED"] },
    ],
  },
  team: {
    title: "Team Members",
    orderable: true,
    hasStatus: true,
    primaryField: "name",
    secondaryField: "role",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "role", label: "Role", type: "text", required: true },
      { name: "bio", label: "Bio", type: "textarea" },
      { name: "linkedinUrl", label: "LinkedIn URL", type: "text" },
      { name: "status", label: "Status", type: "select", options: ["DRAFT", "PUBLISHED", "ARCHIVED"] },
    ],
  },
  clients: {
    title: "Client Logos",
    orderable: true,
    hasStatus: true,
    primaryField: "name",
    secondaryField: "website",
    fields: [
      { name: "name", label: "Client Name", type: "text", required: true },
      { name: "logoUrl", label: "Logo URL", type: "text", required: true },
      { name: "website", label: "Website URL", type: "text" },
      { name: "status", label: "Status", type: "select", options: ["DRAFT", "PUBLISHED", "ARCHIVED"] },
    ],
  },
  careers: {
    title: "Careers",
    previewPrefix: "/careers/",
    hasStatus: true,
    primaryField: "title",
    secondaryField: "location",
    fields: [
      { name: "title", label: "Job Title", type: "text", required: true },
      { name: "slug", label: "Slug", type: "text", required: true },
      { name: "location", label: "Location", type: "text", required: true },
      { name: "type", label: "Type (Full-Time / Contract)", type: "text", required: true },
      { name: "description", label: "Description (Markdown)", type: "richtext", required: true },
      { name: "status", label: "Status", type: "select", options: ["DRAFT", "PUBLISHED", "ARCHIVED"] },
    ],
  },
  "hero-slides": {
    title: "Hero Slides (3D Scenes)",
    orderable: true,
    hasStatus: true,
    primaryField: "headline",
    secondaryField: "scene",
    fields: [
      { name: "eyebrow", label: "Eyebrow", type: "text", required: true },
      { name: "headline", label: "Headline", type: "text", required: true },
      { name: "subline", label: "Subline", type: "textarea", required: true },
      { name: "ctaLabel", label: "CTA Label", type: "text", required: true },
      { name: "ctaHref", label: "CTA Href", type: "text", required: true },
      { name: "scene", label: "3D Scene", type: "select", options: ["rocket", "neural", "growth", "shield", "prism"] },
      { name: "status", label: "Status", type: "select", options: ["PUBLISHED", "DRAFT", "ARCHIVED"] },
    ],
  },
  pages: {
    title: "Core Pages",
    previewPrefix: "/",
    hasStatus: true,
    primaryField: "title",
    secondaryField: "slug",
    fields: [
      { name: "title", label: "Page Title", type: "text", required: true },
      { name: "slug", label: "Slug (about, privacy, terms, cookies)", type: "text", required: true },
      { name: "content", label: "Markdown Content", type: "richtext", required: true },
      { name: "status", label: "Status", type: "select", options: ["PUBLISHED", "DRAFT", "ARCHIVED"] },
    ],
  },
};

export function ContentCrudClient({ resource }: { resource: string }) {
  const meta = RESOURCE_META[resource];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [items, setItems] = useState<any[]>([]);
  const [q, setQ] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [editing, setEditing] = useState<any | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [formState, setFormState] = useState<Record<string, unknown>>({});

  const load = useCallback(async () => {
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (statusFilter) params.set("status", statusFilter);
    const res = await fetch(`/api/admin/${resource}?${params.toString()}`);
    const json = await res.json();
    if (json.ok) setItems(json.data.items);
  }, [resource, q, statusFilter]);

  useEffect(() => {
    if (meta) void load();
  }, [meta, load]);

  if (!meta) {
    return <p className="text-sm text-red-300">Unknown CMS resource: {resource}</p>;
  }

  const openCreate = () => {
    const init: Record<string, unknown> = {};
    for (const f of meta.fields) {
      if (f.type === "select" && f.options?.length) init[f.name] = f.options[0];
      else if (f.type === "number") init[f.name] = f.name === "rating" ? 5 : 0;
      else if (f.type === "boolean") init[f.name] = false;
      else init[f.name] = "";
    }
    setEditing(null);
    setFormState(init);
    setModalOpen(true);
  };

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const openEdit = (item: any) => {
    const init: Record<string, unknown> = {};
    for (const f of meta.fields) {
      const val = item[f.name];
      if (f.type === "array") {
        init[f.name] = Array.isArray(val) ? val.join(", ") : "";
      } else {
        init[f.name] = val ?? "";
      }
    }
    setEditing(item);
    setFormState(init);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    const payload: Record<string, unknown> = {};
    for (const f of meta.fields) {
      const raw = formState[f.name];
      if (f.type === "array") {
        payload[f.name] = String(raw || "")
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean);
      } else if (f.type === "number") {
        payload[f.name] = Number(raw || 0);
      } else if (f.type === "boolean") {
        payload[f.name] = Boolean(raw);
      } else {
        payload[f.name] = raw;
      }
    }

    const url = editing ? `/api/admin/${resource}/${editing.id}` : `/api/admin/${resource}`;
    const res = await fetch(url, {
      method: editing ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const json = await res.json();
    if (!json.ok) {
      toast.error(json.error?.message || "Save failed");
    } else {
      toast.success(editing ? "Updated!" : "Created!");
      setModalOpen(false);
      await load();
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Delete this item permanently?")) return;
    const res = await fetch(`/api/admin/${resource}/${id}`, { method: "DELETE" });
    if ((await res.json()).ok) {
      toast.success("Deleted");
      await load();
    }
  };

  const moveOrder = async (index: number, delta: -1 | 1) => {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const copy = [...items];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    setItems(copy);
    const reorder = copy.map((it, idx) => ({ id: it.id, sortOrder: idx + 1 }));
    await fetch(`/api/admin/${resource}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reorder }),
    });
    toast.success("Order saved");
  };

  const bulkStatus = async (status: string) => {
    if (!selectedIds.length) return;
    const res = await fetch(`/api/admin/${resource}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: selectedIds, status }),
    });
    const json = await res.json();
    if (json.ok) {
      toast.success(`Updated ${json.data.updated} items`);
      setSelectedIds([]);
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-white">{meta.title}</h1>
          <p className="text-xs text-white/60">Create, edit, publish, reorder, and preview live content.</p>
        </div>
        <button type="button" onClick={openCreate} className="btn-luxury px-5 py-2.5 text-xs">
          <Plus className="h-4 w-4" />
          <span>New Entry</span>
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-4">
        <div className="relative flex-1 min-w-[200px]">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-white/40" />
          <input
            type="text"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search entries..."
            className="w-full rounded-xl border border-white/15 bg-[#050D26] py-2 pl-9 pr-3 text-xs text-white"
          />
        </div>
        {meta.hasStatus && (
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-xl border border-white/15 bg-[#050D26] px-3 py-2 text-xs text-white"
          >
            <option value="">All Statuses</option>
            <option value="PUBLISHED">PUBLISHED</option>
            <option value="DRAFT">DRAFT</option>
            <option value="ARCHIVED">ARCHIVED</option>
          </select>
        )}
        {selectedIds.length > 0 && meta.hasStatus && (
          <div className="flex gap-2">
            <button type="button" onClick={() => void bulkStatus("PUBLISHED")} className="btn-electric px-3 py-1.5 text-xs">
              Publish ({selectedIds.length})
            </button>
            <button type="button" onClick={() => void bulkStatus("DRAFT")} className="btn-ghost px-3 py-1.5 text-xs">
              Set Draft
            </button>
          </div>
        )}
      </div>

      <div className="space-y-2.5">
        {items.map((item, idx) => (
          <div
            key={item.id}
            className="flex flex-col justify-between gap-3 rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-4 sm:flex-row sm:items-center"
          >
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                checked={selectedIds.includes(item.id)}
                onChange={(e) =>
                  setSelectedIds((prev) =>
                    e.target.checked ? [...prev, item.id] : prev.filter((x) => x !== item.id)
                  )
                }
                className="mt-1"
              />
              <div>
                <p className="font-semibold text-sm text-white">{item[meta.primaryField]}</p>
                <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-white/55">
                  {meta.secondaryField && item[meta.secondaryField] && (
                    <span>{item[meta.secondaryField]}</span>
                  )}
                  {item.status && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.status === "PUBLISHED"
                          ? "bg-emerald-500/20 text-emerald-300"
                          : "bg-amber-500/20 text-amber-200"
                      }`}
                    >
                      {item.status}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {meta.orderable && (
                <>
                  <button
                    type="button"
                    onClick={() => void moveOrder(idx, -1)}
                    disabled={idx === 0}
                    className="rounded-lg bg-white/5 p-1.5 text-white/70 hover:bg-white/15 disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void moveOrder(idx, 1)}
                    disabled={idx === items.length - 1}
                    className="rounded-lg bg-white/5 p-1.5 text-white/70 hover:bg-white/15 disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                </>
              )}
              {meta.previewPrefix && item.slug && item.status === "PUBLISHED" && (
                <Link
                  href={`${meta.previewPrefix}${item.slug}`}
                  target="_blank"
                  className="rounded-lg bg-white/5 p-1.5 text-[#00D4FF] hover:bg-white/15"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                </Link>
              )}
              <button
                type="button"
                onClick={() => openEdit(item)}
                className="rounded-lg bg-white/10 p-1.5 text-white hover:bg-[#006BFF]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => void handleDelete(item.id)}
                className="rounded-lg bg-red-500/15 p-1.5 text-red-300 hover:bg-red-500/30"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
          <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-white/15 bg-[#0B1A42] p-6">
            <div className="mb-5 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold text-white">
                {editing ? `Edit ${meta.title}` : `Create ${meta.title}`}
              </h2>
              <button type="button" onClick={() => setModalOpen(false)} className="rounded-full bg-white/10 p-2 text-white">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              {meta.fields.map((f) => (
                <div key={f.name} className="space-y-1.5">
                  <label className="block text-xs font-semibold text-white/80">{f.label}</label>
                  {f.type === "richtext" ? (
                    <RichEditor
                      value={String(formState[f.name] || "")}
                      onChange={(val) => setFormState((prev) => ({ ...prev, [f.name]: val }))}
                    />
                  ) : f.type === "textarea" ? (
                    <textarea
                      rows={3}
                      required={f.required}
                      value={String(formState[f.name] || "")}
                      onChange={(e) => setFormState((prev) => ({ ...prev, [f.name]: e.target.value }))}
                      className="w-full rounded-xl border border-white/15 bg-[#050D26] p-3 text-xs text-white"
                    />
                  ) : f.type === "select" ? (
                    <select
                      value={String(formState[f.name] || "")}
                      onChange={(e) => setFormState((prev) => ({ ...prev, [f.name]: e.target.value }))}
                      className="w-full rounded-xl border border-white/15 bg-[#050D26] px-3 py-2.5 text-xs text-white"
                    >
                      {f.options?.map((opt) => (
                        <option key={opt} value={opt}>{opt}</option>
                      ))}
                    </select>
                  ) : f.type === "boolean" ? (
                    <label className="inline-flex items-center gap-2 text-xs text-white">
                      <input
                        type="checkbox"
                        checked={Boolean(formState[f.name])}
                        onChange={(e) => setFormState((prev) => ({ ...prev, [f.name]: e.target.checked }))}
                      />
                      <span>Enabled</span>
                    </label>
                  ) : (
                    <input
                      type={f.type === "number" ? "number" : "text"}
                      required={f.required}
                      value={String(formState[f.name] ?? "")}
                      onChange={(e) => setFormState((prev) => ({ ...prev, [f.name]: e.target.value }))}
                      className="w-full rounded-xl border border-white/15 bg-[#050D26] px-3.5 py-2.5 text-xs text-white"
                    />
                  )}
                </div>
              ))}

              <div className="flex justify-end gap-2 pt-3">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-ghost px-5 py-2.5 text-xs">
                  Cancel
                </button>
                <button type="submit" className="btn-luxury px-6 py-2.5 text-xs">
                  {editing ? "Save Changes" : "Create Entry"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
