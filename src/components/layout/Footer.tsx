const Footer = () => {
  return (
    <footer className="bg-indigo-900 text-white mt-auto pt-12 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          <div>
            <h3 className="font-playfair text-xl font-bold text-gold-400 mb-4">
              SONINKARA SUNNA DO FARATA
            </h3>
            <p className="text-indigo-200 text-sm leading-relaxed">
              La plateforme matrimoniale sérieuse pour la communauté soninké
              mondiale. Rencontrez votre moitié dans le respect des traditions
              et de la Sunna.
            </p>
          </div>
          <div>
            <h4 className="text-sm font-bold text-gold-400 uppercase tracking-wider mb-4">
              Liens
            </h4>
            <ul className="space-y-2 text-sm text-indigo-200">
              <li><a href="/" className="hover:text-white transition-colors">Accueil</a></li>
              <li><a href="/about" className="hover:text-white transition-colors">À propos</a></li>
              <li><a href="/profile" className="hover:text-white transition-colors">Mon Profil</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-gold-400 uppercase tracking-wider mb-4">
              Valeurs
            </h4>
            <ul className="space-y-2 text-sm text-indigo-200">
              <li><a href="#" className="hover:text-white transition-colors">Respect</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Pudeur</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Famille</a></li>
              <li><a href="#" className="hover:text-white transition-colors">Sunna</a></li>
            </ul>
          </div>
          <div>
            <h4 className="text-sm font-bold text-gold-400 uppercase tracking-wider mb-4">
              Contact
            </h4>
            <p className="text-sm text-indigo-200">
              support@soninkarasunnadofarata.com
            </p>
          </div>
        </div>
        <div className="border-t border-indigo-800 pt-8 text-center text-indigo-300 text-xs">
          © 2024 SONINKARA SUNNA DO FARATA. Tous droits réservés.
        </div>
      </div>
    </footer>
  );
};

export default Footer;