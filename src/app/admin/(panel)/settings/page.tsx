"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Save, KeyRound } from "lucide-react";
import { toast } from "sonner";

const SETTING_KEYS = [
  "brand",
  "theme",
  "motion",
  "nav",
  "footer",
  "home",
  "pricing",
  "seo",
  "contact",
];

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, unknown>>({});
  const [activeKey, setActiveKey] = useState("theme");
  const [jsonText, setJsonText] = useState("{}");
  const [saving, setSaving] = useState(false);

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [changingPw, setChangingPw] = useState(false);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((r) => r.json())
      .then((json) => {
        if (json.ok) {
          setSettings(json.data);
          setJsonText(JSON.stringify(json.data.theme ?? {}, null, 2));
        }
      });
  }, []);

  const selectKey = (k: string) => {
    setActiveKey(k);
    setJsonText(JSON.stringify(settings[k] ?? {}, null, 2));
  };

  const saveSetting = async () => {
    let parsed: unknown;
    try {
      parsed = JSON.parse(jsonText);
    } catch {
      toast.error("Invalid JSON syntax");
      return;
    }

    setSaving(true);
    try {
      const res = await fetch(`/api/admin/settings/${activeKey}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ value: parsed }),
      });
      const json = await res.json();
      if (json.ok) {
        setSettings((prev) => ({ ...prev, [activeKey]: parsed }));
        toast.success(`Saved '${activeKey}' setting`);
      } else {
        toast.error(json.error?.message || "Save failed");
      }
    } finally {
      setSaving(false);
    }
  };

  const changePassword = async (e: FormEvent) => {
    e.preventDefault();
    setChangingPw(true);
    try {
      const res = await fetch("/api/admin/auth/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = await res.json();
      if (json.ok) {
        toast.success("Admin password rotated; all prior sessions invalidated.");
        setCurrentPassword("");
        setNewPassword("");
      } else {
        toast.error(json.error?.message || "Password update failed");
      }
    } finally {
      setChangingPw(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl font-bold text-white">Platform Settings &amp; Security</h1>
        <p className="text-xs text-white/60">
          Live theme overrides, motion engine toggles, home sections, pricing multipliers, and password rotation.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="flex flex-wrap gap-2 lg:col-span-3 lg:flex-col">
          {SETTING_KEYS.map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => selectKey(k)}
              className={`rounded-xl px-4 py-2.5 text-left text-xs font-semibold uppercase tracking-wider transition ${
                activeKey === k
                  ? "bg-[#006BFF] text-white"
                  : "border border-white/10 bg-[#0B1A42]/80 text-white/70 hover:text-white"
              }`}
            >
              {k}
            </button>
          ))}
        </div>

        <div className="rounded-2xl border border-white/10 bg-[#0B1A42]/85 p-6 space-y-4 lg:col-span-9">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold uppercase text-[#00D4FF]">{activeKey}</h2>
            <button
              type="button"
              disabled={saving}
              onClick={() => void saveSetting()}
              className="btn-luxury px-5 py-2 text-xs"
            >
              <Save className="h-3.5 w-3.5" />
              <span>{saving ? "Saving..." : "Save Setting"}</span>
            </button>
          </div>
          <textarea
            rows={16}
            value={jsonText}
            onChange={(e) => setJsonText(e.target.value)}
            className="w-full rounded-xl border border-white/15 bg-[#050D26] p-4 font-mono text-xs text-[#00D4FF] focus:border-[#00D4FF] focus:outline-none"
          />
        </div>
      </div>

      {/* Password Rotation */}
      <form
        onSubmit={changePassword}
        className="max-w-xl rounded-2xl border border-white/10 bg-[#0B1A42]/85 p-6 space-y-4"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#FFA800]">
          <KeyRound className="h-4 w-4" />
          <span>Rotate Administrator Password (14+ characters)</span>
        </div>
        <input
          type="password"
          required
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          placeholder="Current Password"
          className="w-full rounded-xl border border-white/15 bg-[#050D26] px-4 py-2.5 text-sm text-white"
        />
        <input
          type="password"
          required
          minLength={14}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          placeholder="New Password (minimum 14 characters)"
          className="w-full rounded-xl border border-white/15 bg-[#050D26] px-4 py-2.5 text-sm text-white"
        />
        <button type="submit" disabled={changingPw} className="btn-electric px-5 py-2.5 text-xs">
          {changingPw ? "Updating..." : "Update Admin Password"}
        </button>
      </form>
    </div>
  );
}
