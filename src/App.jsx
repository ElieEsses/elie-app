import { useEffect, useState } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";

import Loading from "./components/Loading/Loading";
import { apiFetch } from "./lib/api";
import { useSecretLogout } from "./lib/logoutSecret";
import BookDetails from "./pages/BookDetails/BookDetails";
import Library from "./pages/Library/Library";
import Login from "./pages/Login/Login";

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useSecretLogout();

  useEffect(() => {
    async function checkSession() {
      try {
        const user = await apiFetch("/auth/me");
        setUser(user);
      } catch {
        setUser(null);
      } finally {
        setLoading(false);
      }
    }

    checkSession();
  }, []);

  if (loading) return <Loading message="Loading..." />;

  return (
    <Routes>
      {/* default route redirects to /library */}
      <Route path="/" element={<Navigate to="/library" replace />} />
      {/* library route, redirects to /login if not authenticated */}
      <Route
        path="/library"
        element={user ? <Library /> : <Navigate to="/login" replace />}
      />
      {/* book details route, redirects to /login if not authenticated */}
      <Route
        path="/library/:bookId"
        element={user ? <BookDetails /> : <Navigate to="/login" state={{ from: location.pathname }} replace />}
      />
      {/* login route, redirects to /library if already authenticated */}
      <Route
        path="/login"
        element={
          !user ? (
            <Login onLogin={setUser} />
          ) : (
            <Navigate to={location.state?.from || "/library"} replace />
          )
        }
      />
    </Routes>
  );
}
