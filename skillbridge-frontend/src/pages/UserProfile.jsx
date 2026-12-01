import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import api, { getError } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import SlotPicker from "../components/SlotPicker";
import ConnectButton from "../components/ConnectButton"; // NEW

export default function UserProfile() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [u, setU] = useState(null);
  const [skills, setSkills] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [picked, setPicked] = useState({});
  const [msg, setMsg] = useState("");

  useEffect(() => {
    const load = async () => {
      try {
        const [p, s, r] = await Promise.all([
          api.get(`/users/${id}`),
          api.get(`/skills/user/${id}`),
          api.get(`/reviews/user/${id}`),
        ]);
        setU(p.data);
        setSkills(s.data);
        setReviews(r.data);
      } catch (err) {
        setMsg(getError(err));
      }
    };
    load();
  }, [id]);

  const book = async (skillId) => {
    const d = picked[skillId];
    if (!d) return setMsg("Please pick a date and a time slot first");
    try {
      await api.post("/bookings", { skillId, sessionDate: d });
      navigate("/bookings");
    } catch (err) {
      setMsg(getError(err));
    }
  };

  if (!u) return <p>{msg || "Loading..."}</p>;
  const isMe = Number(id) === user.userId;

  return (
    <div className="space-y-5">
      {msg && <p className="bg-red-100 text-red-700 p-2 rounded-xl">{msg}</p>}

      <div className="card">
        <h1 className="text-2xl font-bold">{u.name}</h1>
        <p className="text-gray-500">{u.college} {u.department && `- ${u.department}`} {u.academicYear && `- ${u.academicYear} year`}</p>
        {u.bio && <p className="mt-2">{u.bio}</p>}
        <div className="flex gap-3 mt-3 flex-wrap">
          <span className="bg-purple-100 px-3 py-1 rounded-full">Reputation: {u.reputationPoints}</span>
          <span className="bg-green-100 px-3 py-1 rounded-full">
            Rating: {u.averageRating ? u.averageRating.toFixed(1) : "No reviews"}
          </span>
        </div>
        <div className="mt-3 space-x-4 text-sm">
          {u.github && <a className="text-indigo-600 underline" href={u.github} target="_blank" rel="noreferrer">GitHub</a>}
          {u.linkedin && <a className="text-indigo-600 underline" href={u.linkedin} target="_blank" rel="noreferrer">LinkedIn</a>}
        </div>
        {!isMe && <div className="mt-4"><ConnectButton userId={Number(id)} /></div>} {/* NEW */}
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-3">Skills</h2>
        {skills.length === 0 && <p className="text-gray-500">No skills added.</p>}
        {skills.map((s) => (
          <div key={s.id} className="border-b py-3">
            <span className="font-medium">{s.name}</span>{" "}
            <span className={`text-xs px-2 py-0.5 rounded-full ${s.type === "OFFERED" ? "bg-green-100" : "bg-orange-100"}`}>
              {s.type === "OFFERED" ? "Teaching" : "Learning"}
            </span>
            <p className="text-sm text-gray-500">{s.category} - {s.level} {s.description && `- ${s.description}`}</p>

            {s.type === "OFFERED" && !isMe && (
              <div className="mt-3 space-y-2">
                <SlotPicker teacherId={Number(id)} value={picked[s.id] || ""}
                  onChange={(v) => setPicked({ ...picked, [s.id]: v })} />
                <button className="btn" onClick={() => book(s.id)}>Book session (5 credits)</button>
              </div>
            )}
          </div>
        ))}
      </div>

      <div className="card">
        <h2 className="text-xl font-bold mb-3">Reviews</h2>
        {reviews.length === 0 && <p className="text-gray-500">No reviews yet.</p>}
        {reviews.map((r) => (
          <div key={r.id} className="border-b py-2">
            <p className="font-medium">{r.reviewerName} - {"★".repeat(r.rating)}</p>
            <p className="text-sm">{r.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}