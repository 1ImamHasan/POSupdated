import {
  TrendingUp, TrendingDown, CreditCard, Wallet, Landmark,
  Package, AlertTriangle, Receipt, CheckCircle2, ShoppingCart,
  Banknote, Clock, History, Filter, Tag, ShoppingBag, Users,
  UserMinus, AlertCircle, BarChart3, HandCoins, FileText,
  BadgeCheck, Truck, RotateCcw,
} from 'lucide-react';

const ICONS = {
  TrendingUp, TrendingDown, CreditCard, Wallet, Landmark,
  Package, AlertTriangle, Receipt, CheckCircle2, ShoppingCart,
  Banknote, Clock, History, Filter, Tag, ShoppingBag, Users,
  UserMinus, AlertCircle, BarChart3, HandCoins, FileText,
  BadgeCheck, Truck, RotateCcw,
};

export default function SummaryCard({
  title,
  value,
  subtitle,
  icon: iconName,
  tone = 'default',
  compact = false,
}) {
  const toneStyles = {
    blue: { text: 'text-blue-600', bg: 'bg-blue-50 border-blue-100' },
    success: { text: 'text-green-600', bg: 'bg-green-50 border-green-100' },
    danger: { text: 'text-red-600', bg: 'bg-red-50 border-red-100' },
    red: { text: 'text-red-600', bg: 'bg-red-50 border-red-100' },
    green: { text: 'text-green-600', bg: 'bg-green-50 border-green-100' },
    default: { text: 'text-gray-800', bg: 'bg-gray-50 border-gray-100' },
  };

  const style = toneStyles[tone] || toneStyles.default;
  const Icon = iconName ? ICONS[iconName] : null;

  return (
    <div
      className={`rounded-2xl border border-gray-100 bg-white shadow-sm flex items-center justify-between ${
        compact ? 'p-4' : 'p-5'
      }`}
    >
      <div className="space-y-1">
        <p className="text-sm font-medium text-gray-500 leading-none">{title}</p>
        <h3 className={`font-bold tracking-tight ${compact ? 'text-xl' : 'text-2xl'} ${style.text}`}>
          {value}
        </h3>
        {subtitle && (
          <p className="text-[11px] font-medium text-gray-400 leading-none">{subtitle}</p>
        )}
      </div>
      {Icon && (
        <div className={`p-2.5 rounded-xl border ${style.bg} ${style.text}`}>
          <Icon size={compact ? 20 : 24} strokeWidth={2.5} />
        </div>
      )}
    </div>
  );
}
