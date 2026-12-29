import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";
import {
  Heart,
  LogOut,
  Menu,
  MessageCircle,
  ShieldCheck,
  User,
  X,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { authClient, useAuthSession } from "@/lib/auth-client";
import { useMe } from "@/hooks/use-me";

const NAV_LINKS = [
  { to: "/", label: "Accueil", icon: Heart },
  { to: "/messages", label: "Messages", icon: MessageCircle },
  { to: "/profile", label: "Mon Profil", icon: User },
  { to: "/about", label: "À propos", icon: ShieldCheck },
];

export function Navbar() {
  const location = useLocation();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const session = useAuthSession();
  const me = useMe();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLoggedIn = Boolean(session.data?.user);
  const profile = me.data?.profile;

  const handleSignOut = async () => {
    try {
      await authClient.signOut({});
    } finally {
      queryClient.clear();
      setMobileOpen(false);
      navigate("/auth/sign-in", { replace: true });
    }
  };

  const isActive = (path: string) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  return (
    <header className="sticky top-0 z-40 border-b border-brand-900/10 bg-cream-50/90 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Logo />

        {isLoggedIn && (
          <nav className="hidden items-center gap-1 rounded-full border border-brand-900/10 bg-white/70 p-1 lg:flex">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition-all ${
                    active
                      ? "bg-brand-900 text-cream-50 shadow-soft"
                      : "text-brand-900 hover:bg-brand-50"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-gold-400" : "text-gold-600"}`} />
                  {link.label}
                </Link>
              );
            })}
          </nav>
        )}

        <div className="flex items-center gap-2">
          {isLoggedIn ? (
            <>
              <div className="hidden items-center gap-3 rounded-full border border-brand-900/10 bg-white px-3 py-1.5 sm:flex">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-900 font-display text-sm font-bold text-gold-400">
                  {profile?.first_name?.charAt(0) ?? session.data?.user?.name?.charAt(0) ?? "S"}
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-semibold text-brand-900">
                    {profile?.first_name ?? "Membre"}
                  </p>
                  <p className="text-[10px] font-medium uppercase tracking-wider text-gold-600">
                    Membre
                  </p>
                </div>
              </div>
              <button
                onClick={handleSignOut}
                title="Déconnexion"
                aria-label="Déconnexion"
                className="hidden h-10 w-10 items-center justify-center rounded-full border border-brand-900/10 bg-white text-brand-900 transition-colors hover:border-gold-400 hover:text-gold-700 sm:flex"
              >
                <LogOut className="h-4 w-4" />
              </button>
              <button
                onClick={() => setMobileOpen((v) => !v)}
                aria-label="Menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-brand-900/10 bg-white text-brand-900 lg:hidden"
              >
                {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </>
          ) : (
            <>
              <Link
                to="/auth/sign-in"
                className="rounded-full px-4 py-2 text-sm font-semibold text-brand-900 transition-colors hover:bg-brand-50"
              >
                Se connecter
              </Link>
              <Link
                to="/onboarding"
                className="hidden rounded-full bg-gradient-to-r from-gold-500 to-gold-600 px-4 py-2 text-sm font-bold text-brand-950 shadow-gold transition-transform hover:-translate-y-0.5 sm:block"
              >
                Créer mon profil
              </Link>
              <Link
                to="/about"
                className="rounded-full px-3 py-2 text-sm font-semibold text-brand-900 hover:bg-brand-50 lg:hidden"
              >
                À propos
              </Link>
            </>
          )}
        </div>
      </div>

      {isLoggedIn && mobileOpen && (
        <div className="border-t border-brand-900/10 bg-white px-4 py-3 lg:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const active = isActive(link.to);
              return (
                <Link
                  key={link.to}
                  to={link.to}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold ${
                    active
                      ? "bg-brand-900 text-cream-50"
                      : "text-brand-900 hover:bg-brand-50"
                  }`}
                >
                  <Icon className={`h-4 w-4 ${active ? "text-gold-400" : "text-gold-600"}`} />
                  {link.label}
                </Link>
              );
            })}
            <button
              onClick={handleSignOut}
              className="mt-2 flex items-center gap-3 rounded-xl border border-brand-900/10 px-4 py-3 text-sm font-semibold text-brand-900"
            >
              <LogOut className="h-4 w-4 text-gold-600" /> Déconnexion
            </button>
          </nav>
        </div>
      )}
    </header>
  );
}
