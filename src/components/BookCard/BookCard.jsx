import { Link } from "react-router";

import styles from "./BookCard.module.css";

export default function BookCard({ book }) {
  return (
    <Link to={`/library/${book.id}`} className={styles["book-card"]}>
      <img
        className={styles["book-cover"]}
        src={book.cover_url}
        alt={`Cover of ${book.title}`}
      />
      <h3>{book.title}</h3>
      <p>{book.authors.join(", ")}</p>
    </Link>
  );
}
