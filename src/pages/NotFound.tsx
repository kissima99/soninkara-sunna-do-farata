import { Link } from "react-router-dom";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-cream-50 px-4 text-center pattern-soninke">
      <div className="relative rounded-3xl border border-brand-900/10 bg-white px-8 py-12 shadow-card">
        <span className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-900 text-gold-400">
          <Compass className="h-7 w-7" />
        </span>
        <p className="text-[11px] font-bold uppercase tracking-[0.26em] text-gold-700">
          Erreur 404
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-brand-900">
          Cette page n&apos;existe pas
        </h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-ink-light">
          Le lien que vous avez suivi est peut-être expiré. Revenez à
          l&apos;accueil pour continuer votre recherche.
        </p>
        <Link
          to="/"
          className="mt-6 inline-flex items-center gap-2 rounded-2xl bg-brand-900 px-6 py-3 text-sm font-bold text-cream-50 shadow-soft hover:bg-brand-800"
        >
          Retour à l&apos;accueil
        </Link>
      </div>
    </div>
  );
}
