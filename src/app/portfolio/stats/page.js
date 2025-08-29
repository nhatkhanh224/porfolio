"use client";
import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/navigation";

export default function Stats() {
  const [transactions, setTransactions] = useState([]);
  const [prices, setPrices] = useState({});
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const router = useRouter();

  // Load transactions
  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem("transactions") || "[]");
    setTransactions(stored);
  }, []);

  // Fetch prices
  useEffect(() => {
    if (!transactions.length) return;
    let isMounted = true;

    const fetchPrices = async () => {
      const keys = transactions.map(tx => `${tx.chain}-${tx.token}`);
      const uniqueKeys = [...new Set(keys)];
      const newPrices = {};

      await Promise.all(
        uniqueKeys.map(async (key) => {
          if (prices[key]) return;
          const [chain, token] = key.split("-");
          try {
            const res = await fetch(
              `https://api.dexscreener.com/latest/dex/pairs/${chain}/${token}`
            );
            const data = await res.json();
            if (data?.pair?.priceUsd) {
              newPrices[key] = {
                currentPrice: parseFloat(data.pair.priceUsd),
                symbol: data.pair.baseToken.symbol,
                name: data.pair.baseToken.name,
                image: data.pair.info?.imageUrl
              };
            }
          } catch (err) {
            console.error("Lỗi fetch giá:", err);
          }
        })
      );

      if (isMounted && Object.keys(newPrices).length) {
        setPrices(prev => ({ ...prev, ...newPrices }));
      }
    };

    fetchPrices();
    const interval = setInterval(fetchPrices, 30000);
    return () => { isMounted = false; clearInterval(interval); }
  }, [transactions, prices]);

  const handleDelete = (id) => {
    const updated = transactions.filter(tx => tx.id !== id);
    setTransactions(updated);
    localStorage.setItem("transactions", JSON.stringify(updated));
  };

  // Filter + search
  const filteredTransactions = useMemo(() => {
    return transactions.filter(tx => {
      const key = `${tx.chain}-${tx.token}`;
      const priceData = prices[key];
      const price = priceData?.currentPrice ?? tx.buyPrice;
      const tokens = tx.tokens ?? tx.amount / tx.buyPrice;
      const profit = tokens * price - tx.amount;

      const tokenMatch =
        tx.token.toLowerCase().includes(search.toLowerCase()) ||
        priceData?.symbol?.toLowerCase().includes(search.toLowerCase()) ||
        priceData?.name?.toLowerCase().includes(search.toLowerCase());

      let profitMatch = true;
      if (filter === "profit") profitMatch = profit > 0;
      if (filter === "loss") profitMatch = profit < 0;

      return tokenMatch && profitMatch;
    });
  }, [transactions, prices, search, filter]);

  // Stats
  const totalInvested = filteredTransactions.reduce((sum, tx) => sum + tx.amount, 0);
  const totalProfit = filteredTransactions.reduce((sum, tx) => {
    const key = `${tx.chain}-${tx.token}`;
    const price = prices[key]?.currentPrice ?? tx.buyPrice;
    const tokens = tx.tokens ?? tx.amount / tx.buyPrice;
    return sum + (tokens * price - tx.amount);
  }, 0);
  const profitPercent = totalInvested > 0 ? (totalProfit / totalInvested) * 100 : 0;
  const currentBalance = filteredTransactions.reduce((sum, tx) => {
    const key = `${tx.chain}-${tx.token}`;
    const price = prices[key]?.currentPrice ?? tx.buyPrice;
    const tokens = tx.tokens ?? tx.amount / tx.buyPrice;
    return sum + tokens * price;
  }, 0);

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Header */}
      <button
        onClick={() => router.push("/")}
        className="mb-6 px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
      >
        ← Quay về trang chủ
      </button>

      <h1 className="text-3xl font-bold mb-8 text-gray-800 text-center">
        📊 Thống kê danh mục
      </h1> 

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-8">
        {/* Tổng vốn */}
        <div className="p-6 bg-gradient-to-r from-blue-400 to-blue-600 text-white rounded-2xl shadow-lg flex flex-col items-center justify-center">
          <h2 className="text-lg font-semibold mb-2">Tổng vốn bỏ vào</h2>
          <span className="text-2xl font-bold">{totalInvested.toFixed(2)} $</span>
        </div>

        {/* Tổng lời/lỗ */}
        <div className="p-6 bg-gradient-to-r from-green-400 to-green-600 text-white rounded-2xl shadow-lg flex flex-col items-center justify-center relative">
          <h2 className="text-lg font-semibold mb-2">Tổng lời/lỗ</h2>
          <span className="text-2xl font-bold">{totalProfit.toFixed(2)} $</span>
          <p className="mt-1 font-semibold text-white/80">({profitPercent.toFixed(2)} %)</p>
          {/* Thanh % lời/lỗ */}
          <div className="absolute bottom-4 left-4 right-4 h-2 bg-white/30 rounded-full overflow-hidden">
            <div
              className={`h-2 rounded-full ${
                profitPercent >= 0 ? "bg-green-800" : "bg-red-800"
              }`}
              style={{ width: `${Math.min(Math.abs(profitPercent), 100)}%` }}
            ></div>
          </div>
        </div>

        {/* Số dư hiện tại */}
        <div className="p-6 bg-gradient-to-r from-purple-400 to-purple-600 text-white rounded-2xl shadow-lg flex flex-col items-center justify-center">
          <h2 className="text-lg font-semibold mb-2">Số dư hiện tại</h2>
          <span className="text-2xl font-bold">{currentBalance.toFixed(2)} $</span>
        </div>
      </div>

      {/* Search + Filter */}
      <div className="mb-6 flex flex-col sm:flex-row items-center gap-4">
        <input
          type="text"
          placeholder="Tìm kiếm token..."
          className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="all">Tất cả</option>
          <option value="profit">Lãi</option>
          <option value="loss">Lỗ</option>
        </select>
      </div>

      {/* Grid danh sách coin */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredTransactions.map((tx) => (
          <TransactionCard
            key={tx.id}
            tx={tx}
            priceData={prices[`${tx.chain}-${tx.token}`]}
            onDelete={handleDelete}
          />
        ))}
        {filteredTransactions.length === 0 && (
          <p className="col-span-full text-center text-gray-500">
            Không tìm thấy giao dịch nào
          </p>
        )}
      </div>
    </div>
  );
}

function TransactionCard({ tx, priceData, onDelete }) {
  const currentPrice = priceData?.currentPrice ?? tx.buyPrice;
  const tokens = tx.tokens ?? tx.amount / tx.buyPrice;
  const currentValue = tokens * currentPrice;
  const profit = currentValue - tx.amount;

  return (
    <div className="bg-white rounded-2xl shadow-lg p-5 flex flex-col justify-between relative hover:shadow-2xl transition-shadow hover:scale-105 duration-200">
      {/* Delete */}
      <button
        onClick={() => onDelete(tx.id)}
        className="absolute top-2 right-2 text-red-600 font-bold hover:text-red-800"
      >
        X
      </button>

      {/* Header */}
      <div className="flex items-center mb-3">
        {priceData?.image && (
          <img
            src={priceData.image}
            alt={priceData.symbol}
            className="w-12 h-12 rounded-full mr-4"
          />
        )}
        <div>
          <p className="font-semibold text-lg">{priceData?.symbol || tx.token}</p>
          <p className="text-sm text-gray-500">{tx.chain}</p>
          <p className="text-sm text-gray-400">{priceData?.name}</p>
        </div>
      </div>

      {/* Details */}
      <div className="space-y-1 text-sm text-gray-700">
        <p><span className="font-semibold">Số tiền:</span> ${tx.amount}</p>
        <p><span className="font-semibold">Giá mua:</span> ${tx.buyPrice}</p>
        <p><span className="font-semibold">Giá hiện tại:</span> {currentPrice.toFixed(6)} $</p>
        <p><span className="font-semibold">Số token:</span> {tokens.toFixed(6)}</p>
        <p><span className="font-semibold">Giá trị hiện tại:</span> ${currentValue.toFixed(2)}</p>
      </div>

      {/* Profit/Loss */}
      <div className="mt-4 text-lg font-bold">
        <p className={profit >= 0 ? "text-green-600" : "text-red-600"}>
          {profit >= 0 ? "📈 Lãi: " : "📉 Lỗ: "} {profit.toFixed(2)} $
        </p>
      </div>
    </div>
  );
}
