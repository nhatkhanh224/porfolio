"use client";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gray-100 flex flex-col items-center justify-center p-4">
      <h1 className="text-4xl font-bold mb-10 text-gray-800 text-center">💎 Crypto Portfolio</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full max-w-md">
        {/* Thêm giao dịch */}
        <div
          onClick={() => router.push("/portfolio/add")}
          className="cursor-pointer bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center justify-center hover:shadow-2xl transition-shadow"
        >
          <span className="text-4xl mb-4">➕</span>
          <p className="text-xl font-semibold text-gray-700">Thêm giao dịch</p>
        </div>

        {/* Thống kê */}
        <div
          onClick={() => router.push("/portfolio/stats")}
          className="cursor-pointer bg-white rounded-2xl shadow-lg p-8 flex flex-col items-center justify-center hover:shadow-2xl transition-shadow"
        >
          <span className="text-4xl mb-4">📊</span>
          <p className="text-xl font-semibold text-gray-700">Thống kê</p>
        </div>
      </div>

      <p className="mt-12 text-gray-500 text-sm text-center">
        Quản lý danh mục crypto của bạn một cách dễ dàng và trực quan
      </p>
    </div>
  );
}
