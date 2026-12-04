import { useState } from "react";

import styles from "./BookForm.module.css";

export default function BookForm({ book, onChange }) {
  const [editingCover, setEditingCover] = useState(false);

  function updateBook(field, value) {
    onChange((prev) => ({
      ...prev,
      [field]: value,
    }));
  }

  return (
    <div className={styles.container}>
      <div className={styles["cover-column"]}>
        <div className={styles["cover-editor"]}>
          <img
            className={styles["cover"]}
            src={book.cover_url}
            alt={book.title}
          />

          <button
            type="button"
            className={styles["cover-edit-button"]}
            onClick={() => setEditingCover((prev) => !prev)}
            aria-label="Edit cover URL"
          >
            ✎
          </button>
        </div>
        {editingCover && (
          <input
            type="url"
            className={styles["cover-url-input"]}
            placeholder="Paste cover image URL"
            value={book.cover_url ?? ""}
            onChange={(e) => updateBook("cover_url", e.target.value)}
          />
        )}
      </div>
      <div className={styles["book-info"]}>
        <div className={styles["book-info-row"]}>
          <span>Title: </span>
          <input
            type="text"
            value={book.title}
            onChange={(e) => updateBook("title", e.target.value)}
          />
        </div>

        <div className={styles["book-info-row"]}>
          <span>Authors: </span>
          <input
            type="text"
            value={book.authors.join(", ")}
            onChange={(e) =>
              updateBook(
                "authors",
                e.target.value.split(",").map((author) => author.trim()),
              )
            }
          />
        </div>

        <div className={styles["book-info-row"]}>
          <span>First Published: </span>
          <input
            type="number"
            placeholder="First published"
            value={book.first_publish_year ?? ""}
            onChange={(e) =>
              updateBook(
                "first_publish_year",
                e.target.value === "" ? null : Number(e.target.value),
              )
            }
          />
        </div>
        <div className={styles["book-info-row"]}>
          <span>Number of Pages: </span>
          <input
            type="number"
            min="1"
            placeholder="Pages"
            value={book.num_pages ?? ""}
            onChange={(e) =>
              updateBook(
                "num_pages",
                e.target.value === "" ? null : Number(e.target.value),
              )
            }
          />
        </div>
      </div>
    </div>
  );
}
