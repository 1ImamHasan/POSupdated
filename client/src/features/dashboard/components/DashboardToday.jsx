export default function DashboardToday({
  todaySales, todayRevenue, todayProfit, todayDue, formatCurrency,
}) {
  const cards = [
    {
        label: "Today's Sales",
      value: todaySales ?? 0,
      sub: 'invoices',
      bg: '#EFF6FF', border: '#BFDBFE', vc: '#1D4ED8',
    },
    {
      label: "Today's Revenue",
      value: formatCurrency(todayRevenue),
      sub: 'total amount',
      bg: '#F0FDF4', border: '#BBF7D0', vc: '#15803D',
    },
    {
      label: "Today's Profit",
      value: formatCurrency(todayProfit),
      sub: 'gross profit',
      bg: '#ECFDF5', border: '#A7F3D0', vc: '#065F46',
    },
    {
      label: "Today's Due",
      value: formatCurrency(todayDue),
      sub: 'uncollected',
      bg: todayDue > 0 ? '#FFF1F2' : '#F9FAFB',
      border: todayDue > 0 ? '#FECDD3' : '#E5E7EB',
      vc: todayDue > 0 ? '#B91C1C' : '#9CA3AF',
    },
  ];

  return (
    <div>
      <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-gray-400">
        Today's Overview
      </p>
      <div className="grid grid-cols-2 gap-2.5 xl:grid-cols-4">
        {cards.map(card => (
          <div
            key={card.label}
            style={{ background: card.bg, border: `1px solid ${card.border}` }}
            className="rounded-2xl p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md duration-200"
          >
            <p className="text-[10px] font-medium text-gray-500">{card.label}</p>
            <p style={{ color: card.vc }} className="mt-1 text-base font-black leading-tight">
              {card.value}
            </p>
            <p className="text-[10px] text-gray-400">{card.sub}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
