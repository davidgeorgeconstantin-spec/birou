import { useEffect, useState } from "react";

export function App() {
  const [tickets, setTickets] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [detail, setDetail] = useState(null);
  const [title, setTitle] = useState("");
  const [requester, setRequester] = useState("");
  const [reply, setReply] = useState("");
  const [error, setError] = useState("");

  async function loadList() {
    const response = await fetch("/api/tickets");
    const rows = await response.json();
    setTickets(rows);
    return rows;
  }

  async function openTicket(id) {
    setSelectedId(id);
    const response = await fetch(`/api/tickets/${id}`);
    setDetail(await response.json());
  }

  useEffect(() => {
    void loadList().then((rows) => {
      if (rows[0]) void openTicket(rows[0].id);
    });
  }, []);

  async function createTicket(event) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/tickets", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title, requester }),
    });
    if (!response.ok) {
      const payload = await response.json();
      setError(payload.error ?? "Tichetul nu a fost creat.");
      return;
    }
    const created = await response.json();
    setTitle("");
    setRequester("");
    await loadList();
    await openTicket(created.id);
  }

  async function move(status) {
    const response = await fetch(`/api/tickets/${selectedId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (!response.ok) {
      const payload = await response.json();
      setError(payload.error ?? "Status refuzat.");
      return;
    }
    setError("");
    await loadList();
    await openTicket(selectedId);
  }

  async function sendReply(event) {
    event.preventDefault();
    const response = await fetch(`/api/tickets/${selectedId}/replies`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ body: reply }),
    });
    if (!response.ok) {
      const payload = await response.json();
      setError(payload.error ?? "Răspunsul nu a fost salvat.");
      return;
    }
    setReply("");
    await loadList();
    await openTicket(selectedId);
  }

  return (
    <main>
      <header>
        <p>React · Express · SQLite</p>
        <h1>Birou</h1>
      </header>
      <section className="layout">
        <div>
          <form className="card" onSubmit={createTicket}>
            <h2>Tichet nou</h2>
            <input value={title} onChange={(event) => setTitle(event.target.value)} placeholder="Titlu" required />
            <input value={requester} onChange={(event) => setRequester(event.target.value)} placeholder="Solicitant" required />
            <button type="submit">Deschide</button>
          </form>
          <ul>
            {tickets.map((ticket) => (
              <li key={ticket.id}>
                <button type="button" className={ticket.id === selectedId ? "selected" : "quiet"} onClick={() => openTicket(ticket.id)}>
                  <strong>{ticket.title}</strong>
                  <span>
                    {ticket.status} · {ticket.replies} răspunsuri
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
        {detail ? (
          <article className="card">
            <h2>{detail.title}</h2>
            <p>
              {detail.requester} · {detail.status}
            </p>
            <div className="actions">
              {detail.status !== "waiting" && detail.status !== "closed" ? (
                <button type="button" onClick={() => move("waiting")}>În așteptare</button>
              ) : null}
              {detail.status !== "closed" ? (
                <button type="button" onClick={() => move("closed")}>Închide</button>
              ) : (
                <button type="button" onClick={() => move("open")}>Redeschide</button>
              )}
              {detail.status === "waiting" ? (
                <button type="button" onClick={() => move("open")}>Înapoi la deschis</button>
              ) : null}
            </div>
            <ul className="replies">
              {detail.replies.map((item) => (
                <li key={item.id}>{item.body}</li>
              ))}
            </ul>
            <form onSubmit={sendReply} className="reply">
              <input value={reply} onChange={(event) => setReply(event.target.value)} placeholder="Răspuns" />
              <button type="submit">Trimite</button>
            </form>
            {error ? <p className="error">{error}</p> : null}
          </article>
        ) : null}
      </section>
    </main>
  );
}
