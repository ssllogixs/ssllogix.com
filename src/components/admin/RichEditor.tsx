"use client";

import { useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

interface RichEditorProps {
  value: string;
  onChange: (val: string) => void;
  placeholder?: string;
}

export function RichEditor({ value, onChange, placeholder }: RichEditorProps) {
  const [mode, setMode] = useState<"markdown" | "visual">("markdown");

  const editor = useEditor({
    extensions: [StarterKit],
    content: value,
    immediatelyRender: false,
    onUpdate: ({ editor: ed }) => {
      onChange(ed.getText({ blockSeparator: "\n\n" }));
    },
  });

  return (
    <div className="overflow-hidden rounded-xl border border-white/15 bg-[#050D26]">
      <div className="flex items-center justify-between border-b border-white/10 bg-[#0B1A42]/80 px-3 py-1.5 text-xs">
        <div className="flex gap-1.5">
          <button
            type="button"
            onClick={() => setMode("markdown")}
            className={`rounded-md px-2.5 py-1 font-medium ${
              mode === "markdown" ? "bg-[#006BFF] text-white" : "text-white/60 hover:text-white"
            }`}
          >
            Markdown
          </button>
          <button
            type="button"
            onClick={() => {
              editor?.commands.setContent(value);
              setMode("visual");
            }}
            className={`rounded-md px-2.5 py-1 font-medium ${
              mode === "visual" ? "bg-[#006BFF] text-white" : "text-white/60 hover:text-white"
            }`}
          >
            Tiptap Editor
          </button>
        </div>
        {mode === "visual" && editor && (
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              className="rounded px-2 py-0.5 text-white/80 hover:bg-white/10 font-bold"
            >
              B
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className="rounded px-2 py-0.5 text-white/80 hover:bg-white/10 italic"
            >
              I
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className="rounded px-2 py-0.5 text-white/80 hover:bg-white/10"
            >
              • List
            </button>
          </div>
        )}
      </div>

      {mode === "markdown" ? (
        <textarea
          rows={8}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder || "Write markdown content..."}
          className="w-full bg-transparent p-3.5 font-mono text-xs text-white focus:outline-none"
        />
      ) : (
        <EditorContent
          editor={editor}
          className="min-h-[180px] p-3.5 text-sm text-white/90 [&_.ProseMirror]:min-h-[150px] [&_.ProseMirror]:focus:outline-none"
        />
      )}
    </div>
  );
}
