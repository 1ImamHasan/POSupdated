import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from 'recharts';

const RANGES = [
  { key: 'today', label: 'Today' },
  { key: 'week',  label: '7 Days' },
  { key: 'month', label: '30 Days' },
];

function CustomTooltip({ active, payload, label, formatCurrency }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl bg-gray-900 px-3 py-2 text-xs text-white shadow-xl">
      <p className="font-bold mb-1 text-gray-200">{label}</p>
      {payload.map(p => (
        <p key={p.name} style={{ color: p.color }} className="font-medium">
          {p.name}: {formatCurrency(p.value)}
        </p>
      ))}
    </div>
  );
}

export default function DashboardSalesChart({ data, formatCurrency, range, onRangeChange }) {
  if (!data || data.length === 0) return null;

  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
      {/* Header */}
      <div className="mb-4 flex items-center justify-between flex-wrap gap-2">
        <div>
          <h3 className="text-sm font-bold text-gray-900">Sales Trend</h3>
          <p className="text-xs text-gray-600">Revenue & Profit Overview</p>
        </div>

        {/* Date Range Filter */}
        <div className="flex gap-1 bg-gray-100 rounded-xl p-1" role="group" aria-label="Date range filter">
          {RANGES.map(r => (
            <button
              key={r.key}
              type="button"
              onClick={() => onRangeChange(r.key)}
              aria-pressed={range === r.key}
              className={`px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                range === r.key
                  ? 'bg-white text-blue-600 shadow-sm'
                  : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* Recharts Area Chart */}
      <ResponsiveContainer width="100%" height={180}>
        <AreaChart data={data} margin={{ top: 5, right: 4, left: -20, bottom: 0 }}>
          <defs>
            <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#3B82F6" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorProfit" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%"  stopColor="#10B981" stopOpacity={0.2} />
              <stop offset="95%" stopColor="#10B981" stopOpacity={0} />
            </linearGradient>
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#F3F4F6" />

          {/* ISS-069: WCAG AA compliant contrast (#4B5563) and minimum 11px font size */}
          <XAxis
            dataKey="label"
            tick={{ fontSize: 11, fill: '#4B5563' }}
            axisLine={false}
            tickLine={false}
          />
          <YAxis
            tick={{ fontSize: 11, fill: '#4B5563' }}
            axisLine={false}
            tickLine={false}
            tickFormatter={v => v >= 1000 ? `${(v/1000).toFixed(0)}k` : v}
          />

          <Tooltip content={<CustomTooltip formatCurrency={formatCurrency} />} />

          <Legend
            iconType="circle"
            iconSize={8}
            wrapperStyle={{ fontSize: '11px', paddingTop: '8px', color: '#4B5563' }}
          />

          <Area
            type="monotone"
            dataKey="revenue"
            name="Revenue"
            stroke="#3B82F6"
            strokeWidth={2}
            fill="url(#colorRevenue)"
            dot={{ r: 3, fill: '#3B82F6', strokeWidth: 0 }}
          />
          <Area
            type="monotone"
            dataKey="profit"
            name="Profit"
            stroke="#10B981"
            strokeWidth={2}
            fill="url(#colorProfit)"
            dot={{ r: 3, fill: '#10B981', strokeWidth: 0 }}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
