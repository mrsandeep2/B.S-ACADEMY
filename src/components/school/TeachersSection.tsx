import { motion, useInView } from "framer-motion";
import { useRef, useState, useEffect } from "react";
import { GraduationCap, Facebook, Instagram, Twitter } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";

interface MentorProfile {
  id: string;
  full_name: string;
  subject: string;
  photo_url: string | null;
  facebook_url: string;
  instagram_url: string;
  twitter_url: string;
}

const SocialIcon = ({ url, icon, bgColor, textColor }: { url: string; icon: React.ReactNode; bgColor: string; textColor: string }) => {
  const hasUrl = url && url.trim().length > 0;
  const base = `w-10 h-10 rounded-full flex items-center justify-center shadow-lg transition-all duration-300 ${bgColor} ${textColor}`;
  if (hasUrl) {
    return (
      <a href={url} target="_blank" rel="noopener noreferrer" className={`${base} hover:scale-110 hover:shadow-xl active:scale-95 cursor-pointer`}>{icon}</a>
    );
  }
  return <span className={`${base} opacity-30 cursor-default`}>{icon}</span>;
};

const TeacherCard = ({ teacher, index, isInView }: { teacher: MentorProfile; index: number; isInView: boolean }) => {
  const [active, setActive] = useState(false);
  const initials = teacher.full_name?.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase() || "?";

  return (
    <motion.div
      initial={{ opacity: 0, x: 30 }}
      animate={isInView ? { opacity: 1, x: 0 } : {}}
      transition={{ duration: 0.5, delay: 0.08 * index }}
      whileHover={{ y: -8 }}
      whileTap={{ scale: 0.97 }}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onTouchStart={() => setActive(true)}
      onTouchEnd={() => setTimeout(() => setActive(false), 1200)}
      className={`flex-shrink-0 bg-card border border-border overflow-hidden cursor-pointer transition-all duration-500 ${
        active ? "w-60 md:w-72 rounded-3xl shadow-2xl" : "w-44 md:w-56 rounded-2xl hover:shadow-lg"
      }`}
    >
      {/* Avatar area */}
      <div className={`w-full flex items-center justify-center bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 transition-all duration-500 ${
        active ? "h-40 md:h-52" : "h-32 md:h-44"
      }`}>
        {teacher.photo_url ? (
          <div className={`rounded-full overflow-hidden transition-all duration-500 ${
            active ? "w-20 h-20 md:w-28 md:h-28" : "w-16 h-16 md:w-24 md:h-24"
          }`}>
            <img src={teacher.photo_url} alt={teacher.full_name} className="w-full h-full object-cover" />
          </div>
        ) : (
          <div className={`rounded-full bg-gradient-to-br from-primary/20 to-secondary/20 flex items-center justify-center transition-all duration-500 ${
            active ? "w-20 h-20 md:w-28 md:h-28" : "w-16 h-16 md:w-24 md:h-24"
          }`}>
            <span className={`font-display font-bold text-primary transition-all duration-500 ${
              active ? "text-4xl" : "text-3xl"
            }`}>{initials}</span>
          </div>
        )}
      </div>

      {/* Info */}
      <div className={`text-center transition-all duration-500 ${active ? "p-5" : "p-4"}`}>
        <h3 className="font-display text-base font-bold text-foreground">{teacher.full_name}</h3>
        {teacher.subject && (
          <div className="flex items-center justify-center gap-1.5 mt-1">
            <GraduationCap className="h-3.5 w-3.5 text-secondary" />
            <span className="text-secondary font-semibold text-sm font-body">{teacher.subject}</span>
          </div>
        )}

        {/* Social icons — show on hover/touch */}
        <motion.div
          initial={false}
          animate={active ? { opacity: 1, height: "auto", marginTop: 16 } : { opacity: 0, height: 0, marginTop: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden flex items-center justify-center gap-4"
        >
          <SocialIcon url={teacher.facebook_url} icon={<Facebook className="h-5 w-5" />} bgColor="bg-[#1877F2]/25 border border-[#1877F2]/30" textColor="text-[#1877F2]" />
          <SocialIcon url={teacher.instagram_url} icon={<Instagram className="h-5 w-5" />} bgColor="bg-[#E4405F]/25 border border-[#E4405F]/30" textColor="text-[#E4405F]" />
          <SocialIcon url={teacher.twitter_url} icon={<Twitter className="h-5 w-5" />} bgColor="bg-[#333333]/20 border border-[#333333]/30" textColor="text-[#333333]" />
        </motion.div>
      </div>
    </motion.div>
  );
};

const TeachersSection = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [mentors, setMentors] = useState<MentorProfile[]>([]);

  // Fallback static data when no mentor profiles exist in the database
  const fallbackMentors: MentorProfile[] = [
    { id: "1", full_name: "Mr. Rajesh Kumar", subject: "Mathematics", photo_url: null, facebook_url: "", instagram_url: "", twitter_url: "" },
    { id: "2", full_name: "Mrs. Priya Sharma", subject: "Science", photo_url: null, facebook_url: "", instagram_url: "", twitter_url: "" },
    { id: "3", full_name: "Mr. Anil Verma", subject: "English", photo_url: null, facebook_url: "", instagram_url: "", twitter_url: "" },
    { id: "4", full_name: "Mrs. Sunita Devi", subject: "Hindi", photo_url: null, facebook_url: "", instagram_url: "", twitter_url: "" },
    { id: "5", full_name: "Mr. Vikram Singh", subject: "Computer Science", photo_url: null, facebook_url: "", instagram_url: "", twitter_url: "" },
    { id: "6", full_name: "Mrs. Meena Joshi", subject: "Social Studies", photo_url: null, facebook_url: "", instagram_url: "", twitter_url: "" },
  ];

  useEffect(() => {
    const fetchMentors = async () => {
      const { data } = await supabase
        .from("mentor_profiles")
        .select("*")
        .eq("is_active", true)
        .order("sort_order", { ascending: true });
      if (data && data.length > 0) {
        setMentors(data as MentorProfile[]);
      } else {
        setMentors(fallbackMentors);
      }
    };
    fetchMentors();

    const channel = supabase
      .channel("mentor-profiles-public")
      .on("postgres_changes", { event: "*", schema: "public", table: "mentor_profiles" }, () => fetchMentors())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  return (
    <section id="teachers" className="py-10 md:py-14 px-4 md:px-8 lg:px-16 relative overflow-hidden" ref={ref}>
      <div className="absolute inset-0 bg-gradient-to-br from-muted/60 via-background to-muted/40" />

      <div className="container mx-auto relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="text-center mb-10"
        >
          <span className="font-mono-display text-secondary font-semibold text-xs uppercase tracking-[0.25em]">Our Team</span>
          <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground mt-3 leading-tight">
            Meet Our <span className="text-gradient-primary">Teachers</span>
          </h2>
          <div className="flex items-center justify-center gap-3 mt-4">
            <div className="w-12 h-1 bg-accent rounded-full" />
            <div className="w-6 h-1 bg-secondary rounded-full" />
          </div>
        </motion.div>

        <div className="overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
          <div className="flex gap-5 min-w-max">
            {mentors.map((teacher, i) => (
              <TeacherCard key={teacher.id} teacher={teacher} index={i} isInView={isInView} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default TeachersSection;
