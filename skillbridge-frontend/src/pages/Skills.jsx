import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Pencil, X } from "lucide-react";
import api, { getError } from "../api/axios";

const categories = ["Programming", "Designing", "Marketing", "Music", "Language", "Other"];
const levels = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];
const emptyForm = { name: "", category: "Programming", level: "BEGINNER", type: "OFFERED", description: "" };

export default function Skills() {
  const [mine, setMine] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [filters, setFilters] = useState({ type: "", category: "", level: "", keyword: "" });
  const [results, setResults] = useState([]);
  const [msg, setMsg] = useState("");

  const loadMine = async () => {
    try {
      const { data } = await api.get("/skills/me");
      setMine(data);
    } catch (err) {
      setMsg(getError(err));
    }
  };

  const search = async () => {
    try {
      const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
      const { data } = await api.get("/skills", { params });
      setResults(data);
    } catch (err) {
      setMsg(getError(err));
    }
  };

  useEffect(() => {
    loadMine();
    search();
    // eslint-disable-next-line
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.put(`/skills/${editingId}`, form);
        setMsg("Skill updated");
        setEditingId(null);
        setForm(emptyForm);
      } else {
        await api.post("/skills", form);
        setMsg("Skill added");
        setForm({ ...form, name: "", description: "" });
      }
      loadMine();
      search();
    } catch (err) {
      setMsg(getError(err));
    }
  };

  const startEdit = (s) => {
    setEditingId(s.id);
    setForm({
      name: s.name,
      category: s.category,
      level: s.level,
      type: s.type,
      description: s.description ?? "",
    });
    setMsg("");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  const remove = async (id) => {
    try {
      await api.delete(`/skills/${id}`);
      if (editingId === id) cancelEdit();
      loadMine();
      search();
    } catch (err) {
      setMsg(getError(err));
    }
  };

  // keep the current category selectable even if it is not in the default list
  const categoryOptions = [...new Set([form.category, ...categories])];

  return (
    <div className="space-y-5">
      {msg && <p className="bg-blue-100 text-blue-800 p-2 rounded">{msg}</p>}

      <div className="card">
        <h2 className="text-xl font-bold mb-3">{editingId ? "Edit skill" : "Add a skill"}</h2>
        <form onSubmit={submit} className="grid md:grid-cols-5 gap-3">
          <input className="input md:col-span-2" placeholder="Skill name (e.g. Java)" required
            value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select className="input" value={form.category}
            onChange={(e) => setForm({ ...form, category: e.target.value })}>
            {categoryOptions.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="input" value={form.level}
            onChange={(e) => setForm({ ...form, level: e.target.value })}>
            {levels.map((l) => <option key={l}>{l}</option>)}
          </select>
          <select className="input" value={form.type}
            onChange={(e) => setForm({ ...form, type: e.target.value })}>
            <option value="OFFERED">I can teach</option>
            <option value="WANTED">I want to learn</option>
          </select>
          <input className="input md:col-span-3" placeholder="Description (optional)"
            value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <button className="btn md:col-span-1" type="submit">{editingId ? "Update" : "Add"}</button>
          {editingId ? (
            <button type="button" className="btn-gray flex items-center justify-center gap-1" onClick={cancelEdit}>
              <X className="w-4 h-4" /> Cancel
            </button>
          ) : <span />}
        </form>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-3">My skills</h2>
        {mine.length === 0 && <p className="text-gray-500">You have not added any skills.</p>}
        {mine.map((s) => (
          <div key={s.id}
            className={`flex items-center justify-between border-b py-2 ${editingId === s.id ? "bg-indigo-50 rounded-lg px-2" : ""}`}>
            <div>
              <span className="font-medium">{s.name}</span>{" "}
              <span className={`text-xs px-2 py-0.5 rounded-full ${s.type === "OFFERED" ? "bg-green-100" : "bg-orange-100"}`}>
                {s.type === "OFFERED" ? "Teaching" : "Learning"}
              </span>
              <p className="text-sm text-gray-500">{s.category} - {s.level} {s.description && `- ${s.description}`}</p>
            </div>
            <div className="flex gap-2">
              <button className="btn-gray flex items-center gap-1" onClick={() => startEdit(s)}>
                <Pencil className="w-4 h-4" /> Edit
              </button>
              <button className="btn-red" onClick={() => remove(s.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-3">Browse all skills</h2>
        <div className="grid md:grid-cols-5 gap-3 mb-3">
          <input className="input" placeholder="Search name" value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })} />
          <select className="input" value={filters.type}
            onChange={(e) => setFilters({ ...filters, type: e.target.value })}>
            <option value="">All types</option>
            <option value="OFFERED">Offered</option>
            <option value="WANTED">Wanted</option>
          </select>
          <select className="input" value={filters.category}
            onChange={(e) => setFilters({ ...filters, category: e.target.value })}>
            <option value="">All categories</option>
            {categories.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select className="input" value={filters.level}
            onChange={(e) => setFilters({ ...filters, level: e.target.value })}>
            <option value="">All levels</option>
            {levels.map((l) => <option key={l}>{l}</option>)}
          </select>
          <button className="btn" onClick={search}>Search</button>
        </div>
        {results.map((s) => (
          <div key={s.id} className="border-b py-2">
            <span className="font-medium">{s.name}</span>{" "}
            <span className="text-xs bg-gray-100 px-2 py-0.5 rounded-full">{s.type}</span>
            <p className="text-sm text-gray-500">
              {s.category} - {s.level} - by{" "}
              <Link className="text-indigo-600 underline" to={`/users/${s.userId}`}>{s.userName}</Link>
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}