import confetti from "canvas-confetti";
import { ChevronDown } from "lucide-react";
import { useState } from "react";

import { apiFetch } from "../../lib/api";
import Stars from "../Stars/Stars";
import styles from "./ReadingProgress.module.css";

export default function ReadingProgress({ book, onBookUpdated, onError }) {
  const [pagesInput, setPagesInput] = useState(String(book.pages_read ?? 0));

  const readingStatus = ["reading", "finished"].includes(book.status)
    ? book.status
    : "unread";

  function confettiAnimation() {
    confetti({
      particleCount: 500,
      spread: 120,
      origin: { y: 0.8 },
      startVelocity: 55,
      colors: ["#C9A45C", "#F4E8CF", "#7D93B8"],
    });
    }

  async function handleStatusChange(status) {
    try {
      const updatedBook = await apiFetch(`/books/${book.id}/progress`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ status }),
      });

      if (book.status !== "finished" && updatedBook.status === "finished") {
        confettiAnimation();
      }

      onBookUpdated(updatedBook);
      setPagesInput(String(updatedBook.pages_read));
    } catch (err) {
      onError(err.message);
    }
  }

  async function handleReadProgressChange(pages_read) {
    try {
      const updatedBook = await apiFetch(`/books/${book.id}/progress`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pages_read }),
      });

      if (book.status !== "finished" && updatedBook.status === "finished") {
        console.log("Celebrate!");
        confettiAnimation();
      }

      onBookUpdated(updatedBook);
      setPagesInput(String(updatedBook.pages_read));
    } catch (err) {
      onError(err.message);
    }
  }

  async function handleRatingChange(rating) {
    try {
      const updatedBook = await apiFetch(`/books/${book.id}/progress`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ rating }),
      });

      onBookUpdated(updatedBook);
    } catch (err) {
      onError(err.message);
    }
  }

  function formatDate(value) {
    const date = new Date(value + "T00:00:00");
    const day = date.getDate();
    const month = date.toLocaleString("en-US", { month: "long" });
    const year = date.getFullYear();

    const suffix =
      day >= 11 && day <= 13
        ? "th"
        : day % 10 === 1
          ? "st"
          : day % 10 === 2
            ? "nd"
            : day % 10 === 3
              ? "rd"
              : "th";

    return `${month} ${day}${suffix}, ${year}`;
  }

  return (
    <div className={styles["reading-section"]}>
      <div className={styles["reading-section-row"]}>
        <div className={styles["reading-status-group"]}>
          <label htmlFor="reading-status">Reading status</label>
          <div className={styles["status-select"]}>
            <select
              id="reading-status"
              value={readingStatus}
              onChange={(e) => handleStatusChange(e.target.value)}
            >
              <option value="unread">Unread</option>
              <option value="reading">Reading</option>
              <option value="finished">Finished</option>
            </select>
            <ChevronDown size={16} />
          </div>
          {book.date_finished && book.status == "finished" && (
            <p className={styles["finished-date"]}>
              Finished on {formatDate(book.date_finished)}
            </p>
          )}
        </div>
        {readingStatus == "finished" && (
          <div className={styles["reading-rating-group"]}>
            <label htmlFor="reading-label">Rating</label>
            <Stars currentRating={book.rating} onChange={handleRatingChange} />
          </div>
        )}
      </div>

      {(readingStatus == "finished" || readingStatus == "reading") && (
        <div
          className={`${styles["reading-progress"]} ${
            readingStatus === "finished" ? styles.finished : ""
          }`}
        >
          <div className={styles["progress-header"]}>
            <span>Reading progress</span>
            <span className={styles["progress-count"]}>
              <input
                className={styles["pages-read-input"]}
                type="number"
                min="0"
                max={book.num_pages ?? 0}
                value={pagesInput}
                onChange={(e) => setPagesInput(e.target.value)}
                onBlur={() => handleReadProgressChange(Number(pagesInput))}
              />
              / {book.num_pages}
            </span>
          </div>

          {book.num_pages > 0 && (
            <progress
              value={Math.min(book.pages_read, book.num_pages)}
              max={book.num_pages}
            />
          )}
        </div>
      )}
    </div>
  );
}
