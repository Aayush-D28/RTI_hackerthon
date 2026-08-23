export function getSessionId() {
  if (typeof window === "undefined") {
    return "";
  }

  let sessionId = localStorage.getItem("nyaya_session_id");

  if (!sessionId) {
    sessionId = crypto.randomUUID();
    localStorage.setItem("nyaya_session_id", sessionId);
  }

  return sessionId;
}
