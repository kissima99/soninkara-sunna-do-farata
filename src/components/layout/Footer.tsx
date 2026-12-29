import { Link } from "react-router-dom";
import { Heart, ShieldCheck, Sparkles } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

export function Footer() {
  return (
    <footer className="relative mt-16 overflow-hidden bg-brand-900 text-cream-100">
      <div className="pointer-events-none absolute inset-0 pattern-soninke-dark opacity-70" />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="md:col-span-1">
            <Logo variant="light" />
            <p className="mt-4 text-sm leading-relaxed text-brand-100/80">
              La plateforme matrimoniale sérieuse de la communauté soninké
              mondiale. Rencontrez votre moitié dans le respect de la Sunna et
              du Farata.
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              Navigation
            </h4>
            <ul className="mt-4 space-y-2 text-sm text-brand-100/85">
              <li><Link to="/" className="transition-colors hover:text-gold-300">Accueil</Link></li>
              <li><Link to="/messages" className="transition-colors hover:text-gold-300">Messagerie</Link></li>
              <li><Link to="/profile" className="transition-colors hover:text-gold-300">Mon Profil</Link></li>
              <li><Link to="/about" className="transition-colors hover:text-gold-300">À propos &amp; Charte</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              Nos valeurs
            </h4>
            <ul className="mt-4 space-y-2 text-sm text-brand-100/85">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-4 w-4 text-gold-400" /> Respect &amp; pudeur
              </li>
              <li className="flex items-center gap-2">
                <Heart className="h-4 w-4 text-gold-400" /> Famille &amp; engagement
              </li>
              <li className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-gold-400" /> Sunna &amp; Farata
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold uppercase tracking-[0.2em] text-gold-400">
              Contact
            </h4>
            <p className="mt-4 text-sm text-brand-100/85">
              support@soninkarasunnadofarata.com
            </p>
            <p className="mt-2 text-sm text-brand-100/70">
              Diaspora soninké · Afrique de l&apos;Ouest, Europe, Amérique du
              Nord
            </p>
          </div>
        </div>

        <div className="mt-10 border-t border-brand-100/15 pt-6 text-center text-xs text-brand-100/60">
          © {new Date().getFullYear()} SONINKARA SUNNA DO FARATA. Tous droits
          réservés.
        </div>
      </div>
    </footer>
  );
}
