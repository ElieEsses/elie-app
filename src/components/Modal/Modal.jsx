import { useEffect } from "react";

import styles from "./Modal.module.css";

export default function Modal({ title, onClose, icon, children, actions }) {
  useEffect(() => {
    function handleEscape(e) {
      if (e.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [onClose]);

  return (
    <div className={styles.overlay}>
      <div className={styles.modal}>
        <div className={styles.header}>
          <div className={styles.title}>
            {icon}
            <h2>{title}</h2>
          </div>

          <button
            type="button"
            className={styles.close}
            onClick={onClose}
            aria-label="Close"
          >
            ×
          </button>
        </div>

        {children}
        {actions && <div className={styles["modal-actions"]}>{actions}</div>}
      </div>
    </div>
  );
}
