export default function FormGrid({
  children,
  cols = 'grid-cols-1 md:grid-cols-2 xl:grid-cols-3',
}) {
  return <div className={`grid gap-4 ${cols}`}>{children}</div>;
}
