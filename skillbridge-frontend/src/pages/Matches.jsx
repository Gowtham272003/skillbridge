import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { GraduationCap, Repeat, Star, ArrowRight, Sparkles, CalendarDays, Search } from "lucide-react";
import api, { getError } from "../api/axios";
import ConnectButton from "../components/ConnectButton";
import FilterChips from "../components/FilterChips";

const dayLabel = (d) => d[0] + d.slice(1).toLowerCase();

export default function Matches() {
  const [matches, setMatches] = useState([]);
  const [msg, setMsg] = useState("");
  const [q, setQ] = useState("");
  const [minScore, setMinScore] = useState("0");
  const [sort, setSort] = useState("score");
  const [commonOnly, setCommonOnly] = useState(false);

  useEffect(() => {
    api.get("/matches")
      .then(({ data }) => setMatches(data))
      .catch((err) => setMsg(getError(err)));
  }, []);

  const shown = useMemo(() => {
    const list = matches.filter((m) =>
      m.score >= Number(minScore) &&
      (!commonOnly || (m.commonDays || []).length > 0) &&
      (!q.trim() || m.name?.toLowerCase().includes(q.toLowerCase()))
    );
    const by = {
      score: (a, b) => b.score - a.score,
      rating: (a, b) => (b.averageRating || 0) - (a.averageRating || 0),
      name: (a, b) => a.name.localeCompare(b.name),
    };
    return [...list].sort(by[sort]);
  }, [matches, q, minScore, sort, commonOnly]);

  return (
    <div className="space-y-5">
      <div>
        <h1 className="page-title"><Sparkles className="w-7 h-7 text-fuchsia-600" /> Your matches</h1>
        <p className="text-gray-700 mt-2 bg-white/60 inline-block rounded-xl px-3 py-1">
          Score = skills (40 + 40) + availability (up to 20).
        </p>
      </div>

      {/* filters */}
      <div className="card space-y-3">
        <div className="grid md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input pl-9" placeholder="Search by name" value={q}
              onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)}>
            <option value="score">Sort: best score</option>
            <option value="rating">Sort: highest rating</option>
            <option value="name">Sort: name A to Z</option>
          </select>
          <label className="flex items-center gap-2 text-sm cursor-pointer">
            <input type="checkbox" checked={commonOnly} onChange={(e) => setCommonOnly(e.target.checked)} />
            Only students with common availability
          </label>
        </div>
        <FilterChips value={minScore} onChange={setMinScore} options={[
          { value: "0", label: "All scores" },
          { value: "50", label: "50% and above" },
          { value: "80", label: "80% and above" },
          { value: "100", label: "Perfect 100%" },
        ]} />
      </div>

      {msg && <p className="bg-red-100 text-red-700 p-2 rounded-xl">{msg}</p>}
      {shown.length === 0 && !msg && (
        <p className="card">No matches found. Add skills, or loosen the filters.</p>
      )}

      <div className="grid md:grid-cols-2 gap-5">
        {shown.map((m) => (
          <div key={m.userId} className="card">
            <div className="flex items-start gap-3">
              <div className="w-12 h-12 shrink-0 rounded-full bg-gradient-to-br from-indigo-500 to-fuchsia-500 text-white flex items-center justify-center text-xl font-bold shadow">
                {m.name?.[0]?.toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="text-lg font-bold">{m.name}</h3>
                <p className="text-sm text-gray-500">{m.college} {m.department && `- ${m.department}`}</p>
              </div>
              <span className={`px-3 py-1 rounded-full font-bold text-white shadow ${
                m.score >= 80 ? "bg-gradient-to-r from-emerald-500 to-green-600"
                              : "bg-gradient-to-r from-amber-400 to-orange-500"}`}>
                {m.score}%
              </span>
            </div>

            <div className="mt-3 space-y-1.5 text-sm">
              {(m.canTeachYou || []).length > 0 && (
                <p className="flex items-center gap-2 bg-emerald-50 rounded-lg px-3 py-1.5">
                  <GraduationCap className="w-4 h-4 text-emerald-600" />
                  <span><b>Can teach you:</b> {m.canTeachYou.join(", ")}</span>
                </p>
              )}
              {(m.wantsToLearnFromYou || []).length > 0 && (
                <p className="flex items-center gap-2 bg-indigo-50 rounded-lg px-3 py-1.5">
                  <Repeat className="w-4 h-4 text-indigo-600" />
                  <span><b>Wants to learn from you:</b> {m.wantsToLearnFromYou.join(", ")}</span>
                </p>
              )}
              <p className="flex items-center gap-2 bg-sky-50 rounded-lg px-3 py-1.5">
                <CalendarDays className="w-4 h-4 text-sky-600" />
                {(m.commonDays || []).length > 0 ? (
                  <span><b>Common days:</b> {m.commonDays.map(dayLabel).join(", ")} (+{m.availabilityScore})</span>
                ) : (
                  <span className="text-gray-500">No common availability yet</span>
                )}
              </p>
              <p className="flex items-center gap-2 px-1 text-gray-600">
                <Star className="w-4 h-4 text-yellow-500 fill-yellow-400" />
                {m.averageRating ? m.averageRating.toFixed(1) : "No reviews yet"}
              </p>
            </div>

            <div className="flex items-center gap-2 flex-wrap mt-4">
              <Link to={`/users/${m.userId}`} className="btn">
                View profile and book <ArrowRight className="w-4 h-4" />
              </Link>
              <ConnectButton userId={m.userId} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}