"use client";

import { useEffect, useMemo, useState } from "react";
import { BarChart3, CalendarDays, Download, TrendingUp } from "lucide-react";
import api from "@/app/lib/api";

const money = (value) => `₹${Number(value).toLocaleString("en-IN")}`;

function ProductionTrendChart({ monthlyData }) {
  const x = (index) => 62 + index * 128;
  const maxMilk = Math.max(...monthlyData.map((item) => item.milk), 1);
  const y = (value) => 178 - (value / maxMilk) * 130;
  const points = monthlyData.map((item, index) => `${x(index)},${y(item.milk)}`).join(" ");
  const area = monthlyData.length ? `M ${x(0)} 184 L ${monthlyData.map((item, index) => `${x(index)} ${y(item.milk)}`).join(" L ")} L ${x(monthlyData.length - 1)} 184 Z` : "";

  return (
    <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><BarChart3 size={20} /></span>
        <div><h2 className="font-bold text-[#14281d]">Milk Production Trend</h2><p className="text-sm text-[#7d8e84]">Monthly total (litres)</p></div>
      </div>
      <div className="w-full overflow-hidden">
        <svg viewBox="0 0 760 220" className="h-auto w-full" role="img" aria-label="Monthly milk production from September through February">
          {[40, 85, 130, 184].map((lineY) => <line key={lineY} x1="50" x2="730" y1={lineY} y2={lineY} stroke="#e2ebe4" strokeDasharray="4 5" />)}
          <path d={area} fill="#277547" fillOpacity="0.12" />
          <polyline points={points} fill="none" stroke="#277547" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
          {monthlyData.map((item, index) => <g key={item.month}><circle cx={x(index)} cy={y(item.milk)} r="4" fill="#277547" /><text x={x(index)} y="210" textAnchor="middle" fill="#829188" fontSize="12">{item.month}</text></g>)}
          {[22000, 24000, 26000].map((value) => <text key={value} x="2" y={y(value) + 4} fill="#829188" fontSize="10">{value / 1000}k</text>)}
        </svg>
      </div>
    </section>
  );
}

function FinancialChart({ monthlyData }) {
  const series = [
    { key: "revenue", name: "Revenue", color: "#277547" },
    { key: "expense", name: "Expenses", color: "#e5484d" },
    { key: "profit", name: "Profit", color: "#f59e0b" },
  ];
  const chartTop = 28;
  const chartBottom = 188;
  const chartHeight = chartBottom - chartTop;
  const barHeight = (value) => (value / 120000) * chartHeight;

  return (
    <section className="rounded-2xl border border-[#d9e4dc] bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-4 flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-xl bg-amber-50 text-amber-700"><TrendingUp size={20} /></span>
        <div><h2 className="font-bold text-[#14281d]">Revenue, Expenses &amp; Profit</h2><p className="text-sm text-[#7d8e84]">Monthly breakdown (₹)</p></div>
      </div>
      <div className="mb-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-[#5f7367]">
        {series.map((item) => <span key={item.key} className="inline-flex items-center gap-1.5"><span className="h-2.5 w-2.5 rounded-sm" style={{ backgroundColor: item.color }} />{item.name}</span>)}
      </div>
      <div className="w-full overflow-hidden">
        <svg viewBox="0 0 760 220" className="h-auto w-full" role="img" aria-label="Monthly revenue, expenses, and profit from September through February">
          {[0, 40000, 80000, 120000].map((value) => {
            const lineY = chartBottom - (value / 120000) * chartHeight;
            return <g key={value}><line x1="52" x2="738" y1={lineY} y2={lineY} stroke="#e2ebe4" strokeDasharray="4 5" /><text x="2" y={lineY + 4} fill="#829188" fontSize="10">{value === 0 ? "0" : `${value / 1000}k`}</text></g>;
          })}
          {monthlyData.map((item, index) => {
            const groupX = 100 + index * 112;
            return <g key={item.month}>
              {series.map((entry, seriesIndex) => {
                const height = barHeight(item[entry.key]);
                return <rect key={entry.key} x={groupX + seriesIndex * 20} y={chartBottom - height} width="15" height={height} rx="3" fill={entry.color}><title>{`${item.month} ${entry.name}: ${money(item[entry.key])}`}</title></rect>;
              })}
              <text x={groupX + 25} y="210" textAnchor="middle" fill="#829188" fontSize="12">{item.month}</text>
            </g>;
          })}
        </svg>
      </div>
    </section>
  );
}

export default function ReportsPage() {
  const [monthlyData, setMonthlyData] = useState([]);
  const [animalCount, setAnimalCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.get("/farm/reports"), api.get("/farm/dashboard/overview")])
      .then(([reportsResponse, overviewResponse]) => {
        setMonthlyData(reportsResponse.data.monthlyData || []);
        setAnimalCount(overviewResponse.data.animals?.total || 0);
      })
      .catch(() => {
        setMonthlyData([]);
        setAnimalCount(0);
      })
      .finally(() => setLoading(false));
  }, []);

  const kpis = useMemo(() => {
    const milk = monthlyData.reduce((sum, item) => sum + item.milk, 0);
    const revenue = monthlyData.reduce((sum, item) => sum + item.revenue, 0);
    const expenses = monthlyData.reduce((sum, item) => sum + item.expense, 0);
    const profit = revenue - expenses;
    const formatLakhs = (amount) => `₹${(amount / 100000).toFixed(2)}L`;
    return [
      { title: "Avg Daily Production", value: `${Math.round(milk / 181).toLocaleString("en-IN")} L`, trend: "Last 6 months", positive: true },
      { title: "Total Revenue (6mo)", value: formatLakhs(revenue), trend: "Last 6 months", positive: true },
      { title: "Total Expenses (6mo)", value: formatLakhs(expenses), trend: "Last 6 months", positive: false },
      { title: "Net Profit (6mo)", value: formatLakhs(profit), trend: "Revenue less expenses", positive: profit >= 0 },
      { title: "Cost per Litre", value: `₹${milk ? (expenses / milk).toFixed(1) : "0.0"}`, trend: "Expenses / production", positive: true },
      { title: "Revenue per Animal", value: currencyPerAnimal(revenue, animalCount), trend: `${animalCount} animals`, positive: true },
    ];
  }, [animalCount, monthlyData]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-[#35734c]">Farm insights</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-[#10251a] sm:text-3xl">Reports &amp; Analytics</h1>
          <p className="mt-1 text-sm text-[#718278]">{loading ? "Loading farm performance…" : "Six-month performance overview from your records."}</p>
        </div>
        <div className="flex gap-2">
          <span className="inline-flex items-center gap-2 rounded-xl border border-[#d9e4dc] bg-white px-3 py-2.5 text-sm text-[#5f7367]"><CalendarDays size={16} /> Sep 2025 – Feb 2026</span>
          <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-xl bg-[#14532d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1e6a3b]">
            <Download size={16} /> Export PDF
          </button>
        </div>
      </div>

      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-6">
        {kpis.map((kpi) => (
          <article key={kpi.title} className="rounded-2xl border border-[#d9e4dc] bg-white p-4 text-center shadow-sm">
            <p className="text-lg font-bold text-[#10251a]">{kpi.value}</p>
            <p className="mt-0.5 text-xs leading-tight text-[#718278]">{kpi.title}</p>
            <p className={`mt-2 text-xs font-semibold ${kpi.positive ? "text-emerald-700" : "text-rose-600"}`}>{kpi.trend}</p>
          </article>
        ))}
      </section>

      <ProductionTrendChart monthlyData={monthlyData} />
      <FinancialChart monthlyData={monthlyData} />
      {!loading && monthlyData.every((item) => !item.milk && !item.revenue && !item.expense) && <p className="text-center text-sm text-[#8a988f]">Reports will populate as milk, invoice, and expense records are added.</p>}
    </div>
  );
}

function currencyPerAnimal(revenue, animalCount) {
  return `₹${animalCount ? Math.round(revenue / animalCount).toLocaleString("en-IN") : "0"}`;
}
