import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Heart, MessageCircle, Sparkles } from "lucide-react";
import { RequireAuth } from "@/components/RequireAuth";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FilterBar } from "@/components/filters/FilterBar";
import { ProfileGrid } from "@/components/profiles/ProfileGrid";
import { ProfileDetailModal } from "@/components/profiles/ProfileDetailModal";
import { useMe } from "@/hooks/use-me";
import type { ProfileFilters, PublicProfile } from "@/lib/types";

function Dashboard() {
  const navigate = useNavigate();
  const me = useMe();
  const profile = me.data?.profile;

  const [filters, setFilters] = useState<ProfileFilters>({
    gender: profile?.gender === "Femme" ? "Homme" : profile?.gender ? "Femme" : "",
  });
  const [selectedProfileId, setSelectedProfileId] = useState<string | null>(null);

  return (
    <div className="flex min-h-screen flex-col bg-cream-50">
      <Navbar />

      <main className="flex-1">
        <section className="relative overflow-hidden border-b border-brand-900/10 bg-brand-900 text-cream-50">
          <div className="pointer-events-none absolute inset-0 pattern-soninke-dark" />
          <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-gold-500/20 blur-3xl" />
          <div className="relative mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-12 lg:px-8">
            <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="animate-fade-up">
                <p className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.28em] text-gold-300">
                  <Heart className="h-3.5 w-3.5" /> Ha Bismillah{profile?.first_name ? `, ${profile.first_name}` : ""}
                </p>
                <h1 className="mt-2 max-w-xl font-display text-3xl font-bold leading-tight sm:text-4xl">
                  Découvrez les profils de la communauté soninké
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-brand-100/85 sm:text-base">
                  Trouvez votre moitié selon les valeurs de la Sunna et du
                  Farata — partout dans la diaspora, du Sénégal aux États-Unis.
                </p>
              </div>

              <div className="flex gap-3 animate-fade-up animation-delay-200">
                <button
                  type="button"
                  onClick={() => navigate("/messages")}
                  className="inline-flex items-center gap-2 rounded-2xl border border-cream-50/25 bg-cream-50/10 px-4 py-3 text-sm font-semibold text-cream-50 backdrop-blur transition-colors hover:bg-cream-50/20"
                >
                  <MessageCircle className="h-4 w-4 text-gold-400" />
                  Ma messagerie
                </button>
                <button
                  type="button"
                  onClick={() => navigate("/profile")}
                  className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-gold-500 to-gold-600 px-4 py-3 text-sm font-bold text-brand-950 shadow-gold transition-transform hover:-translate-y-0.5"
                >
                  <Sparkles className="h-4 w-4" />
                  Mon profil
                </button>
              </div>
            </div>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <FilterBar filters={filters} onChange={setFilters} />
          <ProfileGrid
            filters={filters}
            onSelect={(member) => setSelectedProfileId(member.id)}
          />
        </div>
      </main>

      <ProfileDetailModal
        profileId={selectedProfileId}
        onClose={() => setSelectedProfileId(null)}
        onMessage={(member: PublicProfile) => {
          setSelectedProfileId(null);
          navigate(`/messages?with=${member.id}`);
        }}
      />

      <Footer />
    </div>
  );
}

export default function Index() {
  return (
    <RequireAuth>
      <Dashboard />
    </RequireAuth>
  );
}
