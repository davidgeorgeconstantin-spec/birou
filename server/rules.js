export const STATUSES = ["open", "waiting", "closed"];

export function canTransition(from, to) {
  if (from === to) return false;
  if (from === "open") return to === "waiting" || to === "closed";
  if (from === "waiting") return to === "open" || to === "closed";
  if (from === "closed") return to === "open";
  return false;
}

export function validateTicket(input) {
  const title = String(input.title ?? "").trim();
  const requester = String(input.requester ?? "").trim();
  if (title.length < 4) return "Titlul este prea scurt.";
  if (requester.length < 2) return "Numele este prea scurt.";
  return null;
}
