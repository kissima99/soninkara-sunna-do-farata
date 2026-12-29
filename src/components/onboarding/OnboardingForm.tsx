import { useState } from "react";
import { ArrowRight, ArrowLeft, Mail, Phone, User, MapPin, GraduationCap, Briefcase, Building, Image, Eye, EyeOff, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectItem } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";

const steps = [
  { id: "personal", title: "Informations personnelles" },
  { id: "location", title: "Lieu de résidence" },
  { id: "contact", title: "Contact" },
  { id: "background", title: "Situation & Éducation" },
  { id: "presentation", title: "Présentation" },
  { id: "photo", title: "Photo de profil" },
];

type FormData = {
  firstName: string;
  lastName: string;
  gender: "Homme" | "Femme";
  age: number;
  country: string;
  city: string;
  originVillage: string;
  phone: string;
  maritalStatus: string;
  education: string;
  profession: string;
  religiousPractice: string;
  bio: string;
  profilePhoto: string | null;
  photoBlurred: boolean;
  photoVisibleOnRequest: boolean;
};

const initialData: FormData = {
  firstName: "",
  lastName: "",
  gender: "Homme",
  age: 25,
  country: "",
  city: "",
  originVillage: "",
  phone: "",
  maritalStatus: "Célibataire",
  education: "",
  profession: "",
  religiousPractice: "",
  bio: "",
  profilePhoto: null,
  photoBlurred: false,
  photoVisibleOnRequest: false,
};

const genderOptions = [
  { value: "Homme", label: "Homme" },
  { value: "Femme", label: "Femme" },
];

const maritalStatusOptions = [
  { value: "Célibataire", label: "Célibataire" },
  { value: "Divorcé", label: "Divorcé(e)" },
  { value: "Veuf", label: "Veuf(ve)" },
];

const educationOptions = [
  { value: "Aucun", label: "Aucun diplôme" },
  { value: "CEPE", label: "CEPE" },
  { value: "BEPC", label: "BEPC" },
  { value: "BAC", label: "Baccalauréat" },
  { value: "Licence", label: "Licence" },
  { value: "Master", label: "Master" },
  { value: "Doctorat", label: "Doctorat" },
];

const religiousPracticeOptions = [
  { value: "Pratiquant", label: "Pratiquant(e)" },
  { value: "Très pratiquant", label: "Très pratiquant(e)" },
  { value: "Modéré", label: "Modéré(e)" },
];

type StepProps = {
  data: FormData;
  setData: (data: FormData) => void;
};

const PersonalStep: React.FC<StepProps> = ({ data, setData }) => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="space-y-2">
        <Label>Prénom</Label>
        <Input
          value={data.firstName}
          onChange={(e) => setData({ ...data, firstName: e.target.value })}
          placeholder="Votre prénom"
          required
        />
      </div>
      <div className="space-y-2">
        <Label>Nom</Label>
        <Input
          value={data.lastName}
          onChange={(e) => setData({ ...data, lastName: e.target.value })}
          placeholder="Votre nom"
          required
        />
      </div>
    </div>
    <div className="space-y-2">
      <Label>Genre</Label>
      <Select
        value={data.gender}
        onValueChange={(value) => setData({ ...data, gender: value as "Homme" | "Femme" })}
      >
        {genderOptions.map((opt) => (
          <SelectItem key={opt.value} value={opt.value}>
            {opt.label}
          </SelectItem>
        ))}
      </Select>
    </div>
    <div className="space-y-2">
      <Label>Âge</Label>
      <Input
        type="number"
        value={data.age}
        onChange={(e) => setData({ ...data, age: parseInt(e.target.value) || 0 })}
        min="18"
        max="100"
        required
      />
    </div>
  </div>
);

const LocationStep: React.FC<StepProps> = ({ data, setData }) => (
  <div className="space-y-6">
    <div className="space-y-2">
      <Label>Pays de résidence</Label>
      <Input
        value={data.country}
        onChange={(e) => setData({ ...data, country: e.target.value })}
        placeholder="Ex: Sénégal, Mali, France, USA..."
        required
      />
    </div>
    <div className="space-y-2">
      <Label>Ville</Label>
      <Input
        value={data.city}
        onChange={(e) => setData({ ...data, city: e.target.value })}
        placeholder="Ex: Dakar, Bamako, Paris, New York..."
        required
      />
    </div>
    <div className="space-y-2">
      <Label>Village / Région d'origine soninké (optionnel)</Label>
      <Input
        value={data.originVillage}
        onChange={(e) => setData({ ...data, originVillage: e.target.value })}
        placeholder="Ex: Kayes, Bakel, Ballou, Kolda..."
      />
      <p className="text-xs text-muted-foreground">
        Votre village d'origine aide les membres à vous identifier plus facilement.
      </p>
    </div>
  </div>
);

const ContactStep: React.FC<StepProps> = ({ data, setData }) => (
  <div className="space-y-6">
    <div className="space-y-2">
      <Label>Numéro de téléphone / WhatsApp</Label>
      <div className="relative">
        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">+</span>
        <Input
          value={data.phone}
          onChange={(e) => setData({ ...data, phone: e.target.value })}
          placeholder="77 123 45 67"
          className="pl-8"
          required
        />
      </div>
      <p className="text-xs text-muted-foreground">
        Votre numéro reste privé par défaut. Il ne sera jamais affiché publiquement.
      </p>
    </div>
  </div>
);

const BackgroundStep: React.FC<StepProps> = ({ data, setData }) => (
  <div className="space-y-6">
    <div className="space-y-2">
      <Label>Situation matrimoniale</Label>
      <Select
        value={data.maritalStatus}
        onValueChange={(value) => setData({ ...data, maritalStatus: value })}
      >
        {maritalStatusOptions.map((opt) => (
          <Select.Item key={opt.value} value={opt.value}>
            {opt.label}
          </Select.Item>
        ))}
      </Select>
    </div>
    <div className="space-y-2">
      <Label>Niveau d'étude</Label>
      <Select
        value={data.education}
        onValueChange={(value) => setData({ ...data, education: value })}
      >
        {educationOptions.map((opt) => (
          <Select.Item key={opt.value} value={opt.value}>
            {opt.label}
          </Select.Item>
        ))}
      </Select>
    </div>
    <div className="space-y-2">
      <Label>Profession</Label>
      <Input
        value={data.profession}
        onChange={(e) => setData({ ...data, profession: e.target.value })}
        placeholder="Ex: Enseignant, Ingénieur, Commerçant..."
        required
      />
    </div>
    <div className="space-y-2">
      <Label>Pratique religieuse</Label>
      <Select
        value={data.religiousPractice}
        onValueChange={(value) => setData({ ...data, religiousPractice: value })}
      >
        {religiousPracticeOptions.map((opt) => (
          <Select.Item key={opt.value} value={opt.value}>
            {opt.label}
          </Select.Item>
        ))}
      </Select>
    </div>
  </div>
);

const PresentationStep: React.FC<StepProps> = ({ data, setData }) => (
  <div className="space-y-6">
    <div className="space-y-2">
      <Label>Qui êtes-vous et que recherchez-vous ?</Label>
      <Textarea
        value={data.bio}
        onChange={(e) => setData({ ...data, bio: e.target.value })}
        placeholder="Parlez de vous, de vos valeurs, de ce que vous recherchez chez un conjoint..."
        className="min-h-[200px]"
        required
      />
      <p className="text-xs text-muted-foreground">
        Soyez sincère et respectueux. Cette présentation aidera les autres membres à vous connaître.
      </p>
    </div>
  </div>
);

const PhotoStep: React.FC<StepProps> = ({ data, setData }) => (
  <div className="space-y-6">
    <div className="space-y-2">
      <Label>Photo de profil</Label>
      <div className="flex flex-col items-center gap-4">
        <div className="relative group">
          <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-indigo-100 bg-gray-100 relative">
            {data.profilePhoto ? (
              <img
                src={data.profilePhoto}
                alt="Profil"
                className="w-full h-full object-cover"
                style={{ filter: data.photoBlurred ? "blur(12px)" : "none" }}
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <User className="w-12 h-12" />
              </div>
            )}
            {data.photoBlurred && (
              <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                <span className="text-white text-xs font-medium">Floutée</span>
              </div>
            )}
            <div className="absolute bottom-0 right-0 bg-white p-1 rounded-full shadow-lg">
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setData({ ...data, profilePhoto: URL.createObjectURL(file) });
                  }
                }}
              />
              <label className="cursor-pointer w-8 h-8 rounded-full bg-indigo-900 text-white flex items-center justify-center text-xs hover:bg-indigo-800 transition-colors">
                <Image className="w-4 h-4" />
              </label>
            </div>
          </div>
        </div>
      </div>
    </div>
    <div className="space-y-2 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
      <div className="flex items-start gap-3">
        <Switch
          checked={data.photoBlurred}
          onCheckedChange={(checked) => setData({ ...data, photoBlurred: checked })}
        />
        <div>
          <Label className="text-sm font-medium">Flouter ma photo</Label>
          <p className="text-xs text-muted-foreground">
            Votre photo sera floutée par défaut. Les membres pourront demander à la voir.
          </p>
        </div>
      </div>
      <div className="flex items-start gap-3">
        <Switch
          checked={data.photoVisibleOnRequest}
          onCheckedChange={(checked) => setData({ ...data, photoVisibleOnRequest: checked })}
        />
        <div>
          <Label className="text-sm font-medium">Visible sur demande</Label>
          <p className="text-xs text-muted-foreground">
            Votre photo ne sera visible que si vous l'acceptez.
          </p>
        </div>
      </div>
    </div>
  </div>
);

const stepComponents: Record<string, React.FC<StepProps>> = {
  personal: PersonalStep,
  location: LocationStep,
  contact: ContactStep,
  background: BackgroundStep,
  presentation: PresentationStep,
  photo: PhotoStep,
};

export const OnboardingForm: React.FC<{ onComplete: (data: FormData) => void }> = ({ onComplete }) => {
  const [stepIndex, setStepIndex] = useState(0);
  const [data, setData] = useState<FormData>(initialData);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const currentStep = steps[stepIndex];
  const StepComponent = stepComponents[currentStep.id];

  const handleNext = () => {
    if (stepIndex < steps.length - 1) {
      setStepIndex((prev) => prev + 1);
    } else {
      setIsSubmitting(true);
      onComplete(data);
    }
  };

  const handleBack = () => {
    if (stepIndex > 0) {
      setStepIndex((prev) => prev - 1);
    }
  };

  const progress = ((stepIndex + 1) / steps.length) * 100;

  return (
    <div className="min-h-screen bg-cream-50 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden border border-indigo-100">
        {/* Header */}
        <div className="bg-indigo-900 p-6 text-white">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 bg-gold-500 rounded-lg flex items-center justify-center">
              <User className="w-5 h-5" />
            </div>
            <h2 className="font-playfair text-xl font-bold">Créer votre profil</h2>
          </div>
          <p className="text-indigo-200 text-sm">
            Rejoignez la communauté SONINKARA SUNNA DO FARATA
          </p>
        </div>

        {/* Progress */}
        <div className="p-6 border-b border-indigo-50">
          <div className="flex justify-between text-sm mb-2">
            <span className="text-indigo-900 font-medium">{currentStep.title}</span>
            <span className="text-muted-foreground">
              Étape {stepIndex + 1} sur {steps.length}
            </span>
          </div>
          <div className="w-full bg-indigo-100 rounded-full h-2">
            <div
              className="bg-gold-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>

        {/* Step Content */}
        <div className="p-8 min-h-[400px]">
          <StepComponent data={data} setData={setData} />
        </div>

        {/* Footer Navigation */}
        <div className="bg-white p-6 border-t border-indigo-50 flex justify-between items-center">
          {stepIndex > 0 && (
            <Button
              variant="outline"
              onClick={handleBack}
              className="text-indigo-900 border-indigo-200 hover:bg-indigo-50"
            >
              <ArrowLeft className="w-4 h-4 mr-2" /> Précédent
            </Button>
          )}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground hidden sm:block">
              {stepIndex + 1} / {steps.length}
            </span>
            <Button
              onClick={handleNext}
              className="bg-indigo-900 text-white hover:bg-indigo-800 flex items-center gap-2"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Enregistrement..." : stepIndex === steps.length - 1 ? "Terminer" : "Suivant"}
              <ArrowRight className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};