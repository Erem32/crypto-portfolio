import { useState } from "react";
import { buyCoin, sellCoin } from "../../../api/apiOrders";
import { useAuth } from "../../../context/AuthContext";

/**
 * Places a market order and refreshes the user's cash afterwards. The server
 * sets the price and the total; the browser only sends side, coin and amount.
 */
export function useOrder() {
  const { refreshUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  async function placeOrder({ side, symbol, quantity }) {
    setError("");
    setIsSubmitting(true);
    try {
      const place = side === "SELL" ? sellCoin : buyCoin;
      const tx = await place({ symbol, quantity });
      await refreshUser();
      return tx;
    } catch (err) {
      setError(err.message || "The order could not be placed.");
      return null;
    } finally {
      setIsSubmitting(false);
    }
  }

  return { placeOrder, isSubmitting, error, clearError: () => setError("") };
}
