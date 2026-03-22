import { useState, useEffect, useRef } from "react";
import { motion, useInView, AnimatePresence } from "framer-motion";
import { Star, ChevronLeft, ChevronRight, Quote, Sparkles } from "lucide-react";

const testimonials = [
  { name: "Mr. Ramesh Patel", role: "Parent of Class 7 Student", stars: 5, text: "B.S Academy has transformed my child's confidence and academic performance. The teachers are incredibly supportive and caring.", initials: "RP", accent: "from-primary to-secondary" },
  { name: "Mrs. Kavita Singh", role: "Parent of Class 3 Student", stars: 5, text: "The school provides an excellent balance of academics and extracurricular activities. My daughter loves going to school every day.", initials: "KS", accent: "from-secondary to-accent" },
  { name: "Arjun Mishra", role: "Alumni, Class of 2023", stars: 5, text: "The foundation I received at B.S Academy helped me secure admission in a top college. Forever grateful to my teachers.", initials: "AM", accent: "from-accent to-primary" },
  { name: "Mrs. Lata Devi", role: "Parent of KG Student", stars: 4, text: "Very happy with the play-based learning approach in kindergarten. The staff is very caring and attentive to young children.", initials: "LD", accent: "from-primary to-accent" },
  { name: "Mr. Sunil Kumar", role: "Parent of Class 10 Student", stars: 5, text: "Excellent board exam preparation and guidance. The school truly cares about each student's success.", initials: "SK", accent: "from-secondary to-primary" },
];

const TestimonialsSection = () => {
  const [current, setCurrent] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    const timer = setInterval(() => setCurrent((p) => (p + 1) % testimonials.length), 5000);
    return () => clearInterval(timer);
  }, []);

  const prev = () => setCurrent((p) => (p - 1 + testimonials.length) % testimonials.length);
  const next = () => setCurrent((p) => (p + 1) % testimonials.length);
  const t = testimonials[current];

  return (
    <section id="testimonials" className="py-12 md:py-16 px-4 md:px-8 lg:px-16 relative overflow-hidden" ref={ref}>
      {/* Subtle warm background matching site */}
      <div className="absolute inset-0 bg-gradient-to-br from-muted/60 via-background to-accent/[0.04]" />
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 right-10 w-72 h-72 bg-accent/5 rounded-full blur-3xl" />
        <div className="absolute bottom-10 left-10 w-60 h-60 bg-secondary/5 rounded-full blur-3xl" />
      </div>

      <div className="container mx-auto relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.6 }}
          className="text-center mb-10 md:mb-14"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 mb-4">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span className="font-mono-display text-accent font-semibold text-xs uppercase tracking-[0.2em]">
              Testimonials
            </span>
          </div>
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
            What Parents Say
          </h2>
          <p className="text-muted-foreground font-body text-sm mt-3 max-w-md mx-auto">
            Hear from the families who trust us with their children's future
          </p>
        </motion.div>

        <div className="max-w-4xl mx-auto relative">
          {/* Large decorative quote */}
          <Quote className="absolute -top-2 left-2 md:-top-4 md:left-6 h-12 w-12 md:h-20 md:w-20 text-accent/15 -rotate-6 z-0" />

          <AnimatePresence mode="wait">
            <motion.div
              key={current}
              initial={{ opacity: 0, y: 30, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.97 }}
              transition={{ duration: 0.5, type: "spring", damping: 25 }}
              className="relative"
            >
              {/* Card with glassmorphism */}
              <div className="bg-card border border-border rounded-2xl md:rounded-3xl p-6 sm:p-8 md:p-12 relative overflow-hidden shadow-lg">
                {/* Accent stripe */}
                <div className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${t.accent}`} />

                {/* Stars */}
                <div className="flex gap-1.5 mb-6">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star
                      key={i}
                      className={`h-5 w-5 ${
                        i < t.stars
                          ? "text-accent fill-accent"
                          : "text-border"
                      }`}
                    />
                  ))}
                </div>

                <p className="text-base sm:text-lg md:text-2xl text-foreground leading-relaxed font-display italic">
                  "{t.text}"
                </p>

                <div className="mt-6 md:mt-8 flex items-center gap-4">
                  <div className={`w-12 h-12 md:w-14 md:h-14 rounded-full bg-gradient-to-br ${t.accent} flex items-center justify-center shadow-md`}>
                    <span className="font-display font-bold text-primary-foreground text-sm md:text-base">{t.initials}</span>
                  </div>
                  <div>
                    <p className="font-display font-bold text-foreground text-base md:text-lg">{t.name}</p>
                    <p className="text-xs md:text-sm text-muted-foreground font-body">{t.role}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>

          {/* Thumbnail avatars of other testimonials */}
          <div className="flex items-center justify-center gap-3 mt-6">
            {testimonials.map((item, i) => (
              <button
                key={i}
                onClick={() => setCurrent(i)}
                className={`transition-all duration-500 ${
                  i === current
                    ? "scale-110"
                    : "opacity-50 hover:opacity-80 hover:scale-105"
                }`}
              >
                <div
                  className={`w-10 h-10 md:w-11 md:h-11 rounded-full flex items-center justify-center border-2 transition-all duration-500 ${
                    i === current
                      ? `bg-gradient-to-br ${item.accent} border-accent shadow-md shadow-accent/20`
                      : "bg-muted border-border"
                  }`}
                >
                  <span className={`font-display font-bold text-xs ${
                    i === current ? "text-primary-foreground" : "text-foreground/60"
                  }`}>
                    {item.initials}
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Navigation arrows */}
          <div className="flex items-center justify-center gap-3 mt-5">
            <button
              onClick={prev}
              className="p-2.5 md:p-3 rounded-xl bg-card border border-border text-foreground hover:bg-muted transition-all active:scale-95"
            >
              <ChevronLeft className="h-4 w-4 md:h-5 md:w-5" />
            </button>
            <div className="flex gap-1.5">
              {testimonials.map((_, i) => (
                <div
                  key={i}
                  className={`h-1 rounded-full transition-all duration-500 ${
                    i === current ? "w-8 bg-accent" : "w-1.5 bg-border"
                  }`}
                />
              ))}
            </div>
            <button
              onClick={next}
              className="p-2.5 md:p-3 rounded-xl bg-accent text-accent-foreground hover:bg-accent/90 transition-all shadow-lg shadow-accent/25 active:scale-95"
            >
              <ChevronRight className="h-4 w-4 md:h-5 md:w-5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;
