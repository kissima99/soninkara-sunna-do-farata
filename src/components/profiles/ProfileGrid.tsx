import { useQuery } from "@tanstack/react-query";
import { SearchX, RefreshCw } from "lucide-react";
import { api } from "@/lib/api";
import type { ProfileFilters, PublicProfile } from "@/lib/types";
import { ProfileCard } from "./ProfileCard";

type ProfileGridProps = {
  filters: ProfileFilters;
  onSelect: (profile: PublicProfile) => void;
};

export function ProfileGrid({ filters, onSelect }: ProfileGridProps) {
  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ["profiles", filters],
    queryFn: () => api.listProfiles(filters),
  });

  const profiles = data?.profiles ?? [];

  if (isLoading) {
    return (
      <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-3xl border border-brand-900/10 bg-white shadow-soft"
          >
            <div className="h-56 animate-pulse bg-cream-200" />
            <div className="space-y-3 p-5">
              <div className="h-5 w-2/3 animate-pulse rounded-full bg-cream-200" />
              <div className="h-4 w-1/2 animate-pulse rounded-full bg-cream-200" />
              <div className="h-4 w-3/4 animate-pulse rounded-full bg-cream-200" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (isError) {
    return (
      <div className="mt-8 rounded-3xl border border-brand-900/10 bg-white p-10 text-center shadow-soft">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500">
          <RefreshCw className="h-6 w-6" />
        </div>
        <h3 className="font-display text-xl font-bold text-brand-900">
          Impossible de charger les profils
        </h3>
        <p className="mt-1 text-sm text-ink-light">
          Vérifiez votre connexion puis réessayez.
        </p>
        <button
          type="button"
          onClick={() => refetch()}
          className="mt-5 inline-flex items-center gap-2 rounded-xl bg-brand-900 px-5 py-2.5 text-sm font-semibold text-cream-50 hover:bg-brand-800"
        >
          <RefreshCw className="h-4 w-4" /> Réessayer
        </button>
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div className="mt-8 rounded-3xl border border-dashed border-brand-900/20 bg-white/70 p-10 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-cream-100 text-brand-700">
          <SearchX className="h-6 w-6" />
        </div>
        <h3 className="font-display text-xl font-bold text-brand-900">
          Aucun profil ne correspond
        </h3>
        <p className="mt-1 text-sm text-ink-light">
          Essayez d&apos;élargir vos critères de recherche (âge, pays, origine...).
        </p>
      </div>
    );
  }

  return (
    <div className="mt-6">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-ink-light">
          {profiles.length} profil{profiles.length > 1 ? "s" : ""} trouvé
          {profiles.length > 1 ? "s" : ""}
          {isFetching && (
            <span className="ml-2 inline-flex items-center gap-1 text-xs text-gold-700">
              <RefreshCw className="h-3 w-3 animate-spin" /> mise à jour...
            </span>
          )}
        </p>
      </div>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {profiles.map((profile) => (
          <ProfileCard
            key={profile.id}
            profile={profile}
            onSelect={onSelect}
          />
        ))}
      </div>
    </div>
  );
}
