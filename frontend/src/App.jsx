import { Routes, Route, Navigate } from "react-router-dom";
import Feed from "./pages/Feed.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import { useAuth } from "./context/AuthContext.jsx";

// Logged-in users have no reason to see the login/signup pages.
function GuestOnly({ children }) {
  const { user } = useAuth();
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Feed />} />
      <Route
        path="/login"
        element={
          <GuestOnly>
            <AuthPage key="login" mode="login" />
          </GuestOnly>
        }
      />
      <Route
        path="/signup"
        element={
          <GuestOnly>
            <AuthPage key="signup" mode="signup" />
          </GuestOnly>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
