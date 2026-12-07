
import { useEffect, useState } from "react";
import { Users, BarChart3, CalendarCheck, Coins, Bell } from "lucide-react"; // NEW: Bell
import api, { getError } from "../api/axios";
import NotifyBox from "../components/NotifyBox"; // NEW

const tabs = [
  { id: "users", label: "Users", icon: Users },
  { id: "stats", label: "Statistics", icon: BarChart3 },
  { id: "sessions", label: "Sessions", icon: CalendarCheck },
  { id: "credits", label: "Credits", icon: Coins },
  { id: "notify", label: "Notify", icon: Bell }, // NEW
];

export default function Admin() {
  const [tab, setTab] = useState("users");
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [sessions, setSessions] = useState([]);
  const [txns, setTxns] = useState([]);
  const [msg, setMsg] = useState("");

  const load = async (t) => {
    try {
      if (t === "users") setUsers((await api.get("/admin/users")).data);
      if (t === "stats") setStats((await api.get("/admin/stats")).data);
      if (t === "sessions") setSessions((await api.get("/admin/bookings")).data);
      if (t === "credits") setTxns((await api.get("/admin/transactions")).data);
    } catch (err) {
      setMsg(getError(err));
    }
  };

  useEffect(() => {
    load(tab);
  }, [tab]);

  const toggle = async (u) => {
    try {
      await api.put(`/admin/users/${u.id}/${u.enabled ? "block" : "unblock"}`);
      setMsg(`${u.name} ${u.enabled ? "blocked" : "unblocked"}`);
      load("users");
    } catch (err) {
      setMsg(getError(err));
    }
  };

  const statCards = stats
    ? [
        ["Students", stats.totalStudents, "from-indigo-500 to-purple-500"],
        ["Blocked", stats.blockedStudents, "from-rose-500 to-red-600"],
        ["Skills listed", stats.totalSkills, "from-cyan-500 to-blue-500"],
        ["Total sessions", stats.totalBookings, "from-fuchsia-500 to-pink-500"],
        ["Pending", stats.pendingBookings, "from-amber-400 to-orange-500"],
        ["Accepted", stats.acceptedBookings, "from-sky-500 to-indigo-500"],
        ["Completed", stats.completedBookings, "from-emerald-500 to-green-600"],
        ["Reviews", stats.totalReviews, "from-yellow-400 to-amber-500"],
        ["Credits in circulation", stats.creditsInCirculation, "from-violet-500 to-purple-600"],
        ["Transactions", stats.totalTransactions, "from-teal-500 to-emerald-500"],
      ]
    : [];

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-extrabold bg-gradient-to-r from-indigo-700 to-fuchsia-600 bg-clip-text text-transparent">
        Admin dashboard
      </h1>

      <div className="flex gap-2 flex-wrap">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} onClick={() => setTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-full font-medium transition cursor-pointer ${
              tab === id ? "bg-indigo-600 text-white shadow" : "bg-white/80 text-gray-700 hover:bg-white"
            }`}>
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {msg && <p className="bg-blue-100 text-blue-800 p-2 rounded-xl">{msg}</p>}

      {tab === "users" && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2">ID</th><th>Name</th><th>Email</th><th>Role</th>
                <th>Credits</th><th>Reputation</th><th>Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b">
                  <td className="py-2">{u.id}</td>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>{u.credits}</td>
                  <td>{u.reputationPoints}</td>
                  <td>{u.enabled ? "Active" : "Blocked"}</td>
                  <td>
                    {u.role !== "ADMIN" && (
                      <button className={u.enabled ? "btn-red" : "btn-green"} onClick={() => toggle(u)}>
                        {u.enabled ? "Block" : "Unblock"}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "stats" && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {statCards.map(([label, value, color]) => (
            <div key={label} className={`rounded-2xl p-4 text-white shadow-lg bg-gradient-to-br ${color}`}>
              <p className="text-3xl font-bold">{value}</p>
              <p className="text-sm opacity-90">{label}</p>
            </div>
          ))}
        </div>
      )}

      {tab === "sessions" && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2">Session ID</th><th>Skill</th><th>Learner</th>
                <th>Teacher</th><th>Date</th><th>Credits</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {sessions.map((s) => (
                <tr key={s.id} className="border-b">
                  <td className="py-2">{s.sessionCode}</td>
                  <td>{s.skillName}</td>
                  <td>{s.learnerName}</td>
                  <td>{s.teacherName}</td>
                  <td>{new Date(s.sessionDate).toLocaleString()}</td>
                  <td>{s.credits}</td>
                  <td>{s.status}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {sessions.length === 0 && <p className="text-gray-500 py-3">No sessions yet.</p>}
        </div>
      )}

      {tab === "credits" && (
        <div className="card overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b">
                <th className="py-2">Time</th><th>User</th><th>Description</th><th>Amount</th>
              </tr>
            </thead>
            <tbody>
              {txns.map((t) => (
                <tr key={t.id} className="border-b">
                  <td className="py-2">{new Date(t.createdAt).toLocaleString()}</td>
                  <td>{t.userName}</td>
                  <td>{t.description}</td>
                  <td className={`font-bold ${t.amount >= 0 ? "text-green-600" : "text-red-600"}`}>
                    {t.amount > 0 ? `+${t.amount}` : t.amount}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {txns.length === 0 && <p className="text-gray-500 py-3">No transactions yet.</p>}
        </div>
      )}

      {tab === "notify" && <NotifyBox />} {/* NEW */}
    </div>
  );
}