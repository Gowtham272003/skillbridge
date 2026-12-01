
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Zap } from "lucide-react";
import api, { getError } from "../api/axios";
import { useAuth } from "../context/AuthContext";

const fields = [
  { name: "name", label: "Full name", type: "text", required: true },
  { name: "email", label: "Email", type: "email", required: true },
  { name: "password", label: "Password (min 6 characters)", type: "password", required: true },
  { name: "college", label: "College", type: "text" },
  { name: "department", label: "Department", type: "text" },
  { name: "academicYear", label: "Academic year (e.g. 3rd)", type: "text" },
];

export default function Register() {
  const [form, setForm] = useState({
    name: "", email: "", password: "", college: "", department: "", academicYear: "",
  });
  const [error, setError] = useState("");
  const { login } = useAuth();
  const navigate = useNavigate();

  const submit = async (e) => {
    e.preventDefault();
    setError("");
    try {
      const { data } = await api.post("/auth/register", form);
      login(data);
      navigate("/profile");
    } catch (err) {
      setError(getError(err));
    }
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center">
      <div className="w-full max-w-md card">
        <div className="flex flex-col items-center mb-6">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-indigo-600 to-fuchsia-600 flex items-center justify-center shadow-lg mb-3">
            <Zap className="w-8 h-8 text-yellow-300" />
          </div>
          <h1 className="text-3xl font-extrabold text-center bg-gradient-to-r from-indigo-700 to-fuchsia-600 bg-clip-text text-transparent">
            SkillBridge
          </h1>
          <p className="text-gray-500 text-sm mt-1">Create your account</p>
        </div>

        {error && (
          <p className="bg-red-100 text-red-700 p-2 rounded-xl mb-3 text-center">{error}</p>
        )}

        <form onSubmit={submit} className="space-y-3">
          {fields.map((f) => (
            <input key={f.name} className="input" type={f.type} placeholder={f.label}
              required={f.required} value={form[f.name]}
              onChange={(e) => setForm({ ...form, [f.name]: e.target.value })} />
          ))}
          <button className="btn w-full" type="submit">Register (get 10 free credits)</button>
        </form>

        <p className="mt-5 text-sm text-center">
          Already registered?{" "}
          <Link to="/login" className="text-indigo-600 underline">Login</Link>
        </p>
      </div>
    </div>
  );
}