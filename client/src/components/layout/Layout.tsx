import { ReactNode } from "react";
import { motion } from "framer-motion";
import { NavLink, Link, useLocation } from "react-router-dom";
import { 
  HomeIcon, 
  MagnifyingGlassIcon, 
  UsersIcon, 
  EnvelopeIcon,
  ChartBarIcon 
} from "@heroicons/react/24/outline";

const navigation = [
  { name: "Ana Sayfa", href: "/", icon: HomeIcon },
  { name: "Yeni Arama", href: "/new", icon: MagnifyingGlassIcon },
  { name: "Tüm Run'lar", href: "/runs", icon: ChartBarIcon },
  { name: "Prospect'lar", href: "/prospects", icon: UsersIcon },
  { name: "E-postalar", href: "/emails", icon: EnvelopeIcon },
];

interface LayoutProps {
  children: ReactNode;
}

export const Layout = ({ children }: LayoutProps) => {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-gradient-to-br from-background-50 to-background-100">
      <header className="bg-white/80 backdrop-blur-md border-b border-surface-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link to="/">
              <motion.div 
                className="flex items-center gap-3"
                whileHover={{ scale: 1.05 }}
              >
                <div className="w-10 h-10 bg-gradient-to-br from-primary-600 to-secondary-600 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">PF</span>
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-600 to-secondary-700">
                    Prospect Finder
                  </h1>
                  <p className="text-xs text-surface-500">İş Geliştirme Asistanınız</p>
                </div>
              </motion.div>
            </Link>

            <nav className="flex items-center space-x-1">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href;
                return (
                  <motion.div key={item.name} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <NavLink
                      to={item.href}
                      className={({ isActive }) =>
                        `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                          isActive
                            ? "bg-primary-50 text-primary-700"
                            : "text-surface-600 hover:bg-surface-100 hover:text-surface-900"
                        }`
                      }
                    >
                      <item.icon className="w-5 h-5" />
                      <span className="hidden sm:block">{item.name}</span>
                    </NavLink>
                  </motion.div>
                );
              })}
            </nav>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </main>

      <footer className="bg-white/50 border-t border-surface-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <p className="text-center text-sm text-surface-500">
            Prospect Finder © {new Date().getFullYear()} | İş Geliştirme Asistanınız
          </p>
        </div>
      </footer>
    </div>
  );
};