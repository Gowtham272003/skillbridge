import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Trophy, Medal, Award, Search } from "lucide-react";
import api, { getError } from "../api/axios";

const rankStyle = [
  { row: "bg-gradient-to-r from-yellow-100 to-amber-100 border-amber-300", icon: <Trophy className="w-6 h-6 text-amber-500" /> },
  { row: "bg-gradient-to-r from-slate-100 to-gray-200 border-slate-300", icon: <Medal className="w-6 h-6 text-slate-500" /> },
  { row: "bg-gradient-to-r from-orange-100 to-amber-50 border-orange-300", icon: <Award className="w-6 h-6 text-orange-600" /> },
];

export default function Leaderboard() {
  const [users, setUsers] = useState([]);
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState("");
  const [college, setCollege] = useState("");

  useEffect(() => {
    api.get("/users/leaderboard")
      .then(({ data }) => setUsers(data))
      .catch((err) => setMsg(getError(err)));
  }, []);

  const colleges = useMemo(
    () => [...new Set(users.map((u) => u.college).filter(Boolean))], [users]);

  // rank is taken from the full list, so filtering does not change the numbers
  const ranked = users.map((u, i) => ({ ...u, rank: i }));
  const shown = ranked.filter((u) =>
    (!college || u.college === college) &&
    (!q.trim() || u.name.toLowerCase().includes(q.toLowerCase())));

  return (
    <div className="space-y-4">
      <h1 className="page-title"><Trophy className="w-7 h-7 text-amber-500" /> Top 10 students</h1>

      <div className="card grid md:grid-cols-2 gap-3">
        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input className="input pl-9" placeholder="Search by name" value={q}
            onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input" value={college} onChange={(e) => setCollege(e.target.value)}>
          <option value="">All colleges</option>
          {colleges.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {msg && <p className="bg-red-100 text-red-700 p-2 rounded-xl">{msg}</p>}
      {shown.length === 0 && !msg && <p className="card">No students found.</p>}

      <div className="space-y-3">
        {shown.map((u) => {
          const top = rankStyle[u.rank];
          return (
            <div key={u.id}
              className={`flex items-center gap-4 rounded-2xl border px-4 py-3 shadow-md backdrop-blur-md transition hover:scale-[1.01] ${
                top ? top.row : "bg-white/75 border-white/70"}`}>
              <div className="w-10 flex justify-center font-bold text-lg text-gray-600">
                {top ? top.icon : `#${u.rank + 1}`}
              </div>
              <div className="w-11 h-11 rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white flex items-center justify-center font-bold shadow">
                {u.name?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1">
                <Link to={`/users/${u.id}`} className="font-semibold text-indigo-700 hover:underline">{u.name}</Link>
                <p className="text-sm text-gray-500">{u.college}</p>
              </div>
              <span className="bg-gradient-to-r from-purple-500 to-fuchsia-500 text-white px-3 py-1 rounded-full font-semibold shadow">
                {u.reputationPoints} pts
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}