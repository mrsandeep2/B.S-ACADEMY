import { GraduationCap, Facebook, Instagram, Linkedin, Phone, Mail, MapPin, ArrowUpRight } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-primary text-primary-foreground relative overflow-hidden">
      {/* Decorative element */}
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-primary-foreground/[0.02] -translate-y-1/2 translate-x-1/3" />
      
      <div className="container mx-auto px-4 py-10 md:py-20 relative">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-12 lg:gap-8">
          {/* Brand */}
          <div>
            <div className="flex items-center gap-2.5 mb-5">
              <div className="p-1.5 rounded-lg bg-primary-foreground/10">
                <GraduationCap className="h-6 w-6 text-accent" />
              </div>
              <div>
                <span className="font-display text-xl font-bold leading-tight">BAL SANSKAR ACADEMY</span>
              </div>
            </div>
            <p className="text-primary-foreground/60 text-sm leading-relaxed font-body max-w-xs">
              Nurturing young minds with quality education, values, and care since 2010. Building tomorrow's leaders today.
            </p>
            <div className="flex gap-2 mt-6">
              {[
                { Icon: Facebook, href: "#" },
                { Icon: Instagram, href: "#" },
              ].map(({ Icon, href }, i) => (
                <a key={i} href={href} className="p-2.5 rounded-xl bg-primary-foreground/5 hover:bg-primary-foreground/10 border border-primary-foreground/10 transition-all hover:scale-105">
                  <Icon className="h-4 w-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-bold text-base mb-5">Quick Links</h4>
            <ul className="space-y-3 font-body text-sm">
              {["Home", "About", "Courses", "Gallery", "Teachers", "Contact"].map((l) => (
                <li key={l}>
                  <a href={`#${l.toLowerCase()}`} className="text-primary-foreground/60 hover:text-accent transition-colors inline-flex items-center gap-1 group">
                    {l}
                    <ArrowUpRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="font-display font-bold text-base mb-5">Contact Info</h4>
            <ul className="space-y-4 font-body text-sm">
              <li className="flex items-start gap-3">
                <div className="p-1.5 rounded-lg bg-accent/20 mt-0.5">
                  <MapPin className="h-3.5 w-3.5 text-accent" />
                </div>
                <span className="text-primary-foreground/60">Jamunia Jagdishpur, W. Champaran, Bihar</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-accent/20">
                  <Phone className="h-3.5 w-3.5 text-accent" />
                </div>
                <span className="text-primary-foreground/60">+91 99340 62054</span>
              </li>
              <li className="flex items-center gap-3">
                <div className="p-1.5 rounded-lg bg-accent/20">
                  <Mail className="h-3.5 w-3.5 text-accent" />
                </div>
                <span className="text-primary-foreground/60">info@balsanskaracademy.in</span>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Director bar */}
      <div className="border-t border-primary-foreground/8">
        <div className="container mx-auto px-4 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-sm text-primary-foreground/70 font-body font-medium">
            Dilip Chaurasiya <span className="text-primary-foreground/40 mx-1">|</span> Director <span className="text-primary-foreground/40 mx-1">|</span> Mob: 9934062054
          </p>
          <p className="text-xs text-primary-foreground/40 font-body">
            Jamunia Jagdishpur, W. Champaran
          </p>
        </div>
      </div>

      {/* Copyright */}
      <div className="border-t border-primary-foreground/5">
        <div className="container mx-auto px-4 py-6 flex flex-col gap-5">
          <div className="flex justify-center">
            <div className="w-full sm:w-auto px-4 sm:px-5 py-3 sm:py-2 rounded-full bg-gradient-to-r from-amber-500/20 via-orange-500/15 to-amber-600/20 border border-amber-500/40 hover:border-amber-400/60 transition-all shadow-lg shadow-amber-500/10">
              <p className="text-sm sm:text-xs font-bold text-amber-200 font-body text-center leading-relaxed">
                ✨ Designed by <span className="text-amber-100 drop-shadow-sm">Sandeep Kumar</span> <br className="sm:hidden" />
                <span className="hidden sm:inline">(Software Engineer)</span>
                <span className="sm:hidden">(Software Engineer)</span> +91 7070422574
              </p>
            </div>
          </div>
          
          <div className="flex flex-col items-center justify-center gap-4">
            <div className="flex gap-2">
              {[
                { Icon: Linkedin, href: "https://www.linkedin.com/in/sandeepk-cse/" },
                { Icon: Facebook, href: "https://www.facebook.com/profile.php?id=61584516640767" },
                { Icon: Instagram, href: "https://www.instagram.com/bsacademyedu/" },
              ].map(({ Icon, href }, i) => (
                <a key={i} href={href} target="_blank" rel="noopener noreferrer" className="p-2 sm:p-1.5 rounded-lg bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/20 hover:border-amber-500/40 transition-all hover:scale-110">
                  <Icon className="h-4 sm:h-3 w-4 sm:w-3 text-amber-300" />
                </a>
              ))}
            </div>
            <p className="text-xs text-primary-foreground/40 font-body">
              © 2026 BAL SANSKAR ACADEMY. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;