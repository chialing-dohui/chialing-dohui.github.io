export function EmptyState({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-dashed border-deep-blue/20 bg-white/50 p-6 text-sm text-deep-blue/50">
      {children}
    </div>
  );
}
