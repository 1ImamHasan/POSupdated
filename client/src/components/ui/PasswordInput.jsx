import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

export default function PasswordInput({
  id,
  name,
  value,
  onChange,
  onKeyDown,
  placeholder = 'Enter password',
  className = '',
  disabled = false,
  autoFocus = false,
  ...rest
}) {
  const [show, setShow] = useState(false);

  const baseClass =
    'w-full rounded-xl border border-gray-300 px-4 py-2.5 pr-10 text-sm outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors disabled:bg-gray-50 disabled:text-gray-400';

  return (
    <div className="relative">
      <input
        id={id}
        type={show ? 'text' : 'password'}
        name={name}
        value={value}
        onChange={onChange}
        onKeyDown={onKeyDown}
        placeholder={placeholder}
        disabled={disabled}
        autoFocus={autoFocus}
        className={`${baseClass} ${className}`}
        {...rest}
      />
      {/* ISS-068: Accessible button with keyboard focus and screen reader name */}
      <button
        type="button"
        onClick={() => setShow(p => !p)}
        disabled={disabled}
        aria-label={show ? 'Hide password' : 'Show password'}
        aria-pressed={show}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 disabled:opacity-40 cursor-pointer p-1 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-400"
      >
        {show ? <EyeOff size={16} aria-hidden="true" /> : <Eye size={16} aria-hidden="true" />}
      </button>
    </div>
  );
}
