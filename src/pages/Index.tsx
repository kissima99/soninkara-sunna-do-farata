import { useState, useEffect } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { FilterBar } from "@/components/filters/FilterBar";
import { ProfileGrid } from "@/components/profiles/ProfileGrid";
import { ProfileDetailModal } from "@/components/profiles/ProfileDetailModal";
import { ChatInterface } from "@/components/chat/ChatInterface";
import { WelcomeScreen } from "@/components/onboarding/WelcomeScreen";
import { usersApi } from "@/lib/api";

const Index = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [selectedProfile, setSelectedProfile] = useState<any>(null);
  const [showWelcome, setShowWelcome] = useState(false);
  const [showChat, setShowChat] = useState(false);
  const [chatPartner, setChatPartner] = useState<{ id: string; name: string } | null>(null);

  useEffect(() => {
    const checkOnboarding = async () => {
      const stored = localStorage.getItem("soninkara_user");
      if (stored) {
        const user = JSON.parse(stored);
        setCurrentUser(user);
        if (user.onboardingCompleted && !showWelcome) {
          setShowWelcome(true);
        }
      } else {
        navigate("/onboarding");
      }
    };
    checkOnboarding();
  }, [navigate, showWelcome]);

  const handleWelcomeContinue = () => {
    setShowWelcome(false);
  };

  const handleProfileClick = (profile: any) => {
    setSelectedProfile(profile);
  };

  const handleMessageClick = () => {
    if (selectedProfile) {
      setChatPartner({ id: selectedProfile.id, name: selectedProfile.first_name });
      setShowChat(true);
      setSelectedProfile(null);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50 text-indigo-900">
      {currentUser && (
        <Navbar currentUser={currentUser} onLogout={() => {
          localStorage.removeItem("soninkara_user");
          navigate("/onboarding");
        }} />
      )}

      {showWelcome && currentUser && (
        <WelcomeScreen
          firstName={currentUser.first_name}
          onContinue={handleWelcomeContinue}
        />
      )}

      {!showWelcome && currentUser && (
        <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6 mb-8">
            <div>
              <h1 className="font-playfair text-3xl font-bold mb-2">
                Découvrez les profils
              </h1>
              <p className="text-indigo-600">
                Trouvez votre moitié selon les valeurs de la Sunna et du Farata
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => navigate("/profile")}
                className="px-4 py-2 bg-white text-indigo-900 border border-indigo-200 rounded-xl text-sm font-medium hover:bg-indigo-50 transition-colors"
              >
                Mon Profil
              </button>
            </div>
          </div>

          <FilterBar
            onFiltersChange={() => {}}
          />

          <ProfileGrid currentUserId={currentUser.id} />
        </div>
      )}

      {selectedProfile && currentUser && (
        <ProfileDetailModal
          profile={selectedProfile}
          currentUserId={currentUser.id}
          onMessageClick={handleMessageClick}
        />
      )}

      {showChat && chatPartner && (
        <div className="fixed inset-0 z-50 bg-white/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl h-[90vh] flex flex-col border border-indigo-100">
            <div className="p-4 border-b border-indigo-50 flex justify-between items-center bg-indigo-50">
              <button
                onClick={() => setShowChat(false)}
                className="flex items-center gap-2 text-indigo-600 hover:text-indigo-900 font-medium"
              >
                ← Retour aux profils
              </button>
              <h2 className="font-playfair text-lg font-bold text-indigo-900">
                Discussion avec {chatPartner.name}
              </h2>
            </div>
            <ChatInterface
              currentUserId={currentUser.id}
              partnerUserId={chatPartner.id}
              partnerName={chatPartner.name}
            />
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default Index;