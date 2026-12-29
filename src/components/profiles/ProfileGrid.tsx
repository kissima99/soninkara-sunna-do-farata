import { useState, useEffect } from "react";
import { ProfileCard } from "./ProfileCard";
import { profilesApi } from "@/lib/api";
import { Plus } from "lucide-react";

type Profile = {
  id: string;
  first_name: string;
  last_name: string;
  age: number;
  country: string;
  city: string;
  profession: string;
  profile_photo_url: string | null;
  photo_blurred: boolean;
  is_verified: boolean;
  origin_village?: string | null;
};

export const ProfileGrid: React.FC<{ currentUserId: string }> = ({ currentUserId }) => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    gender: "",
    minAge: "",
    maxAge: "",
    country: "",
    city: "",
    originVillage: "",
    maritalStatus: "",
  });

  useEffect(() => {
    loadProfiles();
  }, [filters]);

  const loadProfiles = async () => {
    setLoading(true);
    try {
      const data = await profilesApi.getAll({
        ...filters,
        excludeId: currentUserId,
      });
      setProfiles(data.profiles || []);
    } catch (error) {
      console.error("Error loading profiles:", error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-900 mb-4"></div>
        <p className="text-indigo-600 font-medium">Chargement des profils...</p>
      </div>
    );
  }

  if (profiles.length === 0) {
    return (
      <div className="text-center py-20">
        <div className="w-16 h-16 bg-indigo-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Plus className="w-8 h-8 text-indigo-600" />
        </div>
        <h3 className="text-lg font-bold text-indigo-900 mb-2">Aucun profil trouvé</h3>
        <p className="text-muted-foreground">
          Essayez d'ajuster vos filtres de recherche.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {profiles.map((profile) => (
        <ProfileCard key={profile.id} {...profile} />
      ))}
    </div>
  );
};