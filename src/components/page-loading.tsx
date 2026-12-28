export default function PageLoading({
  label = "Loading...",
}: {
  label?: string;
}) {
  return (
    <div className="flex items-center justify-center gap-3 py-16 opacity-80">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-neutral-400/40 border-t-indigo-500" />
      <span>{label}</span>
    </div>
  );
}
