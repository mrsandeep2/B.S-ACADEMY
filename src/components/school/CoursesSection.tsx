import { motion, useInView } from "framer-motion";
import { useRef } from "react";
import { Baby, BookOpen, FlaskConical, Laptop, Palette, Trophy, ArrowRight } from "lucide-react";

const courses = [
  { icon: Baby, name: "Nursery & KG", grades: "Nursery, LKG, UKG", desc: "Play-based learning with a focus on social skills, creativity, and foundational literacy.", accent: "from-accent/20 to-accent/5", iconBg: "bg-accent/15 text-accent" },
  { icon: BookOpen, name: "Primary School", grades: "Class 1 – 5", desc: "Strong foundation in reading, writing, and arithmetic with activity-based learning.", accent: "from-primary/20 to-primary/5", iconBg: "bg-primary/15 text-primary" },
  { icon: FlaskConical, name: "Middle School", grades: "Class 6 – 8", desc: "In-depth exploration of subjects with practical experiments and project work.", accent: "from-secondary/20 to-secondary/5", iconBg: "bg-secondary/15 text-secondary" },
  { icon: Laptop, name: "High School", grades: "Class 9 – 10", desc: "Board exam preparation with focused coaching and career guidance.", accent: "from-primary/20 to-primary/5", iconBg: "bg-primary/15 text-primary" },
  { icon: Palette, name: "Arts & Culture", grades: "All Classes", desc: "Drawing, painting, music, dance, and drama to nurture creativity.", accent: "from-accent/20 to-accent/5", iconBg: "bg-accent/15 text-accent" },
  { icon: Trophy, name: "Sports & Fitness", grades: "All Classes", desc: "Cricket, football, athletics, yoga, and indoor games for physical development.", accent: "from-secondary/20 to-secondary/5", iconBg: "bg-secondary/15 text-secondary" },
];

const CoursesSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <section id="courses" className="section-padding relative overflow-hidden" ref={ref}>
      {/* Background — diagonal split */}
      <div className="absolute inset-0 bg-muted/40" />
      <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-primary/[0.03] to-transparent" />

      <div className="container mx-auto relative">
        {/* Header — left-aligned with accent line */}
        <div className="grid lg:grid-cols-[1fr,auto] items-end gap-8 mb-16">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={isInView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.6 }}
          >
            <span className="font-mono-display text-secondary font-semibold text-xs uppercase tracking-[0.25em]">Our Programs</span>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mt-3">
              Courses & Classes
            </h2>
            <p className="text-muted-foreground mt-4 max-w-lg font-body">
              From nursery to high school, we offer a comprehensive curriculum designed for holistic development.
            </p>
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={isInView ? { opacity: 1 } : {}}
            transition={{ delay: 0.3 }}
            className="hidden lg:flex items-center gap-2 text-sm text-primary font-medium font-body cursor-pointer hover:gap-3 transition-all"
          >
            View All Programs <ArrowRight className="h-4 w-4" />
          </motion.div>
        </div>

        {/* Course cards — alternating sizes for visual variety */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map((course, i) => (
            <motion.div
              key={course.name}
              initial={{ opacity: 0, y: 40 }}
              animate={isInView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.5, delay: 0.1 * i }}
              whileHover={{ y: -6 }}
              className={`group relative bg-card rounded-2xl border border-border overflow-hidden hover:shadow-2xl hover:border-border/80 transition-all duration-500 ${
                i === 0 || i === 3 ? "md:row-span-1" : ""
              }`}
            >
              {/* Top gradient bar */}
              <div className={`h-1.5 bg-gradient-to-r ${course.accent}`} />
              
              <div className="p-7">
                <div className="flex items-start justify-between mb-5">
                  <div className={`p-3 rounded-xl ${course.iconBg} group-hover:scale-110 transition-transform duration-300`}>
                    <course.icon className="h-6 w-6" />
                  </div>
                  <span className="text-xs font-semibold text-muted-foreground font-mono-display tracking-wider uppercase">{course.grades}</span>
                </div>
                <h3 className="font-display text-xl font-bold text-foreground mb-3">{course.name}</h3>
                <p className="text-muted-foreground text-sm leading-relaxed font-body">{course.desc}</p>
                
                {/* Hover reveal link */}
                <div className="mt-5 flex items-center gap-2 text-sm text-primary font-medium font-body opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                  Learn more <ArrowRight className="h-3.5 w-3.5" />
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default CoursesSection;