import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { WelcomeScreen } from "@/components/onboarding/WelcomeScreen";

const Welcome = () => {
  const navigate = useNavigate();

  useEffect(() => {
    const stored = localStorage.getItem("soninkara_user");
    if (!stored) {
      navigate("/onboarding");
      return;
    }
    const user = JSON.parse(stored);
    if (!user.onboardingCompleted) {
      navigate("/onboarding");
    }
  }, [navigate]);

  const user = JSON.parse(localStorage.getItem("soninkara_user") || "{}");

  if (!user.first_name) {
    return null;
  }

  return (
    <div className="min-h-screen bg-cream-50 flex items-center justify-center">
      <WelcomeScreen
        firstName={user.first_name}
        onContinue={() => navigate("/")}
      />
    </div>
  );
};

export default Welcome;