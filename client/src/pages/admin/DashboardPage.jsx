import { useEffect, useState } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  DollarSign,
  Ticket,
  TrendingUp,
  Armchair,
  CalendarCheck,
} from 'lucide-react';
import { apiFetch } from '../../lib/api.js';
import { formatCurrency } from '../../lib/format.js';

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiFetch('/api/admin/dashboard')
      .then(setData)
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[1, 2, 3, 4].map((n) => (
            <div key={n} className="h-28 rounded-2xl bg-zinc-900 animate-pulse" />
          ))}
        </div>
        <div className="h-80 rounded-2xl bg-zinc-900 animate-pulse" />
      </div>
    );
  }

  if (!data) {
    return <p className="text-sm text-red-400">Failed to load dashboard metrics.</p>;
  }

  const { kpis, revenueSeries, topMovies, screenDistribution } = data;

  const cards = [
    {
      label: 'Bookings Today',
      value: kpis.totalBookingsToday,
      sub: `${kpis.totalConfirmedBookings} total confirmed`,
      icon: CalendarCheck,
      color: 'text-red-400 bg-red-600/15',
    },
    {
      label: 'Total Revenue',
      value: formatCurrency(kpis.totalRevenue),
      sub: `${formatCurrency(kpis.revenueToday)} earned today`,
      icon: DollarSign,
      color: 'text-amber-400 bg-amber-500/15',
    },
    {
      label: 'Tickets Sold',
      value: kpis.ticketsSold,
      sub: `${kpis.ticketsSoldToday} sold today`,
      icon: Ticket,
      color: 'text-emerald-400 bg-emerald-500/15',
    },
    {
      label: 'Occupancy Rate',
      value: `${kpis.occupancyRate}%`,
      sub: `Across ${kpis.todayShowtimesCount} shows today`,
      icon: Armchair,
      color: 'text-sky-400 bg-sky-500/15',
    },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-white">
          Theatre Analytics Overview
        </h1>
        <p className="mt-1 text-sm text-zinc-400">
          Real-time box office revenue, seat occupancy, and top-performing titles.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="rounded-2xl border border-white/10 bg-[#12131a] p-5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {card.label}
                </p>
                <div className={`rounded-xl p-2 ${card.color}`}>
                  <Icon className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-3 font-display text-3xl font-extrabold text-white">
                {card.value}
              </p>
              <p className="mt-1 text-xs text-zinc-500">{card.sub}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        {/* 7-Day Revenue AreaChart */}
        <div className="rounded-2xl border border-white/10 bg-[#12131a] p-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-display text-lg font-bold text-white">
                7-Day Box Office Revenue
              </h2>
              <p className="text-xs text-zinc-400">Daily confirmed ticket sales</p>
            </div>
            <TrendingUp className="h-4 w-4 text-amber-400" />
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={revenueSeries}>
                <defs>
                  <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#e50914" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#e50914" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="label" stroke="#71717a" fontSize={12} />
                <YAxis stroke="#71717a" fontSize={12} tickFormatter={(v) => `$${v}`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                  formatter={(value) => [formatCurrency(value), 'Revenue']}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#e50914"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#revGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Movies BarChart */}
        <div className="rounded-2xl border border-white/10 bg-[#12131a] p-6">
          <div className="mb-4">
            <h2 className="font-display text-lg font-bold text-white">
              Top Movies by Revenue
            </h2>
            <p className="text-xs text-zinc-400">Highest grossing current features</p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={topMovies} layout="vertical" margin={{ left: 10 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis type="number" stroke="#71717a" fontSize={12} tickFormatter={(v) => `$${v}`} />
                <YAxis
                  type="category"
                  dataKey="title"
                  width={130}
                  stroke="#a1a1aa"
                  fontSize={11}
                  tickFormatter={(t) => (t.length > 18 ? `${t.slice(0, 17)}…` : t)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#18181b',
                    border: '1px solid rgba(255,255,255,0.1)',
                    borderRadius: '12px',
                    color: '#fff',
                  }}
                  formatter={(value) => [formatCurrency(value), 'Revenue']}
                />
                <Bar dataKey="revenue" fill="#f5c518" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Screen Performance Table */}
      <div className="rounded-2xl border border-white/10 bg-[#12131a] p-6">
        <h2 className="font-display text-lg font-bold text-white mb-4">
          Performance by Screen
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          {screenDistribution.map((sc) => (
            <div
              key={sc.name}
              className="rounded-xl border border-white/10 bg-[#181a24] p-4"
            >
              <p className="text-sm font-bold text-white">{sc.name}</p>
              <div className="mt-2 flex items-baseline justify-between">
                <span className="text-xl font-extrabold text-amber-400">
                  {formatCurrency(sc.revenue)}
                </span>
                <span className="text-xs text-zinc-400">{sc.tickets} tickets</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

