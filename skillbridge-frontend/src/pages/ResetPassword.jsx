import { useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Lock, Eye, EyeOff } from "lucide-react";
import api, { getError } from "../api/axios";

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const navigate = useNavigate();

  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    if (password !== confirm) return setError("Passwords do not match");
    try {
      await api.post("/auth/reset-password", { token, newPassword: password });
      setDone(true);
      setTimeout(() => navigate("/login"), 2000);
    } catch (err) {
      setError(getError(err));
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center">
      <div className="w-full max-w-md card">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 flex items-center justify-center shadow-lg mb-3">
            <Lock className="w-8 h-8 text-yellow-300" />
          </div>
          <h1 className="text-2xl font-extrabold text-center bg-gradient-to-r from-indigo-700 to-fuchsia-600 bg-clip-text text-transparent">
            Set a new password
          </h1>
        </div>

        {!token && <p className="bg-red-100 text-red-700 p-2 rounded-xl mb-3 text-center">Reset link is missing a token.</p>}
        {error && <p className="bg-red-100 text-red-700 p-2 rounded-xl mb-3 text-center">{error}</p>}
        {done && <p className="bg-green-100 text-green-700 p-2 rounded-xl mb-3 text-center">Password changed. Redirecting to login...</p>}

        <form onSubmit={submit} className="space-y-3">
          <div className="relative">
            <input className="input pr-11" type={show ? "text" : "password"} placeholder="New password (min 6)"
              required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
            <button type="button" onClick={() => setShow(!show)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-indigo-600 cursor-pointer">
              {show ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>
          <input className="input" type={show ? "text" : "password"} placeholder="Confirm new password"
            required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          <button className="btn w-full" type="submit" disabled={!token || done}>Change password</button>
        </form>

        <p className="mt-5 text-sm text-center">
          <Link to="/login" className="text-indigo-600 underline">Back to login</Link>
        </p>
      </div>
    </div>
  );
}