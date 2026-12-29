import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { OnboardingForm } from "@/components/onboarding/OnboardingForm";
import { authApi } from "@/lib/api";

const Onboarding = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleComplete = async (data: any) => {
    setIsSubmitting(true);
    try {
      const response = await authApi.register({
        email: `${data.firstName.toLowerCase()}.${data.lastName.toLowerCase()}@soninkara.com`,
        phone: data.phone,
        password: "temp_password_" + Date.now(),
        first_name: data.firstName,
        last_name: data.lastName,
        gender: data.gender,
        age: data.age,
        country: data.country,
        city: data.city,
        origin_village: data.originVillage || null,
        marital_status: data.maritalStatus,
        education: data.education,
        profession: data.profession,
        religious_practice: data.religiousPractice,
        bio: data.bio,
        profile_photo_url: data.profilePhoto,
        photo_blurred: data.photoBlurred,
        photo_visible_on_request: data.photoVisibleOnRequest,
        whatsapp_number: data.phone,
      });

      const user = {
        ...response.user,
        onboardingCompleted: true,
      };
      localStorage.setItem("soninkara_user", JSON.stringify(user));
      navigate("/welcome");
    } catch (error) {
      console.error("Registration error:", error);
      alert("Erreur lors de l'inscription. Veuillez réessayer.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream-50">
      <div className="flex items-center justify-center min-h-screen px-4">
        <div className="w-full max-w-md">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-indigo-900 rounded-2xl flex items-center justify-center mx-auto mb-4">
              <span className="text-gold-500 font-bold text-2xl">S</span>
            </div>
            <h1 className="font-playfair text-3xl font-bold text-indigo-900 mb-2">
              SONINKARA SUNNA DO FARATA
            </h1>
            <p className="text-indigo-600">
              Rejoignez la communauté pour trouver votre moitié
            </p>
          </div>

          <OnboardingForm onComplete={handleComplete} />
        </div>
      </div>
    </div>
  );
};

export default Onboarding;