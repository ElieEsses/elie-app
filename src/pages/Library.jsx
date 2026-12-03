import "../styles/Library.css";
import "../styles/Loading.css";

import { useEffect, useState } from "react";

import AddBookModal from "../components/AddBookModal";
import BookCard from "../components/BookCard";
import NfcLinkModal from "../components/NfcLinkModal";
import { apiFetch } from "../lib/api";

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
    <div className="library-page">
      <header className="library-header">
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
        <NfcLinkModal nfcLink={nfcUrl} onClose={() => setShowNfcModal(false)} />
      )}
      {loading ? (
        <div className="loading">
          <div className="loading-spinner" />
          <p>Loading library...</p>
        </div>
      ) : (
        <div className="book-grid">
          {books.map((book) => (
            <BookCard key={book.id} book={book} />
          ))}
        </div>
      )}
    </div>
  );
}
