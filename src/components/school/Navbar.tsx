import { useState, useEffect } from "react";
import { Menu, X, GraduationCap, LogIn } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { useNavigate } from "react-router-dom";

const navLinks = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Gallery", href: "#gallery" },
  { label: "Results", href: "/our-results", isRoute: true },
  { label: "Teachers", href: "#teachers" },
  { label: "Testimonials", href: "#testimonials" },
  { label: "Contact", href: "#contact" },
];

const Navbar = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("home");
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => {
      setIsScrolled(window.scrollY > 20);
      const sections = navLinks.map(l => l.href.slice(1));
      for (const id of [...sections].reverse()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= 120) {
          setActiveSection(id);
          break;
        }
      }
    };
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <nav
      className={`transition-all duration-500 ${
        isScrolled
          ? "bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 shadow-[0_4px_30px_-10px_rgba(0,0,0,0.3)] border-b border-white/5"
          : "bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-900 shadow-lg"
      }`}
    >
      <div className="container mx-auto flex items-center justify-between h-16 md:h-20 px-4">
        {/* Logo */}
        <a href="#home" className="flex items-center gap-2.5 group">
          <div className="p-1.5 rounded-lg bg-white/10 group-hover:bg-white/20 transition-all duration-300 group-hover:scale-110">
            <GraduationCap className="h-6 w-6 text-amber-400" />
          </div>
          <div className="flex items-center gap-2.5 group">
            <span className="font-display text-lg font-bold leading-tight text-white">
              B.S Academy
            </span>
          </div>
        </a>

        {/* Desktop nav */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const isRoute = 'isRoute' in link && link.isRoute;
            const isActive = isRoute ? false : activeSection === link.href.slice(1);
            const handleClick = (e: React.MouseEvent) => {
              if (isRoute) {
                e.preventDefault();
                navigate(link.href);
              }
            };
            return (
              <a
                key={link.href}
                href={link.href}
                onClick={handleClick}
                className="relative px-3.5 py-2 text-sm font-medium transition-all duration-300 group"
              >
                <span className={`relative z-10 transition-colors duration-300 ${
                  isActive ? "text-amber-400" : "text-white/75 group-hover:text-white"
                }`}>
                  {link.label}
                </span>
                <span className={`absolute bottom-0 left-1/2 -translate-x-1/2 h-[2px] rounded-full bg-amber-400 transition-all duration-300 ${
                  isActive ? "w-3/4" : "w-0 group-hover:w-1/2"
                }`} />
                {isActive && (
                  <motion.span
                    layoutId="nav-active-bg"
                    className="absolute inset-0 rounded-lg bg-white/[0.08]"
                    transition={{ type: "spring", stiffness: 350, damping: 30 }}
                  />
                )}
              </a>
            );
          })}

          {/* Login icon */}
          <button
            onClick={() => navigate("/login")}
            className="ml-4 p-2.5 rounded-xl bg-amber-400/15 border border-amber-400/25 text-amber-400 hover:bg-amber-400/25 hover:border-amber-400/40 hover:scale-110 active:scale-95 transition-all duration-300 group"
            title="Login"
          >
            <LogIn className="h-5 w-5 group-hover:translate-x-0.5 transition-transform duration-300" />
          </button>
        </div>

        {/* Mobile: login + menu toggle */}
        <div className="lg:hidden flex items-center gap-2">
          <button
            onClick={() => navigate("/login")}
            className="p-2 rounded-lg bg-amber-400/15 text-amber-400 hover:bg-amber-400/25 active:scale-95 transition-all"
            title="Login"
          >
            <LogIn className="h-5 w-5" />
          </button>
          <button
            className="p-2 rounded-lg transition-colors hover:bg-white/10"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? (
              <X className="h-6 w-6 text-white" />
            ) : (
              <Menu className="h-6 w-6 text-white" />
            )}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="lg:hidden bg-slate-900/98 backdrop-blur-xl border-b border-white/5 overflow-hidden"
          >
            <div className="flex flex-col p-4 gap-1">
              {navLinks.map((link, i) => {
                const isRoute = 'isRoute' in link && link.isRoute;
                const handleClick = (e: React.MouseEvent) => {
                  if (isRoute) {
                    e.preventDefault();
                    navigate(link.href);
                  }
                  setMobileOpen(false);
                };
                return (
                  <motion.a
                    key={link.href}
                    href={link.href}
                    onClick={handleClick}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={`relative px-4 py-3 rounded-lg text-sm font-medium transition-all duration-300 group ${
                      !isRoute && activeSection === link.href.slice(1)
                        ? "bg-white/[0.08] text-amber-400 font-semibold"
                        : "text-white/70 hover:text-white hover:bg-white/[0.05]"
                    }`}
                  >
                    {link.label}
                    <span className={`absolute bottom-2 left-4 h-[2px] rounded-full bg-amber-400 transition-all duration-300 ${
                      !isRoute && activeSection === link.href.slice(1) ? "w-8" : "w-0 group-hover:w-6"
                    }`} />
                  </motion.a>
                );
              })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default Navbar;