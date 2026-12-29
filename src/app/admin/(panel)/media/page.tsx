"use client";

import { useCallback, useEffect, useState, type ChangeEvent } from "react";
import { Upload, Trash2, Copy } from "lucide-react";
import { toast } from "sonner";

interface MediaRow {
  id: string;
  key: string;
  url: string;
  mime: string;
  size: number;
  alt: string | null;
  createdAt: string;
}

export default function AdminMediaPage() {
  const [items, setItems] = useState<MediaRow[]>([]);
  const [alt, setAlt] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    const res = await fetch("/api/admin/media");
    const json = await res.json();
    if (json.ok) setItems(json.data.items);
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const presign = await fetch("/api/admin/media/presign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fileName: file.name, mime: file.type, size: file.size }),
      }).then((r) => r.json());

      if (!presign.ok) {
        toast.error(presign.error?.message || "Configure R2 keys in .env to enable uploads");
        return;
      }

      const put = await fetch(presign.data.uploadUrl, {
        method: "PUT",
        headers: { "Content-Type": file.type },
        body: file,
      });
      if (!put.ok) {
        toast.error("R2 upload failed");
        return;
      }

      const confirm = await fetch("/api/admin/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          key: presign.data.key,
          url: presign.data.publicUrl,
          mime: file.type,
          size: file.size,
          alt: alt || file.name,
        }),
      }).then((r) => r.json());

      if (confirm.ok) {
        toast.success("Media uploaded");
        setAlt("");
        await load();
      }
    } finally {
      setUploading(false);
    }
  };

  const remove = async (id: string) => {
    if (!window.confirm("Delete this media file?")) return;
    const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
    if ((await res.json()).ok) {
      toast.success("Deleted");
      await load();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Media Library</h1>
        <p className="text-xs text-white/60">Private Cloudflare R2 bucket · PDF, PNG, JPG, WebP up to 10 MB.</p>
      </div>

      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-5">
        <input
          type="text"
          value={alt}
          onChange={(e) => setAlt(e.target.value)}
          placeholder="Optional alt text..."
          className="flex-1 min-w-[200px] rounded-xl border border-white/15 bg-[#050D26] px-4 py-2.5 text-xs text-white"
        />
        <label className="btn-luxury cursor-pointer px-5 py-2.5 text-xs">
          <Upload className="h-4 w-4" />
          <span>{uploading ? "Uploading..." : "Upload File"}</span>
          <input
            type="file"
            accept=".pdf,image/png,image/jpeg,image/webp"
            onChange={handleUpload}
            className="hidden"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((m) => (
          <div key={m.id} className="rounded-2xl border border-white/10 bg-[#0B1A42]/80 p-4 space-y-2">
            <p className="truncate font-mono text-xs text-[#00D4FF]">{m.key}</p>
            <p className="text-xs text-white/65">{m.alt || "No alt text"} · {(m.size / 1024).toFixed(1)} KB</p>
            <div className="flex items-center justify-between pt-2">
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard.writeText(m.url);
                  toast.success("URL copied");
                }}
                className="btn-ghost px-3 py-1.5 text-xs"
              >
                <Copy className="h-3.5 w-3.5" />
                <span>Copy URL</span>
              </button>
              <button
                type="button"
                onClick={() => void remove(m.id)}
                className="rounded-lg bg-red-500/15 p-1.5 text-red-300 hover:bg-red-500/30"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
