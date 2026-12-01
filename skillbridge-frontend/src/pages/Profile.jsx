import { useEffect, useState } from "react";
import api, { getError } from "../api/axios";
import AvailabilityBox from "../components/AvailabilityBox"; // NEW

const fields = [
  ["name", "Name"], ["college", "College"], ["department", "Department"],
  ["academicYear", "Academic year"], ["bio", "Bio"],
  ["github", "GitHub link"], ["linkedin", "LinkedIn link"],
];

export default function Profile() {
  const [me, setMe] = useState(null);
  const [form, setForm] = useState({});
  const [reviews, setReviews] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await api.get("/users/me");
        setMe(data);
        setForm({
          name: data.name ?? "", college: data.college ?? "", department: data.department ?? "",
          academicYear: data.academicYear ?? "", bio: data.bio ?? "",
          github: data.github ?? "", linkedin: data.linkedin ?? "",
        });
        const r = await api.get(`/reviews/user/${data.id}`);
        setReviews(r.data);
      } catch (err) {
        setMsg(getError(err));
      }
    };
    load();
  }, []);

  const save = async (e) => {
    e.preventDefault();
    try {
      const { data } = await api.put("/users/me", form);
      setMe(data);
      setMsg("Profile saved");
    } catch (err) {
      setMsg(getError(err));
    }
  };

  if (!me) return <p>{msg || "Loading..."}</p>;

  return (
    <div className="grid md:grid-cols-2 gap-5">
      <div className="card">
        <h2 className="text-xl font-bold mb-3">My Profile</h2>
        <p className="text-sm text-gray-500 mb-3">{me.email}</p>
        <div className="flex gap-3 mb-4 flex-wrap">
          <span className="bg-yellow-100 px-3 py-1 rounded-full">Credits: {me.credits}</span>
          <span className="bg-purple-100 px-3 py-1 rounded-full">Reputation: {me.reputationPoints}</span>
          <span className="bg-green-100 px-3 py-1 rounded-full">
            Rating: {me.averageRating ? me.averageRating.toFixed(1) : "No reviews"}
          </span>
        </div>
        {msg && <p className="bg-blue-100 text-blue-800 p-2 rounded mb-3">{msg}</p>}
        <form onSubmit={save} className="space-y-3">
          {fields.map(([key, label]) => (
            <div key={key}>
              <label className="text-sm font-medium">{label}</label>
              <input className="input" value={form[key]}
                onChange={(e) => setForm({ ...form, [key]: e.target.value })} />
            </div>
          ))}
          <button className="btn" type="submit">Save changes</button>
        </form>
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-3">Reviews about me</h2>
        {reviews.length === 0 && <p className="text-gray-500">No reviews yet.</p>}
        {reviews.map((r) => (
          <div key={r.id} className="border-b py-2">
            <p className="font-medium">{r.reviewerName} - {"★".repeat(r.rating)}</p>
            <p className="text-sm">{r.comment}</p>
          </div>
        ))}
      </div>

      <AvailabilityBox /> {/* NEW */}
    </div>
  );
}