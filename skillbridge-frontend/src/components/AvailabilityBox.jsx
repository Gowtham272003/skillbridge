import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import api, { getError } from "../api/axios";

const DAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const label = (d) => d[0] + d.slice(1).toLowerCase();
const hour = (h) => `${String(h).padStart(2, "0")}:00`;

export default function AvailabilityBox() {
  const [days, setDays] = useState([]);
  const [from, setFrom] = useState(9);
  const [to, setTo] = useState(17);
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api.get("/availability/me")
      .then(({ data }) => {
        setDays(data.days || []);
        if (data.fromHour != null) setFrom(data.fromHour);
        if (data.toHour != null) setTo(data.toHour);
      })
      .catch((err) => setMsg(getError(err)));
  }, []);

  const toggle = (d) =>
    setDays(days.includes(d) ? days.filter((x) => x !== d) : [...days, d]);

  const save = async () => {
    try {
      await api.put("/availability/me", { days, fromHour: Number(from), toHour: Number(to) });
      setMsg("Availability saved. It is now used in your match score.");
    } catch (err) {
      setMsg(getError(err));
    }
  };

  return (
    <div className="card md:col-span-2">
      <h2 className="text-xl font-bold mb-3 flex items-center gap-2">
        <CalendarDays className="w-5 h-5 text-indigo-600" /> My availability
      </h2>
      {msg && <p className="bg-blue-100 text-blue-800 p-2 rounded-xl mb-3">{msg}</p>}

      <div className="flex gap-2 flex-wrap mb-3">
        {DAYS.map((d) => (
          <button key={d} type="button" onClick={() => toggle(d)}
            className={`px-4 py-1.5 rounded-full text-sm font-medium border transition cursor-pointer ${
              days.includes(d)
                ? "bg-indigo-600 text-white border-indigo-600"
                : "bg-white text-gray-700 border-indigo-200 hover:bg-indigo-50"
            }`}>
            {label(d)}
          </button>
        ))}
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        <span className="text-sm">From</span>
        <select className="input max-w-28" value={from} onChange={(e) => setFrom(e.target.value)}>
          {Array.from({ length: 24 }, (_, h) => <option key={h} value={h}>{hour(h)}</option>)}
        </select>
        <span className="text-sm">to</span>
        <select className="input max-w-28" value={to} onChange={(e) => setTo(e.target.value)}>
          {Array.from({ length: 24 }, (_, h) => h + 1).map((h) => <option key={h} value={h}>{hour(h)}</option>)}
        </select>
        <button className="btn" onClick={save}>Save availability</button>
      </div>
      <p className="text-xs text-gray-500 mt-2">
        Unselect every day and save to clear your availability.
      </p>
    </div>
  );
}