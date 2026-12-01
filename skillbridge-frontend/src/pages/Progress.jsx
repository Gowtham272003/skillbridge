import { useEffect, useState } from "react";
import {
  Target, Plus, Trash2, CheckCircle2, Circle, GraduationCap,
  Clock, Gift, TrendingUp, X,
} from "lucide-react";
import api, { getError } from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Progress() {
  const { user } = useAuth();
  const [goals, setGoals] = useState([]);
  const [summary, setSummary] = useState(null);
  const [history, setHistory] = useState([]);
  const [form, setForm] = useState({ title: "", skillName: "", targetDate: "" });
  const [newMs, setNewMs] = useState({});
  const [msg, setMsg] = useState("");

  const load = async () => {
    try {
      const [g, s, b] = await Promise.all([
        api.get("/progress/goals"),
        api.get("/progress/summary"),
        api.get("/bookings"),
      ]);
      setGoals(g.data);
      setSummary(s.data);
      setHistory(b.data.filter((x) => x.status === "COMPLETED" && x.learnerId === user.userId));
    } catch (err) {
      setMsg(getError(err));
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line
  }, []);

  const addGoal = async (e) => {
    e.preventDefault();
    try {
      await api.post("/progress/goals", { ...form, targetDate: form.targetDate || null });
      setForm({ title: "", skillName: "", targetDate: "" });
      setMsg("Goal added. Add at least 3 milestones to earn bonus credits.");
      load();
    } catch (err) {
      setMsg(getError(err));
    }
  };

  const deleteGoal = async (id) => {
    try {
      await api.delete(`/progress/goals/${id}`);
      load();
    } catch (err) {
      setMsg(getError(err));
    }
  };

  const addMilestone = async (goalId) => {
    const title = (newMs[goalId] || "").trim();
    if (!title) return;
    try {
      await api.post(`/progress/goals/${goalId}/milestones`, { title });
      setNewMs({ ...newMs, [goalId]: "" });
      load();
    } catch (err) {
      setMsg(getError(err));
    }
  };

  const toggle = async (milestoneId) => {
    try {
      const { data } = await api.put(`/progress/milestones/${milestoneId}/toggle`);
      const before = goals.find((g) => g.id === data.id);
      if (data.rewarded && before && !before.rewarded) {
        setMsg("Goal completed! You earned 3 bonus credits.");
      }
      load();
    } catch (err) {
      setMsg(getError(err));
    }
  };

  const deleteMilestone = async (id) => {
    try {
      await api.delete(`/progress/milestones/${id}`);
      load();
    } catch (err) {
      setMsg(getError(err));
    }
  };

  const stats = summary
    ? [
        { label: "Sessions learned", value: summary.sessionsLearned, icon: GraduationCap, color: "from-indigo-500 to-purple-500" },
        { label: "Sessions taught", value: summary.sessionsTaught, icon: Target, color: "from-emerald-500 to-green-600" },
        { label: "Hours learned", value: summary.hoursLearned, icon: Clock, color: "from-amber-400 to-orange-500" },
        { label: "Hours taught", value: summary.hoursTaught, icon: Clock, color: "from-fuchsia-500 to-pink-500" },
      ]
    : [];

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold flex items-center gap-2 bg-gradient-to-r from-indigo-700 to-fuchsia-600 bg-clip-text text-transparent">
        <TrendingUp className="w-7 h-7 text-fuchsia-600" /> Learning progress
      </h1>

      {msg && <p className="bg-blue-100 text-blue-800 p-2 rounded-xl">{msg}</p>}

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className={`rounded-2xl p-4 text-white shadow-lg bg-gradient-to-br ${color}`}>
            <Icon className="w-6 h-6 opacity-90" />
            <p className="text-3xl font-bold mt-1">{value}</p>
            <p className="text-sm opacity-90">{label}</p>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
          <Target className="w-5 h-5 text-indigo-600" /> Set a learning goal
        </h2>
        <form onSubmit={addGoal} className="grid md:grid-cols-4 gap-3">
          <input className="input md:col-span-2" placeholder="Goal (e.g. Learn Figma basics)" required
            value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
          <input className="input" placeholder="Skill (optional)"
            value={form.skillName} onChange={(e) => setForm({ ...form, skillName: e.target.value })} />
          <input className="input" type="date" value={form.targetDate}
            onChange={(e) => setForm({ ...form, targetDate: e.target.value })} />
          <button className="btn md:col-span-4 flex items-center justify-center gap-2" type="submit">
            <Plus className="w-4 h-4" /> Add goal
          </button>
        </form>
      </div>

      {goals.length === 0 && <p className="card">No goals yet. Create your first goal above.</p>}

      {goals.map((g) => (
        <div key={g.id} className="card">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 className="text-lg font-bold">{g.title}</h3>
              <p className="text-sm text-gray-500">
                {g.skillName && `${g.skillName} - `}
                {g.targetDate ? `Target: ${g.targetDate}` : "No target date"}
              </p>
            </div>
            <div className="flex items-center gap-2">
              {g.rewarded && (
                <span className="flex items-center gap-1 text-xs bg-yellow-100 text-yellow-800 px-2 py-1 rounded-full">
                  <Gift className="w-3 h-3" /> Bonus earned
                </span>
              )}
              <button className="btn-red" onClick={() => deleteGoal(g.id)}>
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="mt-3">
            <div className="flex justify-between text-sm mb-1">
              <span>Progress</span>
              <span className="font-semibold">{g.progress}%</span>
            </div>
            <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-indigo-500 to-fuchsia-500 transition-all duration-500"
                style={{ width: `${g.progress}%` }} />
            </div>
          </div>

          <div className="mt-3 space-y-1">
            {g.milestones.map((m) => (
              <div key={m.id} className="flex items-center gap-2 py-1">
                <button onClick={() => toggle(m.id)} className="cursor-pointer">
                  {m.completed
                    ? <CheckCircle2 className="w-5 h-5 text-green-600" />
                    : <Circle className="w-5 h-5 text-gray-400" />}
                </button>
                <span className={m.completed ? "line-through text-gray-400" : ""}>{m.title}</span>
                <button className="ml-auto text-gray-400 hover:text-red-500 cursor-pointer"
                  onClick={() => deleteMilestone(m.id)}>
                  <X className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>

          <div className="flex gap-2 mt-3">
            <input className="input" placeholder="Add a milestone (e.g. Finish wireframes)"
              value={newMs[g.id] || ""}
              onChange={(e) => setNewMs({ ...newMs, [g.id]: e.target.value })}
              onKeyDown={(e) => e.key === "Enter" && addMilestone(g.id)} />
            <button className="btn-gray" onClick={() => addMilestone(g.id)}>Add</button>
          </div>
          {!g.rewarded && (
            <p className="text-xs text-gray-500 mt-2">
              Finish all milestones (at least 3) to earn 3 bonus credits.
            </p>
          )}
        </div>
      ))}

      <div className="card">
        <h2 className="text-xl font-bold mb-3">Learning history</h2>
        {history.length === 0 && <p className="text-gray-500">No completed sessions yet.</p>}
        {history.map((h) => (
          <div key={h.id} className="flex justify-between border-b py-2 text-sm">
            <span><b>{h.skillName}</b> with {h.teacherName}</span>
            <span className="text-gray-500">{new Date(h.sessionDate).toLocaleDateString()}</span>
          </div>
        ))}
      </div>
    </div>
  );
}