/** Two letters for an avatar, from the part of the email before the @. */
export function initialsOf(email = "") {
  const letters = email.split("@")[0].replace(/[^a-z0-9]/gi, "");
  return (letters.slice(0, 2) || "?").toUpperCase();
}
