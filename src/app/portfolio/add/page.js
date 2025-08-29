"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AddTransaction() {
  const [chain, setChain] = useState("bsc");
  const [token, setToken] = useState("");
  const [amount, setAmount] = useState("");
  const [buyPrice, setBuyPrice] = useState("");
  const router = useRouter();

  const handleSubmit = (e) => {
    e.preventDefault();
    const newTx = {
      id: Date.now(),
      chain,
      token,
      amount: parseFloat(amount),
      buyPrice: parseFloat(buyPrice),
      time: new Date().toISOString(),
    };
    const existing = JSON.parse(localStorage.getItem("transactions") || "[]");
    existing.push(newTx);
    localStorage.setItem("transactions", JSON.stringify(existing));
    alert("✅ Đã thêm giao dịch!");
    setChain("bsc");
    setToken("");
    setAmount("");
    setBuyPrice("");
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-lg p-8 w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6 text-gray-800 text-center">➕ Thêm giao dịch</h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Chain Dropdown */}
          <div>
            <label className="block text-gray-700 font-medium mb-1">Chain</label>
            <select
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={chain}
              onChange={(e) => setChain(e.target.value)}
            >
              <option value="bsc">BNB</option>
              <option value="solana">SOL</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1">Token Address</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              required
              placeholder="0x123abc..."
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1">Số tiền ($)</label>
            <input
              type="number"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              placeholder="100"
              min="0"
              step="any"
            />
          </div>

          <div>
            <label className="block text-gray-700 font-medium mb-1">Giá lúc mua ($)</label>
            <input
              type="number"
              className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={buyPrice}
              onChange={(e) => setBuyPrice(e.target.value)}
              required
              placeholder="0.123"
              min="0"
              step="any"
            />
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 text-white font-semibold py-2 rounded-lg hover:bg-blue-700 transition-colors"
          >
            Lưu giao dịch
          </button>

          <button
            type="button"
            onClick={() => router.push("/")}
            className="w-full mt-2 bg-gray-200 text-gray-800 font-semibold py-2 rounded-lg hover:bg-gray-300 transition-colors"
          >
            ← Quay về trang chủ
          </button>
        </form>
      </div>
    </div>
  );
}
