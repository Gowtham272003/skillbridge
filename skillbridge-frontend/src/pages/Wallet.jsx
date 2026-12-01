import { useEffect, useState } from "react";
import { Wallet as WalletIcon, TrendingUp, TrendingDown } from "lucide-react";
import api, { getError } from "../api/axios";
import FilterChips from "../components/FilterChips";

export default function Wallet() {
  const [wallet, setWallet] = useState(null);
  const [msg, setMsg] = useState("");
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    api.get("/wallet")
      .then(({ data }) => setWallet(data))
      .catch((err) => setMsg(getError(err)));
  }, []);

  if (!wallet) return <p>{msg || "Loading..."}</p>;

  const tx = wallet.transactions;
  const earned = tx.filter((t) => t.amount > 0).reduce((s, t) => s + t.amount, 0);
  const spent = tx.filter((t) => t.amount < 0).reduce((s, t) => s + t.amount, 0);
  const shown = tx.filter((t) =>
    filter === "ALL" || (filter === "EARNED" ? t.amount > 0 : t.amount < 0));

  return (
    <div className="space-y-5">
      <h1 className="page-title"><WalletIcon className="w-7 h-7 text-fuchsia-600" /> My wallet</h1>

      <div className="grid md:grid-cols-3 gap-4">
        <div className="card text-center">
          <p className="text-gray-500">Available balance</p>
          <p className="text-5xl font-bold text-indigo-700">{wallet.balance}</p>
          <p className="text-gray-500">credits</p>
        </div>
        <div className="card text-center">
          <TrendingUp className="w-6 h-6 text-green-600 mx-auto" />
          <p className="text-3xl font-bold text-green-600">+{earned}</p>
          <p className="text-gray-500">total earned</p>
        </div>
        <div className="card text-center">
          <TrendingDown className="w-6 h-6 text-red-600 mx-auto" />
          <p className="text-3xl font-bold text-red-600">{spent}</p>
          <p className="text-gray-500">total spent</p>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between flex-wrap gap-2 mb-3">
          <h2 className="text-xl font-bold">Transaction history</h2>
          <FilterChips value={filter} onChange={setFilter} options={[
            { value: "ALL", label: "All", count: tx.length },
            { value: "EARNED", label: "Earned" },
            { value: "SPENT", label: "Spent" },
          ]} />
        </div>
        {shown.length === 0 && <p className="text-gray-500">No transactions.</p>}
        {shown.map((t) => (
          <div key={t.id} className="flex justify-between border-b py-2">
            <div>
              <p>{t.description}</p>
              <p className="text-xs text-gray-400">{new Date(t.createdAt).toLocaleString()}</p>
            </div>
            <span className={`font-bold ${t.amount >= 0 ? "text-green-600" : "text-red-600"}`}>
              {t.amount > 0 ? `+${t.amount}` : t.amount}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}