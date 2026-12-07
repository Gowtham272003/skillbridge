import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Users, MessageCircle } from "lucide-react";
import api, { getError } from "../api/axios";

export default function Connections() {
  const [list, setList] = useState([]);
  const [msg, setMsg] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/connections");
      setList(data);
    } catch (err) {
      setMsg(getError(err));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const act = async (fn, okMsg) => {
    try {
      await fn();
      setMsg(okMsg);
      load();
    } catch (err) {
      setMsg(getError(err));
    }
  };

  const incoming = list.filter((c) => c.status === "PENDING" && c.incoming);
  const sent = list.filter((c) => c.status === "PENDING" && !c.incoming);
  const accepted = list.filter((c) => c.status === "ACCEPTED");

  const Row = ({ c, children }) => (
    <div className="flex items-center justify-between border-b py-3 gap-3 flex-wrap">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white flex items-center justify-center font-bold">
          {c.name?.[0]?.toUpperCase()}
        </div>
        <div>
          <Link to={`/users/${c.userId}`} className="font-semibold text-indigo-700 hover:underline">{c.name}</Link>
          <p className="text-sm text-gray-500">{c.college} {c.department && `- ${c.department}`}</p>
        </div>
      </div>
      <div className="flex gap-2">{children}</div>
    </div>
  );

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold flex items-center gap-2 bg-gradient-to-r from-indigo-700 to-fuchsia-600 bg-clip-text text-transparent">
        <Users className="w-7 h-7 text-fuchsia-600" /> Connections
      </h1>
      {msg && <p className="bg-blue-100 text-blue-800 p-2 rounded-xl">{msg}</p>}

      <div className="card">
        <h2 className="text-xl font-bold mb-2">Requests for you</h2>
        {incoming.length === 0 && <p className="text-gray-500">No pending requests.</p>}
        {incoming.map((c) => (
          <Row key={c.id} c={c}>
            <button className="btn-green" onClick={() => act(() => api.put(`/connections/${c.id}/accept`), "Connected!")}>Accept</button>
            <button className="btn-red" onClick={() => act(() => api.put(`/connections/${c.id}/reject`), "Request declined")}>Decline</button>
          </Row>
        ))}
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-2">Requests you sent</h2>
        {sent.length === 0 && <p className="text-gray-500">No sent requests.</p>}
        {sent.map((c) => (
          <Row key={c.id} c={c}>
            <span className="px-3 py-1.5 rounded-xl bg-yellow-100 text-yellow-800 text-sm">Waiting</span>
            <button className="btn-gray" onClick={() => act(() => api.delete(`/connections/${c.id}`), "Request cancelled")}>Cancel</button>
          </Row>
        ))}
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-2">My connections</h2>
        {accepted.length === 0 && <p className="text-gray-500">No connections yet. Connect from the Matches page.</p>}
        {accepted.map((c) => (
          <Row key={c.id} c={c}>
            <Link to={`/chat?with=${c.userId}`} className="btn inline-flex items-center gap-1">
              <MessageCircle className="w-4 h-4" /> Message
            </Link>
            <button className="btn-gray" onClick={() => act(() => api.delete(`/connections/${c.id}`), "Connection removed")}>Remove</button>
          </Row>
        ))}
      </div>
    </div>
  );
}