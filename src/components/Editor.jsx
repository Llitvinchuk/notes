import React, { useEffect, useMemo, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import TiptapImage from "@tiptap/extension-image";
import { FontFamily, FontSize, TextStyleExt } from "../tiptap/extensions.js";

const FONT_OPTIONS = [
  {
    label: "System",
    value: "system-ui, -apple-system, Segoe UI, Roboto, Arial",
  },
  { label: "Druk Wide Cyr", value: '"Druk Wide Cyr", system-ui, sans-serif' },
  { label: "Georgia", value: "Georgia, serif" },
  {
    label: "Monospace",
    value: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace",
  },
];

const SIZE_OPTIONS = [
  "12px",
  "14px",
  "16px",
  "18px",
  "20px",
  "24px",
  "28px",
  "32px",
];

export default function Editor({ note, onChange }) {
  const fileInputRef = useRef(null);
  const [fontFamily, setFontFamily] = useState(FONT_OPTIONS[0].value);
  const [fontSize, setFontSize] = useState("16px");

  const editor = useEditor({
    extensions: [
      StarterKit,
      TiptapImage.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            width: { default: 360 },
            height: { default: null },
          };
        },
      }).configure({ inline: false, allowBase64: true }),
      TextStyleExt,
      FontFamily,
      FontSize,
    ],
    content: note.content || "<p></p>",
    onUpdate: ({ editor }) => {
      onChange({
        ...note,
        content: editor.getHTML(),
        updatedAt: Date.now(),
      });
    },
    editorProps: {
      attributes: {
        class: "rt-editor",
      },
    },
  });

  useEffect(() => {
    if (!editor) return;
    editor.commands.setContent(note.content || "<p></p>", false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note.id, editor]);

  const stats = useMemo(() => {
    const text = editor?.getText() ?? "";
    const chars = text.length;
    const words = text.trim() ? text.trim().split(/\s+/).length : 0;
    return { chars, words };
  }, [editor, note.content]);

  const MAX_IMG = 400;
  const FIXED_W = 360;

  function loadImage(file) {
    return new Promise((resolve, reject) => {
      const img = new window.Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = URL.createObjectURL(file);
    });
  }

  function applyFontFamily(value) {
    setFontFamily(value);
    editor?.chain().focus().setMark("textStyle", { fontFamily: value }).run();
  }

  function applyFontSize(value) {
    setFontSize(value);
    editor?.chain().focus().setMark("textStyle", { fontSize: value }).run();
  }

  function addImageByUrl() {
    const url = window.prompt("Вставить картинку по URL:");
    if (!url) return;

    editor?.chain().focus().setImage({ src: url, width: 360 }).run();
  }

  function resizeToDataUrl(
    img,
    maxSide = MAX_IMG,
    mime = "image/jpeg",
    quality = 0.85,
  ) {
    const { width, height } = img;

    const scale = Math.min(1, maxSide / Math.max(width, height));
    const targetW = Math.round(width * scale);
    const targetH = Math.round(height * scale);

    const canvas = document.createElement("canvas");
    canvas.width = targetW;
    canvas.height = targetH;

    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0, targetW, targetH);

    return canvas.toDataURL(mime, quality);
  }

  async function addImageFromFile(file) {
    try {
      const img = await loadImage(file);

      const dataUrl = resizeToDataUrl(img, MAX_IMG);

      editor?.chain().focus().setImage({ src: dataUrl, width: FIXED_W }).run();
    } catch (e) {
      console.error(e);
      alert("Не удалось загрузить изображение");
    }
  }

  if (!editor) {
    return (
      <div className="editor">
        <div className="hint">Загрузка редактора…</div>
      </div>
    );
  }

  return (
    <div className="editor">
      <div className="editor-header">
        <input
          className="title-input"
          value={note.title}
          onChange={(e) =>
            onChange({ ...note, title: e.target.value, updatedAt: Date.now() })
          }
          placeholder="Заголовок заметки"
        />
        <div className="editor-stats">
          {stats.words} слов • {stats.chars} символов
        </div>
      </div>

      <div className="toolbar">
        <button
          className={`tb ${editor.isActive("bold") ? "active" : ""}`}
          onClick={() => editor.chain().focus().toggleBold().run()}
          type="button"
          title="Жирный"
        >
          B
        </button>

        <button
          className={`tb ${editor.isActive("italic") ? "active" : ""}`}
          onClick={() => editor.chain().focus().toggleItalic().run()}
          type="button"
          title="Курсив"
        >
          I
        </button>

        <button
          className={`tb ${editor.isActive("strike") ? "active" : ""}`}
          onClick={() => editor.chain().focus().toggleStrike().run()}
          type="button"
          title="Зачёркнутый"
        >
          S
        </button>

        <span className="sep" />

        <button
          className={`tb ${editor.isActive("bulletList") ? "active" : ""}`}
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          type="button"
          title="Маркированный список"
        >
          •
        </button>

        <button
          className={`tb ${editor.isActive("orderedList") ? "active" : ""}`}
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          type="button"
          title="Нумерованный список"
        >
          1.
        </button>

        <span className="sep" />

        <label className="select-wrap" title="Шрифт">
          <span className="select-label">Шрифт</span>
          <select
            className="select"
            value={fontFamily}
            onChange={(e) => applyFontFamily(e.target.value)}
          >
            {FONT_OPTIONS.map((f) => (
              <option key={f.label} value={f.value}>
                {f.label}
              </option>
            ))}
          </select>
        </label>

        <label className="select-wrap" title="Размер текста">
          <span className="select-label">Размер</span>
          <select
            className="select"
            value={fontSize}
            onChange={(e) => applyFontSize(e.target.value)}
          >
            {SIZE_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </label>

        <span className="sep" />

        <button
          className="tb"
          type="button"
          onClick={addImageByUrl}
          title="Вставить картинку по URL"
        >
          🖼️ URL
        </button>

        <button
          className="tb"
          type="button"
          onClick={() => fileInputRef.current?.click()}
          title="Загрузить картинку"
        >
          📎 Файл
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          style={{ display: "none" }}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) addImageFromFile(file);
            e.target.value = "";
          }}
        />
      </div>

      <div className="rt-shell">
        <EditorContent editor={editor} />
      </div>

      <div className="hint">
        Поддерживается форматирование, шрифт/размер и картинки (URL или файл).
      </div>
    </div>
  );
}
