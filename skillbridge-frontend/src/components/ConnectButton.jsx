import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { UserPlus, Clock, MessageCircle } from "lucide-react";
import api, { getError } from "../api/axios";

export default function ConnectButton({ userId }) {
  const [info, setInfo] = useState(null);
  const [msg, setMsg] = useState("");

  const load = useCallback(() => {
    api.get(`/connections/status/${userId}`)
      .then(({ data }) => setInfo(data))
      .catch((err) => setMsg(getError(err)));
  }, [userId]);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (fn) => {
    try {
      await fn();
      setMsg("");
      load();
    } catch (err) {
      setMsg(getError(err));
    }
  };

  if (!info) return msg ? <span className="text-sm text-red-600">{msg}</span> : null;

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {info.status === "NONE" && (
        <button className="btn-gray flex items-center gap-1"
          onClick={() => run(() => api.post("/connections", { receiverId: userId }))}>
          <UserPlus className="w-4 h-4" /> Connect
        </button>
      )}

      {info.status === "SENT" && (
        <>
          <span className="px-3 py-1.5 rounded-xl bg-yellow-100 text-yellow-800 text-sm flex items-center gap-1">
            <Clock className="w-4 h-4" /> Request sent
          </span>
          <button className="btn-gray"
            onClick={() => run(() => api.delete(`/connections/${info.connectionId}`))}>
            Cancel
          </button>
        </>
      )}

      {info.status === "RECEIVED" && (
        <>
          <button className="btn-green"
            onClick={() => run(() => api.put(`/connections/${info.connectionId}/accept`))}>
            Accept request
          </button>
          <button className="btn-red"
            onClick={() => run(() => api.put(`/connections/${info.connectionId}/reject`))}>
            Decline
          </button>
        </>
      )}

      {info.status === "CONNECTED" && (
        <Link to={`/chat?with=${userId}`} className="btn inline-flex items-center gap-1">
          <MessageCircle className="w-4 h-4" /> Message
        </Link>
      )}

      {msg && <span className="text-sm text-red-600">{msg}</span>}
    </div>
  );
}