import { useState } from "react";
import { Filter, RotateCcw, Search, SlidersHorizontal } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { ProfileFilters } from "@/lib/types";

const COUNTRIES = [
  "Sénégal",
  "Mali",
  "Mauritanie",
  "France",
  "États-Unis",
  "Canada",
  "Belgique",
  "Espagne",
  "Italie",
];

const MARITAL_STATUS = ["Célibataire", "Divorcé(e)", "Veuf(ve)"];

type FilterBarProps = {
  filters: ProfileFilters;
  onChange: (filters: ProfileFilters) => void;
};

export function FilterBar({ filters, onChange }: FilterBarProps) {
  const [open, setOpen] = useState(false);

  const set = (key: keyof ProfileFilters, value: string) => {
    onChange({ ...filters, [key]: value });
  };

  const activeCount = Object.values(filters).filter(
    (value) => value !== undefined && String(value).trim() !== "",
  ).length;

  const reset = () => onChange({});

  return (
    <section className="rounded-3xl border border-brand-900/10 bg-white p-4 shadow-soft sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-brand-400" />
          <Input
            value={filters.q ?? ""}
            onChange={(e) => set("q", e.target.value)}
            placeholder="Rechercher par prénom ou nom..."
            aria-label="Rechercher un profil"
            className="h-12 rounded-xl border-brand-900/10 bg-cream-50/70 pl-10"
          />
        </div>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          className="flex h-12 items-center justify-center gap-2 rounded-xl border border-brand-900/15 bg-cream-50/70 px-4 text-sm font-semibold text-brand-900 transition-colors hover:border-gold-400 lg:hidden"
        >
          <SlidersHorizontal className="h-4 w-4 text-gold-600" />
          Filtres
          {activeCount > 0 && (
            <span className="rounded-full bg-gold-500 px-2 py-0.5 text-[11px] font-bold text-brand-950">
              {activeCount}
            </span>
          )}
        </button>

        {activeCount > 0 && (
          <button
            type="button"
            onClick={reset}
            className="hidden h-12 items-center gap-2 rounded-xl px-3 text-sm font-semibold text-brand-700 transition-colors hover:bg-brand-50 lg:flex"
          >
            <RotateCcw className="h-4 w-4" /> Réinitialiser
          </button>
        )}
      </div>

      <div
        className={`${open ? "grid" : "hidden lg:grid"} mt-4 grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4`}
      >
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
            Genre
          </label>
          <Select
            value={filters.gender || "all"}
            onValueChange={(v) => set("gender", v === "all" ? "" : v)}
          >
            <SelectTrigger className="h-11 rounded-xl border-brand-900/10 bg-cream-50/70">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous</SelectItem>
              <SelectItem value="Femme">Femmes</SelectItem>
              <SelectItem value="Homme">Hommes</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
              Âge min
            </label>
            <Input
              type="number"
              min={18}
              max={99}
              value={filters.minAge ?? ""}
              onChange={(e) => set("minAge", e.target.value)}
              placeholder="18"
              className="h-11 rounded-xl border-brand-900/10 bg-cream-50/70"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
              Âge max
            </label>
            <Input
              type="number"
              min={18}
              max={99}
              value={filters.maxAge ?? ""}
              onChange={(e) => set("maxAge", e.target.value)}
              placeholder="99"
              className="h-11 rounded-xl border-brand-900/10 bg-cream-50/70"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
            Pays
          </label>
          <Select
            value={filters.country || "all"}
            onValueChange={(v) => set("country", v === "all" ? "" : v)}
          >
            <SelectTrigger className="h-11 rounded-xl border-brand-900/10 bg-cream-50/70">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Tous les pays</SelectItem>
              {COUNTRIES.map((country) => (
                <SelectItem key={country} value={country}>
                  {country}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
            Ville
          </label>
          <Input
            value={filters.city ?? ""}
            onChange={(e) => set("city", e.target.value)}
            placeholder="Dakar, Paris..."
            className="h-11 rounded-xl border-brand-900/10 bg-cream-50/70"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
            Village / région d&apos;origine
          </label>
          <Input
            value={filters.originVillage ?? ""}
            onChange={(e) => set("originVillage", e.target.value)}
            placeholder="Kayes, Bakel, Ballou..."
            className="h-11 rounded-xl border-brand-900/10 bg-cream-50/70"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
            Situation matrimoniale
          </label>
          <Select
            value={filters.maritalStatus || "all"}
            onValueChange={(v) => set("maritalStatus", v === "all" ? "" : v)}
          >
            <SelectTrigger className="h-11 rounded-xl border-brand-900/10 bg-cream-50/70">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">Toutes</SelectItem>
              {MARITAL_STATUS.map((status) => (
                <SelectItem key={status} value={status}>
                  {status}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-end lg:hidden">
          <button
            type="button"
            onClick={reset}
            className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-brand-900/15 text-sm font-semibold text-brand-900"
          >
            <RotateCcw className="h-4 w-4" /> Réinitialiser
          </button>
        </div>
      </div>

      <div className="mt-4 hidden items-center gap-2 text-xs text-ink-light lg:flex">
        <Filter className="h-3.5 w-3.5 text-gold-600" />
        Les résultats se mettent à jour automatiquement selon vos critères.
      </div>
    </section>
  );
}
