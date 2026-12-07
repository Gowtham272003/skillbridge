import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck, Eye, EyeOff } from "lucide-react";
import api, { getError } from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function AdminLogin() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/admin-login", form);
      login(data);
      navigate("/admin");
    } catch (err) {
      setError(getError(err));
    }
  };

  // dark fields, clearly visible on the picture
  const field =
    "w-full rounded-xl px-4 py-3 bg-slate-900/85 text-white placeholder-slate-300 " +
    "border border-slate-600 focus:outline-none focus:ring-2 focus:ring-fuchsia-400";

  return (
    <>
      {/* full-screen background picture (file in public/) */}
      <div
        className="fixed inset-0 -z-10 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/admin-bg.jpg')" }}
      />
      {/* light veil so the text stays readable */}
      <div className="fixed inset-0 -z-10 bg-white/25" />

      <div className="min-h-[85vh] flex items-center justify-center">
        {/* plain wrapper: no card, no border, no shadow, no background */}
        <div className="w-full max-w-sm px-2">
          <div className="flex flex-col items-center mb-6">
            <div className="w-14 h-14 rounded-2xl bg-slate-900/85 flex items-center justify-center shadow-lg mb-3">
              <ShieldCheck className="w-8 h-8 text-emerald-300" />
            </div>
            <h1 className="text-3xl font-extrabold text-center text-slate-900 drop-shadow">
              Admin Login
            </h1>
            <p className="text-slate-800 font-medium text-sm mt-1">SkillBridge administration</p>
          </div>

          {error && (
            <p className="bg-red-100 text-red-700 p-2 rounded-xl mb-3 text-center">{error}</p>
          )}

          <form onSubmit={submit} className="space-y-3">
            <input className={field} type="email" placeholder="Admin email" required
              value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />

            <div className="relative">
              <input className={field + " pr-11"} type={showPassword ? "text" : "password"}
                placeholder="Password" required
                value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
              <button type="button" onClick={() => setShowPassword(!showPassword)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-300 hover:text-white cursor-pointer">
                {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
              </button>
            </div>

            <button className="btn w-full" type="submit">Login as admin</button>
          </form>

          <p className="mt-5 text-sm text-center">
            <Link to="/login" className="font-bold text-slate-900 underline">Back to student login</Link>
          </p>
        </div>
      </div>
    </>
  );
}