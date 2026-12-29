import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { ShieldCheck, Heart, Hands, Home, Users, BookOpen } from "lucide-react";

const About = () => {
  const stored = localStorage.getItem("soninkara_user");
  const currentUser = stored ? JSON.parse(stored) : null;

  return (
    <div className="min-h-screen bg-cream-50 text-indigo-900">
      {currentUser && (
        <Navbar currentUser={currentUser} onLogout={() => {
          localStorage.removeItem("soninkara_user");
          window.location.href = "/onboarding";
        }} />
      )}

      <div className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto">
        <header className="text-center mb-16">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-indigo-900 text-gold-500 font-bold text-xl mb-4">
            S
          </div>
          <h1 className="font-playfair text-4xl font-bold mb-4">
            À propos de SONINKARA SUNNA DO FARATA
          </h1>
          <p className="text-indigo-600 text-lg">
            La plateforme matrimoniale sérieuse pour la communauté soninké
            mondiale
          </p>
        </header>

        <div className="space-y-12">
          <section className="bg-white rounded-2xl p-8 border border-indigo-50 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <ShieldCheck className="w-6 h-6 text-gold-500" />
              <h2 className="font-playfair text-2xl font-bold">Notre Mission</h2>
            </div>
            <p className="text-indigo-700 leading-relaxed mb-4">
              SONINKARA SUNNA DO FARATA est dédiée à la communauté soninké du
              monde entier. Notre mission est de permettre aux hommes et aux
              femmes soninké de se rencontrer dans le respect des traditions,
              de la Sunna et du Farata, en vue d'un mariage sérieux et béni.
            </p>
            <p className="text-indigo-700 leading-relaxed">
              Inspirée du sérieux de farata.com, notre plateforme est
              entièrement adaptée à la culture, aux valeurs et à la diaspora
              soninké (Afrique de l'Ouest, Europe, Amérique du Nord, etc.).
            </p>
          </section>

          <section className="bg-white rounded-2xl p-8 border border-indigo-50 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <Heart className="w-6 h-6 text-gold-500" />
              <h2 className="font-playfair text-2xl font-bold">Nos Valeurs</h2>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="p-6 bg-indigo-50 rounded-xl border border-indigo-100">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 mb-4">
                  <Users className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-indigo-900 mb-2">Respect</h3>
                <p className="text-sm text-indigo-600 leading-relaxed">
                  Chaque membre est traité avec dignité et respect, conformément
                  aux enseignements de l'islam.
                </p>
              </div>
              <div className="p-6 bg-indigo-50 rounded-xl border border-indigo-100">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 mb-4">
                  <Hands className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-indigo-900 mb-2">Pudeur</h3>
                <p className="text-sm text-indigo-600 leading-relaxed">
                  La pudeur est préservée grâce aux options de photo floutée et
                  au partage contrôlé des contacts.
                </p>
              </div>
              <div className="p-6 bg-indigo-50 rounded-xl border border-indigo-100">
                <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center text-indigo-600 mb-4">
                  <BookOpen className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-indigo-900 mb-2">Sunna & Farata</h3>
                <p className="text-sm text-indigo-600 leading-relaxed">
                  La plateforme encourage les rencontres dans le respect de la
                  tradition soninké et de la Sunna prophétique.
                </p>
              </div>
            </div>
          </section>

          <section className="bg-white rounded-2xl p-8 border border-indigo-50 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <Home className="w-6 h-6 text-gold-500" />
              <h2 className="font-playfair text-2xl font-bold">Charte de Respect</h2>
            </div>
            <ul className="space-y-3 text-indigo-700 leading-relaxed">
              <li className="flex items-start gap-3">
                <span className="text-gold-500">✓</span>
                <span>Tous les profils sont vérifiés manuellement pour garantir l'authenticité.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-gold-500">✓</span>
                <span>Le numéro WhatsApp n'est jamais affiché publiquement.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-gold-500">✓</span>
                <span>La messagerie interne permet de faire connaissance en toute sécurité.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-gold-500">✓</span>
                <span>Le partage du WhatsApp se fait uniquement d'un commun accord.</span>
              </li>
              <li className="flex items-start gap-3">
                <span className="text-gold-500">✓</span>
                <span>Tout comportement irrespectueux entraîne une exclusion immédiate.</span>
              </li>
            </ul>
          </section>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default About;