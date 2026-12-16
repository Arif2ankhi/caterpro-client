export function AuthDivider() {
  return (
    <div className="flex items-center gap-4">
      <span className="h-px flex-1 bg-line" aria-hidden="true" />
      <span className="text-[0.68rem] font-bold uppercase tracking-[0.2em] text-ink-muted">
        OR
      </span>
      <span className="h-px flex-1 bg-line" aria-hidden="true" />
    </div>
  );
}
