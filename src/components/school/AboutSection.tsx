import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { Users, Calendar, Award, BookOpen, Heart, Target, Lightbulb, Sparkles, ArrowRight } from "lucide-react";

const useAnimatedCounter = (target: number, isInView: boolean) => {
  const [count, setCount] = useState(0);
  const [trigger, setTrigger] = useState(0);

  useEffect(() => {
    if (isInView) setTrigger((t) => t + 1);
  }, [isInView]);

  useEffect(() => {
    if (trigger === 0) return;
    setCount(0);
    let start = 0;
    const duration = 2000;
    const step = Math.max(1, Math.floor(target / (duration / 16)));
    const interval = setInterval(() => {
      start += step;
      if (start >= target) {
        setCount(target);
        clearInterval(interval);
      } else {
        setCount(start);
      }
    }, 16);
    return () => clearInterval(interval);
  }, [trigger, target]);

  const restart = () => setTrigger((t) => t + 1);

  return { count, restart };
};

const StatCard = ({ stat, isInView, index }: { stat: typeof stats[0]; isInView: boolean; index: number }) => {
  const { count, restart } = useAnimatedCounter(stat.value, isInView);

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.8 + index * 0.1 }}
      whileHover={{ y: -8, scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      onClick={restart}
      onMouseEnter={restart}
      className={`group relative overflow-hidden rounded-2xl bg-card border-2 ${stat.border} ${stat.hoverBg} p-6 md:p-8 text-center cursor-pointer transition-all duration-400 hover:shadow-xl active:shadow-md select-none`}
    >
      <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full ${stat.accentCircle} group-hover:scale-125 transition-transform duration-500`} />
      <div className="relative">
        <div className={`inline-flex p-3 rounded-2xl ${stat.iconBg} mb-4 group-hover:scale-110 transition-transform duration-300`}>
          <stat.icon className={`h-6 w-6 ${stat.iconColor}`} />
        </div>
        <div className="font-display text-3xl lg:text-4xl font-bold text-foreground mb-1">
          {count}+
        </div>
        <div className="text-xs text-muted-foreground font-body tracking-wide uppercase font-medium">{stat.label}</div>
      </div>
    </motion.div>
  );
};

const stats = [
  { icon: Users, value: 500, label: "Happy Students", border: "border-blue-200 hover:border-blue-400", iconBg: "bg-blue-100", iconColor: "text-blue-600", hoverBg: "hover:bg-blue-50", accentCircle: "bg-blue-200/40" },
  { icon: Calendar, value: 15, label: "Years of Excellence", border: "border-emerald-200 hover:border-emerald-400", iconBg: "bg-emerald-100", iconColor: "text-emerald-600", hoverBg: "hover:bg-emerald-50", accentCircle: "bg-emerald-200/40" },
  { icon: Award, value: 50, label: "Awards Won", border: "border-amber-200 hover:border-amber-400", iconBg: "bg-amber-100", iconColor: "text-amber-600", hoverBg: "hover:bg-amber-50", accentCircle: "bg-amber-200/40" },
  { icon: BookOpen, value: 30, label: "Qualified Teachers", border: "border-violet-200 hover:border-violet-400", iconBg: "bg-violet-100", iconColor: "text-violet-600", hoverBg: "hover:bg-violet-50", accentCircle: "bg-violet-200/40" },
];

const values = [
  { icon: Heart, title: "Compassion", desc: "Creating a warm environment where every child feels valued and supported in their journey.", accent: "from-rose-400 to-orange-400", iconBg: "bg-gradient-to-br from-rose-100 to-orange-100", iconColor: "text-rose-500", darkBg: "bg-gradient-to-br from-rose-600 to-orange-600", darkIconBg: "bg-white/20", darkIconColor: "text-white" },
  { icon: Target, title: "Excellence", desc: "Striving for the highest standards in academics, character building, and holistic development.", accent: "from-amber-400 to-yellow-400", iconBg: "bg-gradient-to-br from-amber-100 to-yellow-100", iconColor: "text-amber-500", darkBg: "bg-gradient-to-br from-amber-600 to-yellow-600", darkIconBg: "bg-white/20", darkIconColor: "text-white" },
  { icon: Lightbulb, title: "Innovation", desc: "Modern teaching methods and creative approaches designed for 21st-century learners.", accent: "from-emerald-400 to-teal-400", iconBg: "bg-gradient-to-br from-emerald-100 to-teal-100", iconColor: "text-emerald-500", darkBg: "bg-gradient-to-br from-emerald-600 to-teal-600", darkIconBg: "bg-white/20", darkIconColor: "text-white" },
];

const ValueCard = ({ v, isInView, index }: { v: typeof values[0]; isInView: boolean; index: number }) => {
  const [hovered, setHovered] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.4 + index * 0.15 }}
      whileHover={{ x: -6, scale: 1.02 }}
      whileTap={{ scale: 0.97 }}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onTouchStart={() => setHovered(true)}
      onTouchEnd={() => setTimeout(() => setHovered(false), 800)}
      className={`relative flex gap-5 items-start p-6 border cursor-pointer transition-all duration-500 ${
        hovered
          ? `${v.darkBg} rounded-3xl border-transparent shadow-2xl`
          : "bg-muted/40 rounded-2xl border-border/40"
      }`}
    >
      <div className={`shrink-0 p-3 transition-all duration-500 ${
        hovered ? `${v.darkIconBg} rounded-xl` : `${v.iconBg} rounded-2xl`
      }`}>
        <v.icon className={`h-6 w-6 transition-colors duration-500 ${hovered ? v.darkIconColor : v.iconColor}`} />
      </div>
      <div>
        <h3 className={`font-display text-lg font-bold mb-1.5 transition-colors duration-500 ${hovered ? "text-white" : "text-foreground"}`}>{v.title}</h3>
        <p className={`text-sm leading-relaxed font-body transition-colors duration-500 ${hovered ? "text-white/80" : "text-muted-foreground"}`}>{v.desc}</p>
      </div>
    </motion.div>
  );
};

const facilities = [
  { label: "CBSE Affiliated", color: "text-blue-700", bg: "bg-blue-50", border: "border-blue-200", hoverBg: "hover:bg-blue-100", hoverBorder: "hover:border-blue-400", hoverText: "hover:text-blue-800" },
  { label: "Smart Classrooms", color: "text-emerald-700", bg: "bg-emerald-50", border: "border-emerald-200", hoverBg: "hover:bg-emerald-100", hoverBorder: "hover:border-emerald-400", hoverText: "hover:text-emerald-800" },
  { label: "Sports Facilities", color: "text-orange-700", bg: "bg-orange-50", border: "border-orange-200", hoverBg: "hover:bg-orange-100", hoverBorder: "hover:border-orange-400", hoverText: "hover:text-orange-800" },
  { label: "Computer Lab", color: "text-violet-700", bg: "bg-violet-50", border: "border-violet-200", hoverBg: "hover:bg-violet-100", hoverBorder: "hover:border-violet-400", hoverText: "hover:text-violet-800" },
  { label: "Science Lab", color: "text-rose-700", bg: "bg-rose-50", border: "border-rose-200", hoverBg: "hover:bg-rose-100", hoverBorder: "hover:border-rose-400", hoverText: "hover:text-rose-800" },
  { label: "Library", color: "text-teal-700", bg: "bg-teal-50", border: "border-teal-200", hoverBg: "hover:bg-teal-100", hoverBorder: "hover:border-teal-400", hoverText: "hover:text-teal-800" },
];

const AboutSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="about" className="pt-4 pb-10 md:pt-6 md:pb-14 bg-background relative overflow-hidden" ref={ref}>
      {/* Decorative background elements */}
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-gradient-to-bl from-primary/[0.04] via-secondary/[0.02] to-transparent rounded-full blur-3xl" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-gradient-to-tr from-accent/[0.04] to-transparent rounded-full blur-3xl" />
      <div className="absolute inset-0 pointer-events-none opacity-[0.02]"
        style={{ backgroundImage: "radial-gradient(circle at 1px 1px, hsl(var(--foreground)) 1px, transparent 0)", backgroundSize: "48px 48px" }}
      />

      <div className="container mx-auto px-4 relative">
        {/* Section header with badge */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-10 md:mb-20"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={isInView ? { opacity: 1, scale: 1 } : {}}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/5 border border-primary/10 mb-6"
          >
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span className="font-mono-display text-xs font-semibold uppercase tracking-[0.2em] text-primary/70">About Us</span>
          </motion.div>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground leading-tight">
            Welcome to{" "}
            <span className="relative inline-block">
              <span className="text-gradient-primary">B.S Academy</span>
              <motion.div
                initial={{ scaleX: 0 }}
                animate={isInView ? { scaleX: 1 } : {}}
                transition={{ delay: 0.5, duration: 0.8 }}
                className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-accent via-secondary to-primary rounded-full origin-left"
              />
            </span>
          </h2>
          <p className="text-muted-foreground text-base md:text-lg max-w-2xl mx-auto mt-6 font-body leading-relaxed">
            A beacon of quality education for over 15 years, nurturing young minds to become tomorrow's leaders.
          </p>
        </motion.div>

        {/* Two-column story section */}
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16 items-center mb-12 md:mb-24">
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.2 }}
            className="relative"
          >
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 p-1">
              <div className="rounded-[22px] bg-muted/50 p-8 md:p-10 space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                    <BookOpen className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-display text-xl font-bold text-foreground">Our Story</h3>
                </div>
                <p className="text-muted-foreground leading-[1.9] font-body text-[15px]">
                  B.S Academy, nestled in the heart of our vibrant village, has been a beacon of quality education
                  for over 15 years. We believe every child deserves access to excellent education regardless of their background.
                </p>
                <p className="text-muted-foreground leading-[1.9] font-body text-[15px]">
                  Our school provides a nurturing environment where students from Nursery to Class 10 can grow academically,
                  socially, and emotionally. With a dedicated team of qualified teachers and modern teaching methods,
                  we prepare our students for a bright future.
                </p>
                <motion.a
                  href="#contact"
                  whileHover={{ x: 5 }}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-primary hover:text-primary/80 transition-colors pt-2"
                >
                  Learn more about our journey <ArrowRight className="h-4 w-4" />
                </motion.a>
              </div>
            </div>
            {/* Floating accent dot */}
            <motion.div
              animate={{ y: [-10, 10, -10] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute -top-4 -right-4 w-8 h-8 rounded-full bg-accent/20 blur-sm"
            />
          </motion.div>

          {/* Values cards — stacked with offset */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={isInView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.7, delay: 0.3 }}
            className="space-y-5"
          >
            {values.map((v, i) => (
              <ValueCard key={v.title} v={v} isInView={isInView} index={i} />
            ))}
          </motion.div>
        </div>

        {/* Facility tags — colorful interactive pills */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ delay: 0.6 }}
          className="flex flex-wrap justify-center gap-2 md:gap-3 mb-8 md:mb-16"
        >
          {facilities.map((tag, i) => (
            <motion.span
              key={tag.label}
              initial={{ opacity: 0, y: 15, scale: 0.9 }}
              animate={isInView ? { opacity: 1, y: 0, scale: 1 } : {}}
              transition={{ delay: 0.7 + i * 0.08 }}
              whileHover={{ scale: 1.12, y: -5, rotate: [-1, 1, 0] }}
              whileTap={{ scale: 0.95 }}
              className={`px-4 py-2 md:px-6 md:py-3 ${tag.bg} border-2 ${tag.border} rounded-full text-xs md:text-sm font-semibold ${tag.color} ${tag.hoverBg} ${tag.hoverBorder} ${tag.hoverText} shadow-sm hover:shadow-lg transition-all duration-300 cursor-pointer font-body select-none`}
            >
              {tag.label}
            </motion.span>
          ))}
        </motion.div>

        {/* Stats — colorful interactive cards with counting animation */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {stats.map((stat, i) => (
            <StatCard key={stat.label} stat={stat} isInView={isInView} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
};

export default AboutSection;