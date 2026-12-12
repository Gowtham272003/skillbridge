
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import api, { getError } from "../api/axios";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/login", form);
      login(data);
      navigate(data.role === "ADMIN" ? "/admin" : "/matches");
    } catch (err) {
      setError(getError(err));
    }
  };

  // dark, solid-looking fields so they are clearly visible on the picture
  const field =
    "w-full rounded-xl px-4 py-3 bg-slate-900/85 text-white placeholder-slate-300 " +
    "border border-slate-600 focus:outline-none focus:ring-2 focus:ring-fuchsia-400";

  return (
    <>
      {/* full-screen background image */}
      <div
        className="fixed inset-0 -z-10 bg-cover bg-no-repeat"
        style={{
          backgroundImage: "url('/SkillBridge.png')",
          backgroundPosition: "60% center", // NEW: keeps the people and bridge visible on phones
        }}
      />

      {/* items-end + pb pushes the form down, below the logo */}
      <div className="min-h-[88vh] flex items-end justify-center pb-6 px-3"> {/* NEW: px-3 */}
        <div className="w-full max-w-sm px-2">
          {error && (
            <p className="bg-red-100 text-red-700 p-2 rounded-xl mb-3 text-center">{error}</p>
          )}

          <form onSubmit={submit} className="space-y-3">
            <input className={field} type="email" placeholder="Email" required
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

            <div className="text-right">
              <Link to="/forgot-password"
                className="text-sm font-bold text-slate-900 underline">
                Forgot password?
              </Link>
            </div>

            <button className="btn w-full" type="submit">Login</button>
          </form>

          <p className="mt-4 text-sm text-center font-bold text-slate-900">
            New here?{" "}
            <Link to="/register" className="text-indigo-900 underline">Create an account</Link>
          </p>
          <p className="mt-1 text-sm text-center">
            <Link to="/admin-login" className="font-bold text-slate-900 underline">Admin login</Link>
          </p>
        </div>
      </div>
    </>
  );
}