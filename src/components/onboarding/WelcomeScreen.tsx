import { Heart, ShieldCheck, Sparkles, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

type WelcomeScreenProps = {
  firstName: string;
  onContinue: () => void;
};

export function WelcomeScreen({ firstName, onContinue }: WelcomeScreenProps) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-brand-950 px-4 py-10">
      <div className="pointer-events-none absolute inset-0 pattern-soninke-dark" />
      <div className="pointer-events-none absolute -top-24 left-1/2 h-72 w-72 -translate-x-1/2 rounded-full bg-gold-500/20 blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-0 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl" />

      <div className="relative z-10 w-full max-w-xl animate-scale-in text-center">
        <div className="rounded-[2.25rem] border border-gold-400/25 bg-white/95 px-6 py-10 shadow-card backdrop-blur sm:px-10">
          <div className="mx-auto mb-5 flex h-20 w-20 animate-float items-center justify-center rounded-full bg-brand-900 shadow-gold">
            <svg viewBox="0 0 48 48" className="h-11 w-11" aria-hidden="true">
              <path
                d="M24 5L43 24L24 43L5 24Z"
                fill="none"
                stroke="#D4AF37"
                strokeWidth="1.6"
              />
              <circle cx="24" cy="24" r="9" fill="none" stroke="#D4AF37" strokeWidth="2" />
              <circle cx="19.5" cy="24" r="6" fill="none" stroke="#FAF9F6" strokeWidth="1.3" />
              <circle cx="28.5" cy="24" r="6" fill="none" stroke="#FAF9F6" strokeWidth="1.3" />
            </svg>
          </div>

          <p className="mb-2 text-[11px] font-bold uppercase tracking-[0.3em] text-gold-600">
            Bienvenue dans la famille
          </p>

          <h1 className="font-display text-4xl font-bold leading-tight text-brand-900 sm:text-5xl">
            Ha Bismillah, {firstName} !
          </h1>

          <div className="gold-rule mx-auto my-5 h-px w-40" />

          <p className="mx-auto max-w-md text-base leading-relaxed text-ink-light">
            Bienvenue dans la famille SONINKARA SUNNA DO FARATA. Que cette
            plateforme soit le lien béni qui vous guidera vers votre moitié.
          </p>

          <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-brand-900/10 bg-cream-50 px-4 py-3">
              <Heart className="mx-auto mb-1 h-5 w-5 text-gold-600" />
              <p className="text-xs font-semibold text-brand-900">Respect &amp; pudeur</p>
            </div>
            <div className="rounded-2xl border border-brand-900/10 bg-cream-50 px-4 py-3">
              <ShieldCheck className="mx-auto mb-1 h-5 w-5 text-gold-600" />
              <p className="text-xs font-semibold text-brand-900">Sunna &amp; Farata</p>
            </div>
            <div className="rounded-2xl border border-brand-900/10 bg-cream-50 px-4 py-3">
              <Star className="mx-auto mb-1 h-5 w-5 text-gold-600" />
              <p className="text-xs font-semibold text-brand-900">Mariage sérieux</p>
            </div>
          </div>

          <Button
            onClick={onContinue}
            className="mt-8 w-full rounded-2xl bg-gradient-to-r from-brand-900 to-brand-800 py-6 text-base font-bold text-cream-50 shadow-soft transition-transform hover:-translate-y-0.5 hover:from-brand-800 hover:to-brand-700"
          >
            Découvrir les profils
            <Sparkles className="ml-2 h-5 w-5 text-gold-400" />
          </Button>
        </div>
      </div>
    </div>
  );
}
