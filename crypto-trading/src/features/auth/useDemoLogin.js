import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { startDemo } from "../../../api/auth";
import { useAuth } from "../../../context/AuthContext";

/** Signs the visitor into a fresh demo account and opens the dashboard. */
export function useDemoLogin() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function start() {
    setLoading(true);
    setError("");
    try {
      const res = await startDemo();
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = await res.json();
      login(data.access_token, data.user);
      navigate("/dashboard");
    } catch {
      setError("Couldn’t start the demo. Try again in a moment.");
      setLoading(false);
    }
  }

  return { start, loading, error };
}
