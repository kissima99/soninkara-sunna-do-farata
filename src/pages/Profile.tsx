import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { usersApi } from "@/lib/api";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<any>(null);
  const [editing, setEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("soninkara_user");
    if (!stored) {
      navigate("/onboarding");
      return;
    }
    const currentUser = JSON.parse(stored);
    setUser(currentUser);
  }, [navigate]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const formData = new FormData(e.currentTarget);
      const updates: any = {
        first_name: formData.get("first_name"),
        last_name: formData.get("last_name"),
        age: parseInt(formData.get("age") as string) || 0,
        country: formData.get("country"),
        city: formData.get("city"),
        origin_village: formData.get("origin_village") || null,
        marital_status: formData.get("marital_status"),
        education: formData.get("education"),
        profession: formData.get("profession"),
        religious_practice: formData.get("religious_practice"),
        bio: formData.get("bio"),
        photo_blurred: formData.get("photo_blurred") === "on",
        photo_visible_on_request: formData.get("photo_visible_on_request") === "on",
        whatsapp_number: formData.get("whatsapp_number"),
      };

      const response = await usersApi.update(user.id, updates);
      const updatedUser = { ...user, ...response.user };
      localStorage.setItem("soninkara_user", JSON.stringify(updatedUser));
      setUser(updatedUser);
      setEditing(false);
    } catch (error) {
      console.error("Error updating profile:", error);
      alert("Erreur lors de la mise à jour du profil.");
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-cream-50 text-indigo-900">
      <Navbar currentUser={user} onLogout={() => {
        localStorage.removeItem("soninkara_user");
        navigate("/onboarding");
      }} />

      <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="font-playfair text-3xl font-bold mb-2">Mon Profil</h1>
            <p className="text-indigo-600">
              Gérez vos informations et vos préférences de confidentialité
            </p>
          </div>
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="bg-indigo-900 text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-indigo-800"
            >
              Modifier
            </button>
          )}
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="bg-white rounded-2xl p-6 border border-indigo-50 shadow-sm">
            <div className="flex flex-col md:flex-row gap-6 items-start">
              <div className="flex-1">
                <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-indigo-100 bg-gray-100 mb-4">
                  {user.profile_photo_url ? (
                    <img
                      src={user.profile_photo_url}
                      alt="Profil"
                      className="w-full h-full object-cover"
                      style={{ filter: user.photo_blurred ? "blur(12px)" : "none" }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">
                      <span className="text-4xl">👤</span>
                    </div>
                  )}
                </div>
                {user.photo_blurred && (
                  <p className="text-xs text-indigo-600 font-medium text-center mb-4">
                    Photo floutée - Visible sur demande
                  </p>
                )}
              </div>

              <div className="flex-1 space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-indigo-900">
                    Prénom
                  </label>
                  <input
                    type="text"
                    name="first_name"
                    defaultValue={user.first_name}
                    className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-indigo-900">
                    Nom
                  </label>
                  <input
                    type="text"
                    name="last_name"
                    defaultValue={user.last_name}
                    className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-indigo-900">
                    Âge
                  </label>
                  <input
                    type="number"
                    name="age"
                    defaultValue={user.age}
                    className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-indigo-900">
                    Genre
                  </label>
                  <input
                    type="text"
                    name="gender"
                    defaultValue={user.gender}
                    className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                    disabled
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-indigo-50">
              <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-4">
                Lieu de résidence
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-indigo-900">Pays</label>
                  <input
                    type="text"
                    name="country"
                    defaultValue={user.country}
                    className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                    disabled={!editing}
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-indigo-900">Ville</label>
                  <input
                    type="text"
                    name="city"
                    defaultValue={user.city}
                    className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                    disabled={!editing}
                  />
                </div>
              </div>
            </div>

            <div className="mt-6 pt-6 border-t border-indigo-50">
              <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-4">
                Origine soninké
              </h3>
              <div className="space-y-2">
                <label className="text-sm font-medium text-indigo-900">
                  Village / Région d'origine
                </label>
                <input
                  type="text"
                  name="origin_village"
                  defaultValue={user.origin_village || ""}
                  className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                  placeholder="Ex: Kayes, Bakel, Ballou..."
                  disabled={!editing}
                />
                <p className="text-xs text-indigo-500">
                  Votre village d'origine aide les membres à vous identifier.
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-indigo-50 shadow-sm">
            <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-4">
              Situation & Éducation
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-indigo-900">
                  Situation matrimoniale
                </label>
                <input
                  type="text"
                  name="marital_status"
                  defaultValue={user.marital_status}
                  className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                  disabled={!editing}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-indigo-900">
                  Niveau d'étude
                </label>
                <input
                  type="text"
                  name="education"
                  defaultValue={user.education}
                  className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                  disabled={!editing}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-indigo-900">
                  Profession
                </label>
                <input
                  type="text"
                  name="profession"
                  defaultValue={user.profession}
                  className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                  disabled={!editing}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium text-indigo-900">
                  Pratique religieuse
                </label>
                <input
                  type="text"
                  name="religious_practice"
                  defaultValue={user.religious_practice}
                  className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                  disabled={!editing}
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-indigo-50 shadow-sm">
            <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-4">
              Présentation
            </h3>
            <div className="space-y-2">
              <label className="text-sm font-medium text-indigo-900">
                Qui êtes-vous et que recherchez-vous ?
              </label>
              <textarea
                name="bio"
                defaultValue={user.bio || ""}
                rows={4}
                className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                disabled={!editing}
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl p-6 border border-indigo-50 shadow-sm">
            <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wider mb-4">
              Confidentialité & Contact
            </h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium text-indigo-900">
                  Numéro WhatsApp
                </label>
                <input
                  type="text"
                  name="whatsapp_number"
                  defaultValue={user.whatsapp_number || ""}
                  className="w-full px-4 py-2 border border-indigo-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none disabled:bg-indigo-50"
                  placeholder="+221 77 123 45 67"
                  disabled={!editing}
                />
                <p className="text-xs text-indigo-500">
                  Votre numéro reste privé. Il ne sera jamais affiché publiquement.
                </p>
              </div>

              <div className="flex items-center gap-3 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                <input
                  type="checkbox"
                  name="photo_blurred"
                  defaultChecked={user.photo_blurred}
                  onChange={(e) => {
                    const checkbox = e.target as HTMLInputElement;
                    const label = checkbox.parentElement?.querySelector("span");
                    if (label) label.textContent = checkbox.checked ? "Photo floutée" : "Photo visible";
                  }}
                  disabled={!editing}
                />
                <label className="text-sm font-medium text-indigo-900 cursor-pointer disabled:opacity-50">
                  Flouter ma photo par défaut
                </label>
              </div>

              <div className="flex items-center gap-3 p-4 bg-indigo-50 rounded-xl border border-indigo-100">
                <input
                  type="checkbox"
                  name="photo_visible_on_request"
                  defaultChecked={user.photo_visible_on_request}
                  disabled={!editing}
                />
                <label className="text-sm font-medium text-indigo-900 cursor-pointer disabled:opacity-50">
                  Photo visible sur demande uniquement
                </label>
              </div>
            </div>
          </div>

          {editing && (
            <div className="flex gap-3 pt-6 border-t border-indigo-50">
              <button
                type="button"
                onClick={() => setEditing(false)}
                className="flex-1 px-4 py-2 text-indigo-600 border border-indigo-200 rounded-xl font-medium hover:bg-indigo-50"
              >
                Annuler
              </button>
              <button
                type="submit"
                disabled={isSaving}
                className="flex-1 bg-indigo-900 text-white px-4 py-2 rounded-xl font-medium hover:bg-indigo-800 disabled:opacity-50"
              >
                {isSaving ? "Enregistrement..." : "Enregistrer les modifications"}
              </button>
            </div>
          )}
        </form>
      </div>

      <Footer />
    </div>
  );
};

export default Profile;