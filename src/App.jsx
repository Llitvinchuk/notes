import React, { useEffect, useMemo, useState } from "react";
import { useLocalStorage } from "./hooks/useLocalStorage.js";
import { createNote, getInitialNotes } from "./utils/notes.js";
import Sidebar from "./components/Sidebar.jsx";
import Editor from "./components/Editor.jsx";
import { stripHtml } from "./utils/notes.js";

const STORAGE_KEY = "notes-app:v1";

export default function App() {
  const [notes, setNotes] = useLocalStorage(STORAGE_KEY, getInitialNotes);
  const [activeId, setActiveId] = useState(() => notes?.[0]?.id ?? null);
  const [query, setQuery] = useState("");

  useEffect(() => {
    if (!notes || notes.length === 0) {
      const seeded = getInitialNotes();
      setNotes(seeded);
      setActiveId(seeded[0].id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!activeId && notes.length > 0) setActiveId(notes[0].id);
    if (activeId && !notes.some((n) => n.id === activeId)) {
      setActiveId(notes[0]?.id ?? null);
    }
  }, [notes, activeId]);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === activeId) ?? null,
    [notes, activeId],
  );

  const filteredNotes = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = [...notes].sort((a, b) => b.updatedAt - a.updatedAt);

    if (!q) return list;

    return list.filter((n) => {
      const title = n.title.toLowerCase();
      // const content = n.content.toLowerCase();
      const content = stripHtml(n.content).toLowerCase();
      return title.includes(q) || content.includes(q);
    });
  }, [notes, query]);

  function addNote() {
    const note = createNote();
    setNotes([note, ...notes]);
    setActiveId(note.id);
  }

  function deleteNote(id) {
    const target = notes.find((n) => n.id === id);
    if (!target) return;

    const ok = window.confirm(`Удалить заметку "${target.title}"?`);
    if (!ok) return;

    const next = notes.filter((n) => n.id !== id);
    setNotes(next);
    setActiveId(next[0]?.id ?? null);
  }

  function updateNote(updatedNote) {
    setNotes((prev) =>
      prev.map((n) => (n.id === updatedNote.id ? updatedNote : n)),
    );
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="logo" aria-hidden="true">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-scroll-text-icon lucide-scroll-text"
            >
              <path d="M15 12h-5" />
              <path d="M15 8h-5" />
              <path d="M19 17V5a2 2 0 0 0-2-2H4" />
              <path d="M8 21h12a2 2 0 0 0 2-2v-1a1 1 0 0 0-1-1H11a1 1 0 0 0-1 1v1a2 2 0 1 1-4 0V5a2 2 0 1 0-4 0v2a1 1 0 0 0 1 1h3" />
            </svg>
          </span>
          <div>
            <div className="brand-title">Заметки</div>
            <div className="brand-subtitle">Удобно и просто</div>
          </div>
        </div>

        <div className="topbar-actions">
          <input
            className="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Поиск по заметкам…"
            aria-label="Поиск по заметкам"
          />
          <button className="btn btn-primary" onClick={addNote}>
            + Новая
          </button>
        </div>
      </header>

      <main className="layout">
        <Sidebar
          notes={filteredNotes}
          activeId={activeId}
          onSelect={setActiveId}
          onDelete={deleteNote}
        />

        <section className="content">
          {activeNote ? (
            <Editor note={activeNote} onChange={updateNote} />
          ) : (
            <div className="empty">
              <div className="empty-title">Нет заметок</div>
              <div className="empty-text">
                Создай первую заметку кнопкой <b>“Новая”</b>.
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
