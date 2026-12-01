import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Star, Award } from "lucide-react";
import api, { getError } from "../api/axios";

export default function Students() {
  const [filters, setFilters] = useState({
    name: "", college: "", department: "", skill: "", minRating: "",
  });
  const [students, setStudents] = useState([]);
  const [msg, setMsg] = useState("");
  const [searched, setSearched] = useState(false);

  const search = async (e) => {
    if (e) e.preventDefault();
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await api.get("/users/search", { params });
      setStudents(data);
      setSearched(true);
      setMsg("");
    } catch (err) {
      setMsg(getError(err));
    }
  };

  useEffect(() => {
    search();
    // eslint-disable-next-line
  }, []);

  const set = (key) => (e) => setFilters({ ...filters, [key]: e.target.value });

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold flex items-center gap-2 bg-gradient-to-r from-indigo-700 to-fuchsia-600 bg-clip-text text-transparent">
        <Search className="w-7 h-7 text-fuchsia-600" /> Find students
      </h1>

      <form onSubmit={search} className="card grid md:grid-cols-6 gap-3">
        <input className="input" placeholder="Name" value={filters.name} onChange={set("name")} />
        <input className="input" placeholder="College" value={filters.college} onChange={set("college")} />
        <input className="input" placeholder="Department" value={filters.department} onChange={set("department")} />
        <input className="input" placeholder="Skill (e.g. Java)" value={filters.skill} onChange={set("skill")} />
        <select className="input" value={filters.minRating} onChange={set("minRating")}>
          <option value="">Any rating</option>
          <option value="3">3 stars and above</option>
          <option value="4">4 stars and above</option>
          <option value="4.5">4.5 stars and above</option>
        </select>
        <button className="btn" type="submit">Search</button>
      </form>

      {msg && <p className="bg-red-100 text-red-700 p-2 rounded-xl">{msg}</p>}
      {searched && students.length === 0 && !msg && <p className="card">No students found.</p>}

      <div className="grid md:grid-cols-3 gap-4">
        {students.map((s) => (
          <Link key={s.id} to={`/users/${s.id}`} className="card block">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white flex items-center justify-center text-xl font-bold shadow">
                {s.name?.[0]?.toUpperCase()}
              </div>
              <div>
                <h3 className="font-bold">{s.name}</h3>
                <p className="text-sm text-gray-500">{s.college} {s.department && `- ${s.department}`}</p>
              </div>
            </div>
            <div className="flex gap-2 mt-3 text-sm">
              <span className="flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded-full">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-400" />
                {s.averageRating ? s.averageRating.toFixed(1) : "New"}
              </span>
              <span className="flex items-center gap-1 bg-purple-50 px-2 py-1 rounded-full">
                <Award className="w-4 h-4 text-purple-600" /> {s.reputationPoints} pts
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}