import styles from "./Loading.module.css";

export default function Loading({ message = "Loading..." }) {
  return (
    <div className={styles.loading}>
      <div className={styles.loadingSpinner} />
      <p>{message}</p>
    </div>
  );
}
