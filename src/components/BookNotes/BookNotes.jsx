import { Ellipsis, Pencil, Trash } from "lucide-react";
import { useEffect, useState } from "react";

import { apiFetch } from "../../lib/api";
import ConfirmModal from "../ConfirmModal/ConfirmModal";
import styles from "./BookNotes.module.css";

export default function BookNotes({ bookId }) {
  const [notes, setNotes] = useState([]);
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [openMenuId, setOpenMenuId] = useState(null);

  const [noteIdToDelete, setNoteIdToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const [noteIdToEdit, setNoteIdToEdit] = useState(null);
  const [editContent, setEditContent] = useState("");

  useEffect(() => {
    let cancelled = false;

    async function fetchNotes() {
      setLoading(true);
      setError(null);
      setNotes([]);

      try {
        const data = await apiFetch(`/books/${bookId}/notes`);

        if (!cancelled) {
          setNotes(
            data.sort(
              (a, b) => new Date(b.created_at) - new Date(a.created_at),
            ),
          );
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchNotes();

    return () => {
      cancelled = true;
    };
  }, [bookId]);

  function autoResize(e) {
    const textarea = e.target;
    textarea.style.height = "auto";
    textarea.style.height = `${textarea.scrollHeight}px`;
  }

  async function handleAddNote(e) {
    e.preventDefault();

    if (!content.trim() || saving) return;

    setSaving(true);
    setError(null);

    try {
      await apiFetch(`/books/${bookId}/notes`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ content: content.trim() }),
      });

      const updatedNotes = await apiFetch(`/books/${bookId}/notes`);
      setNotes(
        updatedNotes.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at),
        ),
      );
      setContent("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateNote() {
    if (!editContent.trim() || saving) return;

    setSaving(true);
    setError(null);

    console.log(editContent, noteIdToEdit);

    try {
      const updatedNote = await apiFetch(
        `/books/${bookId}/notes/${noteIdToEdit}`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ content: editContent.trim() }),
        },
      );

      setNotes((prev) =>
        prev.map((note) => (note.id === noteIdToEdit ? updatedNote : note)),
      );
      setNoteIdToEdit(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteNote() {
    if (noteIdToDelete === null) return;

    setDeleting(true);
    setError(null);

    try {
      await apiFetch(`/books/${bookId}/notes/${noteIdToDelete}`, {
        method: "DELETE",
      });

      setNotes((prev) => prev.filter((note) => note.id !== noteIdToDelete));

      setNoteIdToDelete(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <section className={styles["book-notes"]}>
      <div className={styles["notes-heading"]}>
        <h2>Thoughts</h2>
        {!loading && <span>{notes.length} notes</span>}
      </div>

      <form className={styles["note-editor"]} onSubmit={handleAddNote}>
        <textarea
          placeholder="Write a thought about this book..."
          value={content}
          onChange={(e) => {
            setContent(e.target.value);
            autoResize(e);
          }}
          rows={2}
        />

        <div className={styles["note-editor-footer"]}>
          <button type="submit" disabled={!content.trim() || saving}>
            {saving ? "Saving..." : "Add Note"}
          </button>
        </div>
      </form>

      {error && <p className={styles["notes-error"]}>{error}</p>}

      <div className={styles["notes-list"]}>
        {loading ? (
          <p className={styles["notes-empty"]}>Loading notes...</p>
        ) : notes.length > 0 ? (
          notes.map((note) => (
            <article key={note.id} className={styles["book-note"]}>
              <div className={styles["note-header"]}>
                <span className={styles["note-date"]}>
                  {new Date(note.created_at).toLocaleDateString("en-US", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                  })}
                </span>

                <button
                  type="button"
                  className={styles["note-menu-button"]}
                  onClick={() =>
                    setOpenMenuId(openMenuId === note.id ? null : note.id)
                  }
                  aria-label="Note options"
                >
                  <Ellipsis size={18} />
                </button>
                {openMenuId === note.id && (
                  <div className={styles["note-dropdown"]}>
                    <button
                      type="button"
                      onClick={() => {
                        setNoteIdToEdit(note.id);
                        setEditContent(note.content);
                        setOpenMenuId(null);
                      }}
                    >
                      <Pencil size={14} />
                      Edit
                    </button>

                    <button
                      type="button"
                      className={styles["note-dropdown-delete"]}
                      onClick={() => {
                        setNoteIdToDelete(note.id);
                        setOpenMenuId(null);
                      }}
                    >
                      <Trash size={14} />
                      Delete
                    </button>
                  </div>
                )}
              </div>

              {noteIdToEdit === note.id ? (
                <div className={styles["note-editor"]}>
                  <textarea
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    rows={3}
                    autoFocus
                  />

                  <div className={styles["note-editor-footer"]}>
                    <button
                      type="button"
                      className={styles["edit-cancel-button"]}
                      onClick={() => setNoteIdToEdit(null)}
                    >
                      Cancel
                    </button>

                    <button
                      type="button"
                      onClick={handleUpdateNote}
                      disabled={!editContent.trim() || saving}
                    >
                      {saving ? "Saving..." : "Save"}
                    </button>
                  </div>
                </div>
              ) : (
                <p>{note.content}</p>
              )}
            </article>
          ))
        ) : (
          <p className={styles["notes-empty"]}>
            No notes yet. Add your first thought above.
          </p>
        )}
      </div>
      {noteIdToDelete !== null && (
        <ConfirmModal
          title="Delete note?"
          message="This note will be permanently deleted. This cannot be undone."
          onConfirm={handleDeleteNote}
          onCancel={() => setNoteIdToDelete(null)}
          loading={deleting}
        />
      )}
    </section>
  );
}
