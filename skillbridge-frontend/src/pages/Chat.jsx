
import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Send, MessageCircle, ArrowLeft } from "lucide-react"; // NEW: ArrowLeft
import api, { getError } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { onMessage, onPresence } from "../api/socket";

const time = (iso) =>
  new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

export default function Chat() {
  const { user } = useAuth();
  const [params] = useSearchParams();
  const [conversations, setConversations] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [activeId, setActiveId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState("");
  const [msg, setMsg] = useState("");
  const activeRef = useRef(null);
  const boxRef = useRef(null);

  const loadConversations = useCallback(async () => {
    try {
      const { data } = await api.get("/chat/conversations");
      setConversations(data);
    } catch (err) {
      setMsg(getError(err));
    } finally {
      setLoaded(true);
    }
  }, []);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // open a chat from a link such as /chat?with=5
  useEffect(() => {
    const w = Number(params.get("with"));
    if (w) setActiveId(w);
  }, [params]);

  // load history when the active conversation changes
  useEffect(() => {
    activeRef.current = activeId;
    if (!activeId) return;
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get(`/chat/${activeId}/messages`);
        if (cancelled) return;
        setMessages(data);
        setMsg("");
        await api.put(`/chat/${activeId}/read`);
        loadConversations();
      } catch (err) {
        if (!cancelled) setMsg(getError(err));
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [activeId, loadConversations]);

  // real-time messages and online/offline changes
  useEffect(() => {
    const offMessage = onMessage((m) => {
      const other = m.senderId === user.userId ? m.receiverId : m.senderId;
      const incoming = m.senderId !== user.userId;

      if (other === activeRef.current) {
        setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
        if (incoming) {
          api.put(`/chat/${other}/read`).catch(() => {}).finally(loadConversations);
          return;
        }
      }
      loadConversations();
    });

    const offPresence = onPresence((ev) => {
      setConversations((prev) =>
        prev.map((c) => (c.userId === ev.userId ? { ...c, online: ev.online } : c))
      );
    });

    return () => {
      offMessage();
      offPresence();
    };
  }, [user.userId, loadConversations]);

  // keep the newest message in view
  useEffect(() => {
    if (boxRef.current) boxRef.current.scrollTop = boxRef.current.scrollHeight;
  }, [messages]);

  const send = async (e) => {
    e.preventDefault();
    const content = text.trim();
    if (!content || !activeId) return;
    try {
      const { data } = await api.post("/chat/send", { receiverId: activeId, content });
      setMessages((prev) => (prev.some((x) => x.id === data.id) ? prev : [...prev, data]));
      setText("");
      setMsg("");
      loadConversations();
    } catch (err) {
      setMsg(getError(err));
    }
  };

  const active = conversations.find((c) => c.userId === activeId);

  return (
    <div className="space-y-4">
      <h1 className="text-2xl sm:text-3xl font-extrabold flex items-center gap-2 bg-gradient-to-r from-indigo-700 to-fuchsia-600 bg-clip-text text-transparent">
        <MessageCircle className="w-7 h-7 text-fuchsia-600" /> Chat
      </h1>

      {msg && <p className="bg-red-100 text-red-700 p-2 rounded-xl">{msg}</p>}

      {loaded && conversations.length === 0 && (
        <p className="card">
          You have no connections yet. Connect with students from the{" "}
          <Link to="/matches" className="text-indigo-600 underline">Matches</Link> or{" "}
          <Link to="/students" className="text-indigo-600 underline">Students</Link> page, then chat here.
        </p>
      )}

      {conversations.length > 0 && (
        <div className="grid md:grid-cols-3 gap-4">
          {/* conversation list: on phones it is hidden while a chat is open */}
          <div className={`card p-0 overflow-hidden md:col-span-1 ${activeId ? "hidden md:block" : ""}`}> {/* NEW */}
            {conversations.map((c) => (
              <button key={c.userId} onClick={() => setActiveId(c.userId)}
                className={`w-full text-left flex items-center gap-3 px-4 py-3 border-b cursor-pointer transition ${
                  activeId === c.userId ? "bg-indigo-100" : "hover:bg-indigo-50"
                }`}>
                <div className="relative">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white flex items-center justify-center font-bold">
                    {c.name?.[0]?.toUpperCase()}
                  </div>
                  <span className={`absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 rounded-full border-2 border-white ${
                    c.online ? "bg-green-500" : "bg-gray-400"
                  }`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold truncate">{c.name}</p>
                  <p className="text-xs text-gray-500 truncate">{c.lastMessage || "Say hello"}</p>
                </div>
                {c.unread > 0 && (
                  <span className="bg-rose-500 text-white text-xs font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
                    {c.unread}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* messages: on phones it shows only after a conversation is selected */}
          <div className={`card md:col-span-2 flex flex-col ${activeId ? "" : "hidden md:flex"}`}> {/* NEW */}
            {!activeId && <p className="text-gray-500">Select a conversation.</p>}

            {activeId && (
              <>
                <div className="flex items-center gap-2 border-b pb-3 mb-3">
                  {/* NEW: back button, phones only */}
                  <button type="button" onClick={() => setActiveId(null)}
                    className="md:hidden p-1 -ml-1 text-indigo-700 cursor-pointer" aria-label="Back">
                    <ArrowLeft className="w-5 h-5" />
                  </button>
                  <span className="font-bold">{active?.name || "Chat"}</span>
                  {active && (
                    <span className={`text-xs px-2 py-0.5 rounded-full ${
                      active.online ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"
                    }`}>
                      {active.online ? "Online" : "Offline"}
                    </span>
                  )}
                </div>

                {/* NEW: shorter on phones */}
                <div ref={boxRef} className="h-[55vh] sm:h-96 overflow-y-auto space-y-2 pr-1">
                  {messages.length === 0 && <p className="text-gray-400 text-sm">No messages yet.</p>}
                  {messages.map((m) => {
                    const mine = m.senderId === user.userId;
                    return (
                      <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                        <div className={`max-w-[85%] sm:max-w-[75%] px-3 py-2 rounded-2xl text-sm shadow-sm ${
                          mine ? "bg-indigo-600 text-white rounded-br-sm" : "bg-white border rounded-bl-sm"
                        }`}>
                          <p className="whitespace-pre-wrap break-words">{m.content}</p>
                          <p className={`text-[10px] mt-1 text-right ${mine ? "text-indigo-200" : "text-gray-400"}`}>
                            {time(m.createdAt)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>

                <form onSubmit={send} className="flex gap-2 mt-3">
                  <input className="input" placeholder="Type a message..." maxLength={1000}
                    value={text} onChange={(e) => setText(e.target.value)} />
                  <button className="btn flex items-center gap-1" type="submit">
                    <Send className="w-4 h-4" />
                    <span className="hidden sm:inline">Send</span> {/* NEW */}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}