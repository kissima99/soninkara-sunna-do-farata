import { useState } from "react";
import { Search, Filter, X, User, Calendar, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectItem } from "@/components/ui/select";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Separator } from "@/components/ui/separator";

const GENDER_OPTIONS = [
  { value: "", label: "Tous" },
  { value: "Homme", label: "Homme" },
  { value: "Femme", label: "Femme" },
];

const MARITAL_STATUS_OPTIONS = [
  { value: "", label: "Tous" },
  { value: "Célibataire", label: "Célibataire" },
  { value: "Divorcé", label: "Divorcé(e)" },
  { value: "Veuf", label: "Veuf(ve)" },
];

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
  "Autre",
];

type FilterBarProps = {
  onFiltersChange: (filters: {
    gender: string;
    minAge: string;
    maxAge: string;
    country: string;
    city: string;
    originVillage: string;
    maritalStatus: string;
  }) => void;
};

export const FilterBar: React.FC<FilterBarProps> = ({ onFiltersChange }) => {
  const [open, setOpen] = useState(false);
  const [filters, setFilters] = useState({
    gender: "",
    minAge: "",
    maxAge: "",
    country: "",
    city: "",
    originVillage: "",
    maritalStatus: "",
  });

  const hasActiveFilters = Object.values(filters).some((v) => v !== "");

  const handleChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  return (
    <div className="flex flex-col lg:flex-row lg:items-center gap-4 mb-6">
      <div className="flex-1">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-400 w-4 h-4" />
          <Input
            placeholder="Rechercher un profil..."
            className="pl-10"
            onChange={(e) => handleChange("city", e.target.value)}
          />
        </div>
      </div>

      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger asChild>
          <Button variant="outline" className="w-full lg:w-auto">
            <Filter className="w-4 h-4 mr-2" />
            Filtres
            {hasActiveFilters && (
              <span className="ml-2 bg-gold-100 text-gold-700 text-xs px-2 py-0.5 rounded">
                {Object.values(filters).filter((v) => v !== "").length}
              </span>
            )}
          </Button>
        </SheetTrigger>
        <SheetContent className="sm:max-w-md">
          <SheetHeader>
            <SheetTitle>Filtres de recherche</SheetTitle>
          </SheetHeader>
          <div className="space-y-4 p-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-indigo-900">Genre</label>
              <Select
                value={filters.gender}
                onValueChange={(v) => handleChange("gender", v)}
              >
                {GENDER_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </SelectItem>
                                  ))}
                                </Select>
                              </div>
                  
                              <div className="space-y-2">
                                <label className="text-sm font-medium text-indigo-900">Tranche d'âge</label>
              <div className="grid grid-cols-2 gap-2">
                <Input
                  type="number"
                  placeholder="Min"
                  value={filters.minAge}
                  onChange={(e) => handleChange("minAge", e.target.value)}
                />
                <Input
                  type="number"
                  placeholder="Max"
                  value={filters.maxAge}
                  onChange={(e) => handleChange("maxAge", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-indigo-900">Pays</label>
              <Select value={filters.country} onValueChange={(v) => handleChange("country", v)}>
                {COUNTRIES.map((c) => (
                  <SelectItem key={c} value={c}>
                                      {c}
                                    </SelectItem>
                ))}
              </Select>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-indigo-900">Ville</label>
              <Input
                placeholder="Ex: Dakar, Paris..."
                value={filters.city}
                onChange={(e) => handleChange("city", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-indigo-900">Village d'origine</label>
              <Input
                placeholder="Ex: Kayes, Bakel..."
                value={filters.originVillage}
                onChange={(e) => handleChange("originVillage", e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium text-indigo-900">Situation matrimoniale</label>
              <Select
                value={filters.maritalStatus}
                onValueChange={(v) => handleChange("maritalStatus", v)}
              >
                {MARITAL_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt.value} value={opt.value}>
                                      {opt.label}
                                    </SelectItem>
                                  ))}
                                </Select>
                              </div>
                  
                              <Separator className="my-2" />
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  setFilters({
                    gender: "",
                    minAge: "",
                    maxAge: "",
                    country: "",
                    city: "",
                    originVillage: "",
                    maritalStatus: "",
                  });
                  onFiltersChange({
                    gender: "",
                    minAge: "",
                    maxAge: "",
                    country: "",
                    city: "",
                    originVillage: "",
                    maritalStatus: "",
                  });
                }}
                className="flex-1"
              >
                Réinitialiser
              </Button>
              <Button onClick={() => setOpen(false)} className="flex-1">
                Appliquer
              </Button>
            </div>
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
};