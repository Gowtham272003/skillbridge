import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import api, { getError } from "../api/axios";

const today = () => new Date().toLocaleDateString("en-CA"); // YYYY-MM-DD

export default function SlotPicker({ teacherId, excludeBookingId, value, onChange }) {
  const [date, setDate] = useState(today());
  const [slots, setSlots] = useState([]);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    if (!date) return;
    const params = { teacherId, date };
    if (excludeBookingId) params.excludeBookingId = excludeBookingId;
    api.get("/bookings/slots", { params })
      .then(({ data }) => { setSlots(data); setMsg(""); })
      .catch((err) => setMsg(getError(err)));
  }, [teacherId, date, excludeBookingId]);

  const changeDate = (e) => {
    setDate(e.target.value);
    onChange("");
  };

  const label = (iso) =>
    new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 flex-wrap">
        <Clock className="w-4 h-4 text-indigo-600" />
        <input type="date" className="input max-w-xs" min={today()} value={date} onChange={changeDate} />
      </div>
      {msg && <p className="text-sm text-red-600">{msg}</p>}
      <div className="flex gap-2 flex-wrap">
        {slots.map((s) => (
          <button key={s.start} type="button" disabled={!s.available}
            onClick={() => onChange(s.start)}
            className={`px-3 py-1.5 rounded-xl text-sm border transition ${
              value === s.start
                ? "bg-indigo-600 text-white border-indigo-600"
                : s.available
                ? "bg-white hover:bg-indigo-50 border-indigo-200 cursor-pointer"
                : "bg-gray-100 text-gray-400 border-gray-200 line-through cursor-not-allowed"
            }`}>
            {label(s.start)}
          </button>
        ))}
      </div>
      <p className="text-xs text-gray-500">Greyed slots are in the past or already taken.</p>
    </div>
  );
}