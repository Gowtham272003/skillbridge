import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Bell, CheckCheck } from "lucide-react";
import api from "../api/axios";

export default function NotificationBell() {
  const [count, setCount] = useState(0);
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const navigate = useNavigate();

  const loadCount = () =>
    api.get("/notifications/unread-count").then(({ data }) => setCount(data.count)).catch(() => {});
  const loadItems = () =>
    api.get("/notifications").then(({ data }) => setItems(data)).catch(() => {});

  useEffect(() => {
    loadCount();
    const timer = setInterval(loadCount, 15000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    document.addEventListener("touchstart", handler);
    return () => {
      document.removeEventListener("mousedown", handler);
      document.removeEventListener("touchstart", handler);
    };
  }, []);

  const toggle = () => {
    if (!open) loadItems();
    setOpen(!open);
  };

  const markAll = async () => {
    await api.put("/notifications/read-all");
    setCount(0);
    loadItems();
  };

  const openItem = async (n) => {
    if (!n.seen) await api.put(`/notifications/${n.id}/read`);
    setOpen(false);
    loadCount();
    if (n.link) navigate(n.link);
  };

  return (
    <div className="sm:relative" ref={ref}>
      <button onClick={toggle} aria-label="Notifications"
        className="relative w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition cursor-pointer">
        <Bell className="w-5 h-5" />
        {count > 0 && (
          <span className="absolute -top-1 -right-1 bg-rose-500 text-white text-xs font-bold rounded-full min-w-5 h-5 px-1 flex items-center justify-center">
            {count > 9 ? "9+" : count}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed left-2 right-2 top-14 sm:absolute sm:left-auto sm:right-0 sm:top-auto sm:mt-2 sm:w-80 max-h-[70vh] overflow-y-auto bg-white rounded-2xl shadow-2xl text-gray-800 z-[60]">
          <div className="flex items-center justify-between px-4 py-3 border-b sticky top-0 bg-white">
            <span className="font-bold">Notifications</span>
            <button onClick={markAll}
              className="text-xs text-indigo-600 flex items-center gap-1 cursor-pointer">
              <CheckCheck className="w-4 h-4" /> Mark all read
            </button>
          </div>
          {items.length === 0 && <p className="p-4 text-sm text-gray-500">No notifications yet.</p>}
          {items.map((n) => (
            <div key={n.id} onClick={() => openItem(n)}
              className={`px-4 py-3 border-b cursor-pointer hover:bg-indigo-50 ${n.seen ? "" : "bg-indigo-50/70"}`}>
              <p className={`text-sm ${n.seen ? "" : "font-semibold"}`}>{n.message}</p>
              <p className="text-xs text-gray-400 mt-0.5">{new Date(n.createdAt).toLocaleString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}