import { Check, Copy, Nfc } from "lucide-react";
import { useState } from "react";

import Modal from "../Modal/Modal";
import styles from "./NfcModal.module.css";

export default function NfcModal({ nfcLink, onClose }) {
  const [copied, setCopied] = useState(false);

  function handleCopyNfcUrl() {
    navigator.clipboard.writeText(nfcLink);
    setCopied(true);
  }

  return (
    <Modal title="Connect your book" icon={<Nfc size={22} />} onClose={onClose}>
      <p className={styles.description}>
        Write this link to an NFC tag to open this book with a tap.
      </p>

      <div className={styles["link-box"]}>
        <span className={styles["link-label"]}>BOOK LINK</span>
        <span className={styles["link-url"]}>{nfcLink}</span>
      </div>

      <button
        type="button"
        className={styles["copy-button"]}
        onClick={handleCopyNfcUrl}
      >
        {copied ? <Check size={17} /> : <Copy size={17} />}
        {copied ? "Copied!" : "Copy link"}
      </button>

      <p className={styles["modal-hint"]}>
        Use NFC Tools to write this URL to your tag.
      </p>
    </Modal>
  );
}
