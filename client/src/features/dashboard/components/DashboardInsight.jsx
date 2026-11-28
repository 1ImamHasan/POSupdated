import { Lightbulb } from 'lucide-react';
export default function DashboardInsight({ summaryMessage }) {
  return (
    <div className="flex items-start gap-3 rounded-xl border border-blue-100 bg-gradient-to-r from-blue-50 to-indigo-50/50 p-3 shadow-sm">
      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-100">
        <Lightbulb size={16} className="text-yellow-500 shrink-0" />
      </div>
      <div>
        <p className="mb-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-600">
          Business Insight
        </p>
        <h3 className="text-sm font-medium text-gray-900">{summaryMessage}</h3>
      </div>
    </div>
  );
}
