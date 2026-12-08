import { useState } from "react";

import { apiFetch } from "../../lib/api";
import styles from "./Login.module.css";

export default function Login({ onLogin }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState(null);``

  async function handleLogin(e) {
    e.preventDefault();

    try {
      const user = await apiFetch("/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      setError(null);
      onLogin(user);
    } catch (error) {
      setError(error.message);
    }
  }

  return (
    <div className={styles["login-page"]}>
      <div className={styles["login-card"]}>
        <h1>Elie's Home</h1>
        <form onSubmit={handleLogin}>
          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button type="submit">Log in</button>
          {error && <p className="error">{error}</p>}
        </form>
      </div>
    </div>
  );
}
