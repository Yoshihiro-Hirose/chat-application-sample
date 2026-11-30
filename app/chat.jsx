"use client";
import { useState } from "react";
import { chat } from "./actions";

export default function Chat() {
  const [msgs, setMsgs] = useState([]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);

  async function send(e) {
    e.preventDefault();
    if (!input || busy) return;
    setBusy(true);
    setInput("");
    setMsgs((m) => [...m, { role: "You", text: input }, { role: "Bot", text: "" }]);
    const reader = (await chat(input)).getReader();
    for (let r; !(r = await reader.read()).done; ) {
      setMsgs((m) => [...m.slice(0, -1), { role: "Bot", text: m.at(-1).text + r.value }]);
    }
    setMsgs((m) => [...m.slice(0, -1), { ...m.at(-1), done: true }]);
    setBusy(false);
  }

  return (
    <>
      {msgs.map((m, i) => (
        <p key={i} style={{ whiteSpace: "pre-wrap", opacity: m.role === "Bot" && !m.done ? 0.6 : 1 }}>
          <b>{m.role}:</b> {m.text || "考え中…"}
          {m.done && <small> [完了]</small>}
        </p>
      ))}
      <form onSubmit={send}>
        <input value={input} onChange={(e) => setInput(e.target.value)} />
        <button disabled={busy}>Send</button>
      </form>
    </>
  );
}
