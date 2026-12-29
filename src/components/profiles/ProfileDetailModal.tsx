import { useState } from "react";
import { X, MessageCircle, Phone, MapPin, Briefcase, ShieldCheck, GraduationCap, Heart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { WhatsAppShare } from "@/components/chat/WhatsAppShare";

type ProfileDetailModalProps = {
  profile: {
    id: string;
    first_name: string;
    last_name: string;
    age: number;
    country: string;
    city: string;
    origin_village?: string | null;
    marital_status: string;
    education: string;
    profession: string;
    religious_practice: string;
    bio: string;
    profile_photo_url: string | null;
    photo_blurred: boolean;
    photo_visible_on_request: boolean;
    is_verified: boolean;
    whatsapp_shared: boolean;
    whatsapp_number?: string | null;
  };
  currentUserId: string;
  onMessageClick: () => void;
};

export const ProfileDetailModal: React.FC<ProfileDetailModalProps> = ({
  profile,
  currentUserId,
  onMessageClick,
}) => {
  const [photoVisible, setPhotoVisible] = useState(false);

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="hidden" />
      </DialogTrigger>
      <DialogContent className="max-w-lg p-0 bg-white">
        <div className="relative h-64 overflow-hidden">
          {profile.profile_photo_url ? (
            <img
              src={profile.profile_photo_url}
              alt={profile.first_name}
              className="w-full h-full object-cover"
              style={{ filter: profile.photo_blurred && !photoVisible ? "blur(12px)" : "none" }}
            />
          ) : (
            <div className="w-full h-full bg-indigo-50 flex items-center justify-center">
              <div className="w-24 h-24 rounded-full bg-indigo-200 flex items-center justify-center text-indigo-600">
                <span className="text-2xl font-bold">
                  {profile.first_name[0]}{profile.last_name[0]}
                </span>
              </div>
            </div>
          )}
          {profile.photo_blurred && !photoVisible && (
            <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
              <button
                onClick={() => setPhotoVisible(true)}
                className="bg-white text-indigo-900 px-6 py-2 rounded-lg text-sm font-medium hover:bg-gold-500 transition-colors shadow-lg"
              >
                Voir la photo
              </button>
            </div>
          )}
          {profile.is_verified && (
            <div className="absolute top-4 right-4 bg-gold-500 text-white px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" />
              Vérifié
            </div>
          )}
        </div>

        <div className="p-6">
          <DialogHeader>
            <DialogTitle className="font-playfair text-2xl font-bold text-indigo-900">
              {profile.first_name} {profile.last_name[0]}.
            </DialogTitle>
            <DialogDescription className="text-indigo-600 font-medium">
              {profile.age} ans • {profile.city}, {profile.country}
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 mt-4">
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4" />
              <span>{profile.city}, {profile.country}</span>
              {profile.origin_village && (
                <span className="ml-2 text-xs bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded">
                  Origine: {profile.origin_village}
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-indigo-50 rounded-xl">
                <div className="text-xs text-indigo-600 font-medium mb-1">Profession</div>
                <div className="text-sm text-indigo-900">{profile.profession}</div>
              </div>
              <div className="p-3 bg-indigo-50 rounded-xl">
                <div className="text-xs text-indigo-600 font-medium mb-1">Éducation</div>
                <div className="text-sm text-indigo-900">{profile.education}</div>
              </div>
              <div className="p-3 bg-indigo-50 rounded-xl">
                <div className="text-xs text-indigo-600 font-medium mb-1">Situation</div>
                <div className="text-sm text-indigo-900">{profile.marital_status}</div>
              </div>
              <div className="p-3 bg-indigo-50 rounded-xl">
                <div className="text-xs text-indigo-600 font-medium mb-1">Pratique religieuse</div>
                <div className="text-sm text-indigo-900">{profile.religious_practice}</div>
              </div>
            </div>

            <div className="pt-4 border-t border-indigo-50">
              <div className="text-xs text-indigo-600 font-medium mb-2">Présentation</div>
              <p className="text-indigo-700 leading-relaxed">{profile.bio}</p>
            </div>
          </div>

          <div className="p-6 bg-indigo-50 border-t border-indigo-100">
            <div className="space-y-3">
              <Button
                onClick={onMessageClick}
                className="w-full bg-indigo-900 text-white flex items-center justify-center gap-2 shadow-lg shadow-indigo-200 hover:bg-indigo-800"
              >
                <MessageCircle className="w-4 h-4" />
                Envoyer un message
              </Button>
              <WhatsAppShare
                phoneNumber={profile.whatsapp_number || ""}
                whatsappShared={profile.whatsapp_shared}
                currentUserId={currentUserId}
                profileId={profile.id}
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end p-4 border-t border-indigo-50">
          <button
            onClick={() => {}}
            className="text-indigo-600 hover:text-indigo-900 font-medium"
          >
            Fermer
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};