import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound } from "lucide-react";
import api, { getError } from "../api/axios";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    setResult(null);
    try {
      const { data } = await api.post("/auth/forgot-password", { email });
      setResult(data);
    } catch (err) {
      setError(getError(err));
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center">
      <div className="w-full max-w-md card">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 flex items-center justify-center shadow-lg mb-3">
            <KeyRound className="w-8 h-8 text-yellow-300" />
          </div>
          <h1 className="text-2xl font-extrabold text-center bg-gradient-to-r from-indigo-700 to-fuchsia-600 bg-clip-text text-transparent">
            Forgot password
          </h1>
          <p className="text-gray-500 text-sm mt-1 text-center">Enter your email to get a reset link</p>
        </div>

        {error && <p className="bg-red-100 text-red-700 p-2 rounded-xl mb-3 text-center">{error}</p>}

        <form onSubmit={submit} className="space-y-3">
          <input className="input" type="email" placeholder="Your email" required
            value={email} onChange={(e) => setEmail(e.target.value)} />
          <button className="btn w-full" type="submit">Get reset link</button>
        </form>

        {result && (
          <div className="mt-4 p-3 bg-blue-50 rounded-xl text-sm space-y-2">
            <p>{result.message}</p>
            {result.resetToken && (
              <>
                <p className="text-xs text-gray-500">
                  Development mode: no email server is set up, so the link is shown here.
                </p>
                <Link to={`/reset-password?token=${result.resetToken}`} className="btn inline-block">
                  Open reset page
                </Link>
              </>
            )}
          </div>
        )}

        <p className="mt-5 text-sm text-center">
          <Link to="/login" className="text-indigo-600 underline">Back to login</Link>
        </p>
      </div>
    </div>
  );
}