import React from "react";
import { formatDateTime } from "../utils/notes.js";

export default function Sidebar({ notes, activeId, onSelect, onDelete }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-title">Список заметок</div>

      {notes.length === 0 ? (
        <div className="sidebar-empty">Ничего не найдено.</div>
      ) : (
        <ul className="note-list">
          {notes.map((n) => (
            <li
              key={n.id}
              className={`note-item ${n.id === activeId ? "active" : ""}`}
            >
              <button
                className="note-item-main"
                onClick={() => onSelect(n.id)}
                title="Открыть"
              >
                <div className="note-title">{n.title || "Без названия"}</div>
                <div className="note-meta">{formatDateTime(n.updatedAt)}</div>
              </button>

              <button
                className="icon-btn danger"
                onClick={() => onDelete(n.id)}
                title="Удалить"
                aria-label="Удалить заметку"
              >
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
                  className="lucide lucide-trash2-icon lucide-trash-2"
                >
                  <path d="M10 11v6" />
                  <path d="M14 11v6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
                  <path d="M3 6h18" />
                  <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            </li>
          ))}
        </ul>
      )}
    </aside>
  );
}
