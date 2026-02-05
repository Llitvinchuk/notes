export function createNote() {
  return {
    id: crypto.randomUUID(),
    title: "Новая заметка",
    content: "<p></p>",
    updatedAt: Date.now(),
    createdAt: Date.now(),
  };
}

export function getInitialNotes() {
  return [
    {
      id: crypto.randomUUID(),
      title: "Первая заметка",
      content:
        "<p>Привет! Это твоя <strong>первая</strong> заметка 🙂</p><p>Попробуй <em>курсив</em>, списки и вставку картинки.</p>",
      updatedAt: Date.now(),
      createdAt: Date.now(),
    },
  ];
}
export function stripHtml(html) {
  return String(html || "")
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function deriveTitle(text) {
  const t = (text ?? "").toString().trim();
  if (!t) return "Без названия";

  const firstLine = t.split("\n")[0].trim();
  const compact = firstLine.replace(/\s+/g, " ");
  return compact.length > 40 ? compact.slice(0, 40) + "…" : compact;
}

export function formatDateTime(ts) {
  try {
    const d = new Date(ts);
    return new Intl.DateTimeFormat("ru-RU", {
      day: "2-digit",
      month: "2-digit",
      year: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    }).format(d);
  } catch {
    return "";
  }
}
