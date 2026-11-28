import { AlertCircle } from 'lucide-react';

export default function FormError({ message, id }) {
  if (!message) return null;

  return (
    <div
      id={id}
      role="alert"
      aria-live="assertive"
      className="flex items-start gap-2 rounded-xl bg-red-50 border border-red-200 px-4 py-3"
    >
      <AlertCircle className="text-red-500 mt-0.5 shrink-0" size={15} aria-hidden="true" />
      <p className="text-sm text-red-600">{message}</p>
    </div>
  );
}
