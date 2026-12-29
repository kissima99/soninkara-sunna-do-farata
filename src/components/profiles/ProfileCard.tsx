import { Link } from "react-router-dom";
import { Briefcase, MapPin, ShieldCheck, Clock } from "lucide-react";

type ProfileCardProps = {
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

export const ProfileCard: React.FC<ProfileCardProps> = ({
  id,
  first_name,
  last_name,
  age,
  country,
  city,
  profession,
  profile_photo_url,
  photo_blurred,
  is_verified,
  origin_village,
}) => {
  return (
    <Link to={`/profile/${id}`} className="group block">
      <div className="bg-white rounded-2xl overflow-hidden border border-indigo-50 shadow-sm hover:shadow-md transition-all duration-300">
        <div className="relative h-48 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-t from-indigo-900/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
            <button className="bg-white text-indigo-900 px-4 py-2 rounded-lg text-sm font-medium hover:bg-gold-500 transition-colors">
              Voir le profil
            </button>
          </div>
          {profile_photo_url ? (
            <img
              src={profile_photo_url}
              alt={first_name}
              className="w-full h-full object-cover"
              style={{ filter: photo_blurred ? "blur(12px)" : "none" }}
            />
          ) : (
            <div className="w-full h-full bg-indigo-50 flex items-center justify-center">
              <div className="w-16 h-16 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-600">
                <span className="text-lg font-bold">{first_name[0]}{last_name[0]}</span>
              </div>
            </div>
          )}
          {photo_blurred && (
            <div className="absolute inset-0 bg-black/30 flex items-center justify-center">
              <span className="text-white text-xs font-medium bg-black/50 px-2 py-1 rounded">
                Photo floutée
              </span>
            </div>
          )}
        </div>

        <div className="p-5">
          <div className="flex justify-between items-start mb-2">
            <div>
              <h3 className="font-playfair text-lg font-bold text-indigo-900">
                {first_name} {last_name[0]}.
              </h3>
              <p className="text-sm text-indigo-600 font-medium">{age} ans</p>
            </div>
            {is_verified && (
              <div className="flex items-center gap-1 text-gold-500 bg-gold-100 px-2 py-1 rounded-lg">
                <ShieldCheck className="w-3 h-3" />
                <span className="text-xs font-bold">Vérifié</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 text-sm text-muted-foreground mb-3">
            <MapPin className="w-4 h-4" />
            <span>{city}, {country}</span>
            {origin_village && (
              <span className="text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
                {origin_village}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 text-sm text-indigo-700 font-medium mb-4">
            <Briefcase className="w-4 h-4" />
            <span>{profession}</span>
          </div>

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Actif récemment
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
};