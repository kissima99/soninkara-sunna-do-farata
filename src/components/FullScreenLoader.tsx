import { Loader2 } from "lucide-react";

export function FullScreenLoader({ label = "Chargement..." }: { label?: string }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-cream-50 pattern-soninke">
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-900 text-gold-400 shadow-card">
        <Loader2 className="h-7 w-7 animate-spin" />
      </div>
      <p className="text-sm font-medium text-brand-700">{label}</p>
    </div>
  );
}
