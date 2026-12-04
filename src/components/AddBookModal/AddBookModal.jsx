import { ScanBarcode } from "lucide-react";
import { lazy, Suspense, useCallback, useState } from "react";

import { apiFetch } from "../../lib/api";
import BookForm from "../BookForm/BookForm";
import Modal from "../Modal/Modal";
import styles from "./AddBookModal.module.css";

const BarcodeScanner = lazy(() => import("../BarcodeScanner/BarcodeScanner"));

export default function AddBookModal({
  book = null,
  onClose,
  onBookAdded,
  onBookUpdated,
  onBookDeleted,
}) {
  const isEditMode = book !== null;

  const [isbn, setIsbn] = useState("");
  const [foundBook, setFoundBook] = useState(book ?? null);
  const [showScanner, setShowScanner] = useState(false);
  const [error, setError] = useState(null);
  const [addBookError, setAddBookError] = useState(null);

  async function handleSubmit() {
    setAddBookError(null);

    try {
      if (isEditMode) {
        const updatedBook = await apiFetch(`/books/${book.id}`, {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            title: foundBook.title,
            authors: foundBook.authors,
            first_publish_year: foundBook.first_publish_year,
            num_pages: foundBook.num_pages,
            cover_url: foundBook.cover_url,
          }),
        });

        onBookUpdated(updatedBook);
      } else {
        const createdBook = await apiFetch("/books", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(foundBook),
        });

        onBookAdded(createdBook);
      }
    } catch (err) {
      setAddBookError(err.message);
    }
  }
  const handleBookLookup = useCallback(async (isbnToSearch) => {
    setError(null);

    if (!isbnToSearch.trim()) return;

    try {
      const book = await apiFetch(`/books/lookup/${isbnToSearch.trim()}`);

      if (!book) {
        setError("Book not found");
        return;
      }

      setFoundBook(book);
    } catch (err) {
      setError(err.message);
    }
  }, []);

  const handleBarcodeScan = useCallback(
    (scannedIsbn) => {
      setIsbn(scannedIsbn);
      handleBookLookup(scannedIsbn);
      setShowScanner(false);
    },
    [handleBookLookup],
  );

  return (
    <Modal
      title={isEditMode ? "Edit book" : "Add a book"}
      onClose={onClose}
      actions={
        foundBook && (
          <>
            {isEditMode && (
              <button
                className="button delete-button"
                type="button"
                onClick={onBookDeleted}
              >
                Delete
              </button>
            )}
            <button className="button" type="button" onClick={handleSubmit}>
              {isEditMode ? "Update" : "Add to library"}
            </button>
          </>
        )
      }
    >
      {!isEditMode && (
        <>
          <div className={styles.search}>
            <input
              placeholder="Enter ISBN"
              value={isbn}
              onChange={(e) => setIsbn(e.target.value)}
            />
            <button className="button" onClick={() => handleBookLookup(isbn)}>
              Search
            </button>
            <button
              type="button"
              className={styles["scan-button"]}
              onClick={() => setShowScanner((prev) => !prev)}
              aria-label={showScanner ? "Close scanner" : "Scan barcode"}
              title={showScanner ? "Close scanner" : "Scan barcode"}
            >
              <ScanBarcode size={19} strokeWidth={1.8} />
            </button>
          </div>
          {showScanner && (
            <Suspense fallback={<p>Loading scanner...</p>}>
              <BarcodeScanner onScan={handleBarcodeScan} />
            </Suspense>
          )}
          {error && <p className="error">{error}</p>}
        </>
      )}
      {foundBook && (
        <>
          <BookForm book={foundBook} onChange={setFoundBook} />
          {addBookError && <p className="error">{addBookError}</p>}
        </>
      )}
    </Modal>
  );
}
