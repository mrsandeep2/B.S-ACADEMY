import { GraduationCap, BookOpen } from "lucide-react";
import { motion } from "framer-motion";

interface SchoolLoaderProps {
  visible: boolean;
}

const SchoolLoader = ({ visible }: SchoolLoaderProps) => {
  if (!visible) return null;

  return (
    <motion.div
      initial={{ opacity: 1 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.35 }}
      className="fixed inset-0 z-[120] flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_20%_20%,rgba(59,130,246,0.25),transparent_40%),radial-gradient(circle_at_80%_70%,rgba(16,185,129,0.2),transparent_45%),linear-gradient(145deg,#0f172a_0%,#1e3a8a_45%,#0f766e_100%)]"
    >
      <div className="absolute inset-0 school-loader-grid" />

      <div className="relative flex flex-col items-center px-6 text-center">
        <div className="school-loader-scene">
          <div className="school-loader-book-stack">
            <span className="school-loader-book" />
            <span className="school-loader-book" />
            <span className="school-loader-book" />
          </div>
          <div className="school-loader-cap-wrap">
            <GraduationCap className="h-14 w-14 text-amber-300 drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)]" />
          </div>
          <div className="school-loader-orbit">
            <BookOpen className="h-5 w-5 text-white/90" />
          </div>
        </div>

        <p className="mt-7 text-[clamp(1.15rem,2.2vw,1.75rem)] font-display font-bold text-white tracking-wide">
          B.S Academy
        </p>
        <p className="mt-1 text-xs sm:text-sm font-body font-medium text-white/80 tracking-[0.2em] uppercase">
          Preparing Your Learning Journey
        </p>

        <div className="mt-5 flex items-center gap-1.5">
          <span className="school-loader-dot" />
          <span className="school-loader-dot" />
          <span className="school-loader-dot" />
        </div>
      </div>
    </motion.div>
  );
};

export default SchoolLoader;
