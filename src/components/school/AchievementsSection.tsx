import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { Trophy, Star, Medal, Target, ArrowUpRight } from "lucide-react";

const counters = [
  { icon: Trophy, target: 500, suffix: "+", label: "Students Enrolled" },
  { icon: Star, target: 95, suffix: "%", label: "Board Pass Rate" },
  { icon: Medal, target: 50, suffix: "+", label: "Awards & Trophies" },
  { icon: Target, target: 15, suffix: "+", label: "Years of Service" },
];

const achievements = [
  { title: "District Science Fair Winner", year: "2024", desc: "Our students won 1st prize in the district-level science fair.", tag: "Science" },
  { title: "100% Board Results", year: "2023", desc: "All Class 10 students passed with distinction.", tag: "Academics" },
  { title: "State Athletics Medal", year: "2023", desc: "Gold medal in 200m sprint at state-level competition.", tag: "Sports" },
  { title: "Best School Award", year: "2022", desc: "Recognized as the best school in the block by the education department.", tag: "Recognition" },
];

function AnimatedCounter({ target, suffix }: { target: number; suffix: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  useEffect(() => {
    if (!isInView) return;
    let start = 0;
    const duration = 2000;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(timer);
      } else {
        setCount(Math.floor(start));
      }
    }, 16);
    return () => clearInterval(timer);
  }, [isInView, target]);

  return (
    <span ref={ref} className="font-display text-3xl sm:text-4xl md:text-6xl font-bold text-primary-foreground tabular-nums">
      {count}{suffix}
    </span>
  );
}

const AchievementsSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section className="relative overflow-hidden" ref={ref}>
      {/* Full-width dark section for counters */}
      <div className="bg-primary text-primary-foreground py-10 md:py-14 px-4 md:px-8 lg:px-16">
        <div className="container mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
            className="text-center mb-14"
          >
            <span className="font-mono-display text-accent font-semibold text-xs uppercase tracking-[0.25em]">Achievements</span>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold mt-3">
              Our Pride & Glory
            </h2>
          </motion.div>

          {/* Counters — large, dramatic numbers */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 md:gap-8 lg:gap-4">
            {counters.map((c, i) => (
              <motion.div
                key={c.label}
                initial={{ opacity: 0, y: 30 }}
                animate={isInView ? { opacity: 1, y: 0 } : {}}
                transition={{ delay: 0.2 + i * 0.1 }}
                className="text-center relative"
              >
                {i > 0 && <div className="hidden lg:block absolute left-0 top-1/2 -translate-y-1/2 w-px h-12 bg-primary-foreground/10" />}
                <AnimatedCounter target={c.target} suffix={c.suffix} />
                <p className="text-sm text-primary-foreground/60 mt-2 font-body tracking-wide">{c.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

    </section>
  );
};

export default AchievementsSection;