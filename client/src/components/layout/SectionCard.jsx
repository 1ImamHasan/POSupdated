export default function SectionCard({
  title,
  rightNode,
  children,
  className = '',
}) {
  return (
    <div
      className={`rounded-xl border border-gray-100 bg-white p-3 shadow-sm ${className}`}
    >
      {(title || rightNode) && (
        <div className="mb-2 flex items-center justify-between gap-2">
          {title ? (
            <h3 className="text-sm font-semibold text-gray-800">{title}</h3>
          ) : (
            <div />
          )}
          {rightNode}
        </div>
      )}

      {children}
    </div>
  );
}
