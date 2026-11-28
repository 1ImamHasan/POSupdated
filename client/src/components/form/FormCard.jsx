export default function FormCard({ title, onSubmit, children, footer }) {
  return (
    <div className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
      {title ? (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h3 className="text-xl font-semibold text-gray-800">{title}</h3>
        </div>
      ) : null}

      <form onSubmit={onSubmit} className="space-y-4">
        {children}
        {footer ? <div>{footer}</div> : null}
      </form>
    </div>
  );
}
