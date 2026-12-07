import { useEffect, useMemo, useState } from "react";
import { CalendarClock, CalendarCheck, Search } from "lucide-react";
import api, { getError } from "../api/axios";
import { useAuth } from "../context/AuthContext";
import SlotPicker from "../components/SlotPicker";
import FilterChips from "../components/FilterChips";

const statusColor = {
  PENDING: "bg-yellow-100 text-yellow-800",
  ACCEPTED: "bg-blue-100 text-blue-800",
  REJECTED: "bg-red-100 text-red-800",
  COMPLETED: "bg-green-100 text-green-800",
  CANCELLED: "bg-gray-200 text-gray-700",
};

function ReviewBox({ bookingId }) {
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [msg, setMsg] = useState("");

  const send = async () => {
    try {
      await api.post("/reviews", { bookingId, rating: Number(rating), comment });
      setMsg("Review submitted");
      setOpen(false);
    } catch (err) {
      setMsg(getError(err));
    }
  };

  return (
    <div className="mt-2">
      {!open && <button className="btn-gray" onClick={() => setOpen(true)}>Write review</button>}
      {open && (
        <div className="flex gap-2 flex-wrap items-center">
          <select className="input max-w-24" value={rating} onChange={(e) => setRating(e.target.value)}>
            {[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} star</option>)}
          </select>
          <input className="input max-w-sm" placeholder="Your feedback" value={comment}
            onChange={(e) => setComment(e.target.value)} />
          <button className="btn" onClick={send}>Submit</button>
        </div>
      )}
      {msg && <p className="text-sm mt-1 text-blue-700">{msg}</p>}
    </div>
  );
}

function MeetingBox({ booking, isTeacher, onSaved }) {
  const [link, setLink] = useState("");
  const [msg, setMsg] = useState("");

  const joinUrl = booking.meetingLink || `https://meet.jit.si/SkillBridge-${booking.sessionCode}`;

  const save = async () => {
    try {
      await api.put(`/bookings/${booking.id}/link`, { link });
      setLink("");
      setMsg("Link saved");
      onSaved();
    } catch (err) {
      setMsg(getError(err));
    }
  };

  return (
    <div className="mt-3 p-3 bg-indigo-50 rounded-lg">
      <a className="btn" href={joinUrl} target="_blank" rel="noreferrer">Join video session</a>
      <span className="text-xs text-gray-500 ml-2">
        {booking.meetingLink ? "Teacher's link" : "Default Jitsi room"}
      </span>
      {isTeacher && (
        <div className="flex gap-2 mt-2 flex-wrap">
          <input className="input max-w-md" placeholder="Paste your Zoom / Google Meet link (https://...)"
            value={link} onChange={(e) => setLink(e.target.value)} />
          <button className="btn-gray" onClick={save}>Save link</button>
        </div>
      )}
      {msg && <p className="text-sm mt-1 text-blue-700">{msg}</p>}
    </div>
  );
}

function RescheduleBox({ booking, onDone, onMessage }) {
  const [open, setOpen] = useState(false);
  const [slot, setSlot] = useState("");

  const confirm = async () => {
    if (!slot) return onMessage("Pick a new time slot first");
    try {
      await api.put(`/bookings/${booking.id}/reschedule`, { newDate: slot });
      onMessage("Rescheduled. Waiting for the teacher to accept the new time.");
      setOpen(false);
      setSlot("");
      onDone();
    } catch (err) {
      onMessage(getError(err));
    }
  };

  if (!open) {
    return (
      <button className="btn-gray" onClick={() => setOpen(true)}>
        <CalendarClock className="w-4 h-4" /> Reschedule
      </button>
    );
  }

  return (
    <div className="w-full mt-2 p-3 bg-white/70 rounded-xl border border-indigo-100 space-y-2">
      <p className="text-sm font-medium">Choose a new time</p>
      <SlotPicker teacherId={booking.teacherId} excludeBookingId={booking.id}
        value={slot} onChange={setSlot} />
      <div className="flex gap-2">
        <button className="btn" onClick={confirm}>Confirm new time</button>
        <button className="btn-gray" onClick={() => setOpen(false)}>Close</button>
      </div>
    </div>
  );
}

export default function Bookings() {
  const { user } = useAuth();
  const [bookings, setBookings] = useState([]);
  const [msg, setMsg] = useState("");
  const [status, setStatus] = useState("ALL");
  const [role, setRole] = useState("ALL");
  const [q, setQ] = useState("");

  const load = async () => {
    try {
      const { data } = await api.get("/bookings");
      setBookings(data);
    } catch (err) {
      setMsg(getError(err));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const act = async (id, action) => {
    try {
      await api.put(`/bookings/${id}/${action}`);
      setMsg(`Booking ${action} successful`);
      load();
    } catch (err) {
      setMsg(getError(err));
    }
  };

  const statusOptions = useMemo(() => {
    const count = (s) => bookings.filter((b) => b.status === s).length;
    return [
      { value: "ALL", label: "All", count: bookings.length },
      { value: "PENDING", label: "Pending", count: count("PENDING") },
      { value: "ACCEPTED", label: "Accepted", count: count("ACCEPTED") },
      { value: "COMPLETED", label: "Completed", count: count("COMPLETED") },
      { value: "REJECTED", label: "Rejected", count: count("REJECTED") },
      { value: "CANCELLED", label: "Cancelled", count: count("CANCELLED") },
    ];
  }, [bookings]);

  const shown = bookings.filter((b) => {
    if (status !== "ALL" && b.status !== status) return false;
    if (role === "LEARNER" && b.learnerId !== user.userId) return false;
    if (role === "TEACHER" && b.teacherId !== user.userId) return false;
    const t = q.trim().toLowerCase();
    if (!t) return true;
    return [b.skillName, b.learnerName, b.teacherName, b.sessionCode]
      .some((v) => v && v.toLowerCase().includes(t));
  });

  return (
    <div className="space-y-4">
      <h1 className="page-title"><CalendarCheck className="w-7 h-7 text-fuchsia-600" /> My bookings</h1>

      <div className="card space-y-3">
        <div className="grid md:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input className="input pl-9" placeholder="Search skill, name or session ID" value={q}
              onChange={(e) => setQ(e.target.value)} />
          </div>
          <select className="input" value={role} onChange={(e) => setRole(e.target.value)}>
            <option value="ALL">All my sessions</option>
            <option value="LEARNER">Where I am the learner</option>
            <option value="TEACHER">Where I am the teacher</option>
          </select>
        </div>
        <FilterChips options={statusOptions} value={status} onChange={setStatus} />
      </div>

      {msg && <p className="bg-blue-100 text-blue-800 p-2 rounded-xl">{msg}</p>}
      {shown.length === 0 && <p className="card">No bookings match these filters.</p>}

      <div className="space-y-3">
        {shown.map((b) => {
          const isTeacher = b.teacherId === user.userId;
          const isLearner = b.learnerId === user.userId;
          return (
            <div key={b.id} className="card">
              <div className="flex justify-between flex-wrap gap-2">
                <div>
                  <h3 className="font-bold text-lg">{b.skillName}</h3>
                  <p className="text-sm text-gray-500">
                    Learner: {b.learnerName} | Teacher: {b.teacherName}
                  </p>
                  <p className="text-sm">{new Date(b.sessionDate).toLocaleString()} | {b.credits} credits</p>
                  <p className="text-xs text-gray-400">Session ID: {b.sessionCode}</p>
                </div>
                <span className={`h-fit px-3 py-1 rounded-full text-sm font-medium ${statusColor[b.status]}`}>
                  {b.status}
                </span>
              </div>

              <div className="flex gap-2 mt-3 flex-wrap items-start">
                {isTeacher && b.status === "PENDING" && (
                  <>
                    <button className="btn-green" onClick={() => act(b.id, "accept")}>Accept</button>
                    <button className="btn-red" onClick={() => act(b.id, "reject")}>Reject</button>
                  </>
                )}
                {isLearner && b.status === "ACCEPTED" && (
                  <button className="btn-green" onClick={() => act(b.id, "complete")}>Mark completed</button>
                )}
                {isLearner && (b.status === "PENDING" || b.status === "ACCEPTED") && (
                  <RescheduleBox booking={b} onDone={load} onMessage={setMsg} />
                )}
                {(b.status === "PENDING" || b.status === "ACCEPTED") && (
                  <button className="btn-gray" onClick={() => act(b.id, "cancel")}>Cancel</button>
                )}
              </div>

              {b.status === "ACCEPTED" && (
                <MeetingBox booking={b} isTeacher={isTeacher} onSaved={load} />
              )}

              {b.status === "COMPLETED" && <ReviewBox bookingId={b.id} />}
            </div>
          );
        })}
      </div>
    </div>
  );
}