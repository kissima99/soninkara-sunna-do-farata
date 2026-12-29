import { useState } from "react";
import { Sparkles, Heart, Hands, Star } from "lucide-react";
import { Button } from "@/components/ui/button";

type WelcomeScreenProps = {
  firstName: string;
  onContinue: () => void;
};

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ firstName, onContinue }) => {
  const [showContent, setShowContent] = useState(false);

  // Trigger animation after mount
  // eslint-disable-next-line react-hooks/rules-of-hooks
  (() => {
    const timer = setTimeout(() => setShowContent(true), 100);
    return () => clearTimeout(timer);
  })();

  return (
    <div className="fixed inset-0 z-[100] bg-white flex items-center justify-center">
      <div className="relative w-full max-w-md p-8 text-center">
        {/* Decorative elements */}
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-gold-500 to-transparent" />
        <div className="absolute bottom-0 right-0 w-full h-1 bg-gradient-to-r from-transparent via-gold-500 to-transparent" />

        <div className="relative z-10">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-indigo-900 text-gold-500 mb-6 animate-bounce">
            <Star className="w-8 h-8" />
          </div>

          <h1 className="font-playfair text-3xl font-bold text-indigo-900 mb-2">
            Ha Bismillah, {firstName} !
          </h1>

          <p className="text-indigo-600 text-lg font-medium mb-6 leading-relaxed">
            Bienvenue dans la famille SONINKARA SUNNA DO FARATA. Que cette
            plateforme soit le lien béni qui vous guidera vers votre moitié.
          </p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
              <Heart className="w-5 h-5 text-gold-500 mb-2" />
              <p className="text-xs text-indigo-700 font-medium">Respect & Pudeur</p>
            </div>
            <div className="p-4 bg-indigo-50 rounded-xl border border-indigo-100">
              <Hands className="w-5 h-5 text-gold-500 mb-2" />
              <p className="text-xs text-indigo-700 font-medium">Sunna & Farata</p>
            </div>
          </div>

          <Button
            onClick={onContinue}
            className="w-full bg-indigo-900 text-white text-lg font-semibold py-4 rounded-xl hover:bg-indigo-800 transition-all shadow-lg shadow-indigo-200 flex items-center justify-center gap-2"
          >
            Découvrir les profils
            <Sparkles className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
};