import { useEffect, useState } from "react";

import AddBookModal from "../../components/AddBookModal/AddBookModal";
import BookCard from "../../components/BookCard/BookCard";
import Loading from "../../components/Loading/Loading";
import NfcModal from "../../components/NfcModal/NfcModal";
import { apiFetch } from "../../lib/api";
import styles from "./Library.module.css";

export default function Library() {
  const [books, setBooks] = useState([]);
  const [showAddBook, setShowAddBook] = useState(false);
  const [showNfcModal, setShowNfcModal] = useState(false);
  const [nfcUrl, setNfcUrl] = useState(null);
  const [loading, setLoading] = useState(false);

  function closeAddBook() {
    setShowAddBook(false);
  }

  function handleBookAdded(book) {
    setBooks((prev) =>
      prev.some((existing) => existing.id === book.id) ? prev : [...prev, book],
    );
    setShowAddBook(false);
    setNfcUrl(book.nfc_url || null);
    setShowNfcModal(true);
  }

  useEffect(() => {
    async function fetchBooks() {
      setLoading(true);
      const data = await apiFetch("/books");
      setBooks(data);
      setLoading(false);
    }

    fetchBooks();
  }, []);

  return (
    <div className={styles["library-page"]}>
      <header className={styles["library-header"]}>
        <div>
          <h1>My Library</h1>
          <p>{books.length} books on your shelf</p>
        </div>
        <button
          className="button"
          type="button"
          onClick={() => setShowAddBook(true)}
        >
          <span aria-hidden="true">+</span>
          Add book
        </button>
      </header>
      {showAddBook && (
        <AddBookModal onClose={closeAddBook} onBookAdded={handleBookAdded} />
      )}
      {showNfcModal && (
        <NfcModal nfcLink={nfcUrl} onClose={() => setShowNfcModal(false)} />
      )}
      {loading ? (
        <Loading message="Loading library..." />
      ) : (
        <div className={styles["book-grid"]}>
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
