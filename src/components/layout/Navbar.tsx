import { Link, useLocation } from "react-router-dom";
import { Menu, X, Phone, MessageCircle, User, ShieldCheck, Home } from "lucide-react";

const Navbar = ({ currentUser, onLogout }: { currentUser: any; onLogout: () => void }) => {
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <nav className="fixed top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-indigo-900/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-indigo-900 rounded-lg flex items-center justify-center text-gold-500 font-bold text-lg">
              S
            </div>
            <Link to="/" className="flex items-center gap-2">
              <span className="font-playfair text-2xl font-bold text-indigo-900 tracking-tight">
                SONINKARA
              </span>
              <span className="font-playfair text-2xl font-bold text-gold-500 tracking-tight">
                SUNNA DO FARATA
              </span>
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                isActive("/")
                  ? "bg-indigo-900 text-white"
                  : "text-indigo-900 hover:bg-indigo-50"
              }`}
            >
              Accueil
            </Link>
            <Link
              to="/about"
              className={`px-4 py-2 rounded-xl text-sm font-medium transition-colors ${
                isActive("/about")
                  ? "bg-indigo-900 text-white"
                  : "text-indigo-900 hover:bg-indigo-50"
              }`}
            >
              À propos
            </Link>
            <button
              onClick={onLogout}
              className="px-4 py-2 rounded-xl text-sm font-medium text-indigo-900 transition-colors hover:bg-indigo-50"
            >
              Déconnexion
            </button>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-2 text-sm">
              <div className="w-2 h-2 rounded-full bg-green-500"></div>
              <span className="text-indigo-900 font-medium">{currentUser?.first_name}</span>
            </div>
            <button
              onClick={onLogout}
              className="p-2 text-indigo-900 hover:text-gold-500 transition-colors"
              aria-label="Déconnexion"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <button className="md:hidden p-2 text-indigo-900" aria-label="Menu">
            <Menu className="w-6 h-6" />
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;