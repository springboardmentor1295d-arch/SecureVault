export default function EmptyState({ title, description }) {
  return (
    <div className="surface flex min-h-56 flex-col items-center justify-center p-6 text-center">
      <h3 className="text-base font-semibold text-slate-200">{title}</h3>
      <p className="mt-2 max-w-md text-sm text-slate-500">{description}</p>
    </div>
  );
}
