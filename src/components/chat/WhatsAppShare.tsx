import { useState } from "react";
import { Phone, Share2, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { messagesApi } from "@/lib/api";

type WhatsAppShareProps = {
  phoneNumber: string;
  whatsappShared: boolean;
  currentUserId: string;
  profileId: string;
};

export const WhatsAppShare: React.FC<WhatsAppShareProps> = ({
  phoneNumber,
  whatsappShared,
  currentUserId,
  profileId,
}) => {
  const [shared, setShared] = useState(whatsappShared);
  const [showWhatsAppCard, setShowWhatsAppCard] = useState(false);

  const handleShareWhatsApp = async () => {
    if (!phoneNumber) {
      alert("Ce membre n'a pas partagé son numéro WhatsApp.");
      return;
    }

    try {
      await messagesApi.send({
        senderId: currentUserId,
        receiverId: profileId,
        content: "Je souhaite entrer en contact via WhatsApp.",
        whatsappShared: true,
      });
      setShared(true);
      setShowWhatsAppCard(true);
    } catch (error) {
      console.error("Error sharing WhatsApp:", error);
      alert("Erreur lors du partage. Veuillez réessayer.");
    }
  };

  const openWhatsApp = () => {
    const cleanNumber = phoneNumber.replace(/\s/g, "").replace("+", "");
    window.open(`https://wa.me/${cleanNumber}`, "_blank");
  };

  if (!phoneNumber) {
    return (
      <Button
        variant="outline"
        disabled
        className="w-full text-indigo-600 border-indigo-200 hover:bg-indigo-50 flex items-center justify-center gap-2"
      >
        <Phone className="w-4 h-4" />
        WhatsApp non disponible
      </Button>
    );
  }

  return (
    <div className="space-y-3">
      {!shared ? (
        <Button
          onClick={handleShareWhatsApp}
          className="w-full bg-green-500 text-white flex items-center justify-center gap-2 shadow-lg shadow-green-200 hover:bg-green-600"
        >
          <Phone className="w-4 h-4" />
          Partager mon WhatsApp
        </Button>
      ) : (
        <div className="bg-green-50 border border-green-200 rounded-xl p-4">
          <div className="flex items-center gap-3 mb-3">
            <CheckCircle2 className="w-5 h-5 text-green-500" />
            <span className="text-sm font-medium text-green-800">
              WhatsApp partagé avec ce membre
            </span>
          </div>
          <Button
            onClick={openWhatsApp}
            className="w-full bg-green-600 text-white flex items-center justify-center gap-2 shadow-lg shadow-green-200 hover:bg-green-700"
          >
            <ArrowRight className="w-4 h-4" />
            Continuer la discussion sur WhatsApp
          </Button>
          <p className="text-xs text-green-600 mt-3 text-center">
            Ouverture de WhatsApp dans une nouvelle fenêtre
          </p>
        </div>
      )}
    </div>
  );
};