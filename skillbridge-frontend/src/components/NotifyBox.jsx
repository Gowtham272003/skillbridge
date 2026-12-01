import { useEffect, useState } from "react";
import { Send } from "lucide-react";
import api, { getError } from "../api/axios";

export default function NotifyBox() {
  const [users, setUsers] = useState([]);
  const [target, setTarget] = useState("all");
  const [message, setMessage] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.get("/admin/users")
      .then(({ data }) => setUsers(data.filter((u) => u.role === "STUDENT")))
      .catch((err) => setMsg(getError(err)));
  }, []);

  const send = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.post("/admin/notify", {
        message,
        userId: target === "all" ? null : Number(target),
      });
      setMsg(`Sent to ${data.sent} student(s)`);
      setMessage("");
    } catch (err) {
      setMsg(getError(err));
    }
  };

  return (
    <form onSubmit={send} className="card space-y-3 max-w-2xl">
      <h2 className="text-xl font-bold flex items-center gap-2">
        <Send className="w-5 h-5 text-indigo-600" /> Send a notification
      </h2>
      {msg && <p className="bg-blue-100 text-blue-800 p-2 rounded-xl">{msg}</p>}

      <select className="input" value={target} onChange={(e) => setTarget(e.target.value)}>
        <option value="all">All students</option>
        {users.map((u) => (
          <option key={u.id} value={u.id}>{u.name} ({u.email})</option>
        ))}
      </select>

      <textarea className="input" rows={3} maxLength={500} required
        placeholder="Type your message (max 500 characters)"
        value={message} onChange={(e) => setMessage(e.target.value)} />

      <button className="btn flex items-center gap-2" type="submit">
        <Send className="w-4 h-4" /> Send
      </button>
    </form>
  );
}