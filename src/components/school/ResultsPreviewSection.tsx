import { useState, useEffect, useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Trophy, ArrowRight, GraduationCap, Award, ChevronDown } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useNavigate } from "react-router-dom";

type StudentResult = {
  id: string;
  student_name: string;
  photo_url: string | null;
  session: string;
  class: string;
  total_obtained_marks: number;
  total_weightage: number;
  percentage: number;
  grade: string;
};

const gradeStyle: Record<string, { bg: string; text: string }> = {
  "A+": { bg: "from-emerald-400 to-teal-500", text: "text-emerald-700" },
  A: { bg: "from-green-400 to-emerald-500", text: "text-green-700" },
  "B+": { bg: "from-blue-400 to-indigo-500", text: "text-blue-700" },
  B: { bg: "from-sky-400 to-blue-500", text: "text-sky-700" },
  C: { bg: "from-amber-400 to-orange-500", text: "text-amber-700" },
  D: { bg: "from-orange-400 to-red-400", text: "text-orange-700" },
  Fail: { bg: "from-red-400 to-rose-500", text: "text-red-700" },
};


const sessions = Array.from({ length: 16 }, (_, i) => {
  const startYear = 2020 + i;
  return `${startYear}-${String(startYear + 1).slice(2)}`;
});

const ResultCard = ({
  result,
  index,
  isInView,
}: {
  result: StudentResult;
  index: number;
  isInView: boolean;
}) => {
  const [active, setActive] = useState(false);
  const style = gradeStyle[result.grade] || gradeStyle.Fail;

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
        active ? "w-56 md:w-64 rounded-3xl shadow-2xl" : "w-44 md:w-52 rounded-2xl hover:shadow-lg"
      }`}
    >
      {/* Avatar area — with accent ring */}
      <div
        className={`w-full flex items-center justify-center transition-all duration-500 relative ${
          active ? "h-36 md:h-44" : "h-28 md:h-36"
        }`}
        style={{
          background: "linear-gradient(135deg, hsl(var(--accent) / 0.08), hsl(var(--secondary) / 0.06), hsl(var(--primary) / 0.08))",
        }}
      >
        {result.photo_url ? (
          <div
            className={`rounded-full overflow-hidden border-[3px] border-accent/30 transition-all duration-500 ${
              active ? "w-20 h-20 md:w-24 md:h-24" : "w-16 h-16 md:w-20 md:h-20"
            }`}
          >
            <img
              src={result.photo_url}
              alt={result.student_name}
              className="w-full h-full object-cover"
            />
          </div>
        ) : (
          <div
            className={`rounded-full bg-gradient-to-br from-accent/20 to-secondary/20 border-[3px] border-accent/25 flex items-center justify-center transition-all duration-500 ${
              active ? "w-20 h-20 md:w-24 md:h-24" : "w-16 h-16 md:w-20 md:h-20"
            }`}
          >
            <span
              className={`font-display font-bold text-accent transition-all duration-500 ${
                active ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"
              }`}
            >
              {result.student_name
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)}
            </span>
          </div>
        )}

        {/* Grade badge — floats top-right */}
        <div
          className={`absolute top-2 right-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-gradient-to-r ${style.bg} text-primary-foreground shadow-sm`}
        >
          {result.grade}
        </div>
      </div>

      {/* Info */}
      <div className={`text-center transition-all duration-500 ${active ? "p-4 md:p-5" : "p-3 md:p-4"}`}>
        <h3 className="font-display text-sm md:text-base font-bold text-foreground truncate">
          {result.student_name}
        </h3>
        <div className="flex items-center justify-center gap-1.5 mt-1">
          <GraduationCap className="h-3 w-3 text-accent" />
          <span className="text-accent font-semibold text-xs font-body">Class {result.class}</span>
        </div>

        {/* Expanded details on hover/touch */}
        <motion.div
          initial={false}
          animate={
            active
              ? { opacity: 1, height: "auto", marginTop: 12 }
              : { opacity: 0, height: 0, marginTop: 0 }
          }
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <div className="flex items-center justify-center gap-3">
            <div className="p-2.5 rounded-2xl bg-accent/10 backdrop-blur-md border border-accent/20 shadow-sm flex flex-col items-center min-w-[60px]">
              <span className="font-display text-base md:text-lg font-bold text-foreground">{result.percentage}%</span>
              <span className="text-[9px] text-muted-foreground font-body">Percentage</span>
            </div>
            <div className="p-2.5 rounded-2xl bg-secondary/10 backdrop-blur-md border border-secondary/20 shadow-sm flex flex-col items-center min-w-[60px]">
              <span className="font-display text-sm md:text-base font-bold text-foreground">
                {result.total_obtained_marks}
              </span>
              <span className="text-[9px] text-muted-foreground font-body">
                out of {result.total_weightage}
              </span>
            </div>
          </div>
          {/* Progress bar */}
          <div className="w-full h-1.5 bg-muted rounded-full overflow-hidden mt-3">
            <div
              className={`h-full rounded-full bg-gradient-to-r ${style.bg}`}
              style={{ width: `${Math.min(Number(result.percentage), 100)}%` }}
            />
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

const ResultsPreviewSection = () => {
  const [selectedSession, setSelectedSession] = useState("");
  const [results, setResults] = useState<StudentResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [initialized, setInitialized] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  const navigate = useNavigate();

  // On mount, find the latest session that has data
  useEffect(() => {
    const findLatestSession = async () => {
      const { data } = await supabase
        .from("student_results")
        .select("session")
        .order("created_at", { ascending: false })
        .limit(1);
      if (data && data.length > 0) {
        setSelectedSession(data[0].session);
      } else {
        setSelectedSession(sessions[sessions.length - 1]);
      }
      setInitialized(true);
    };
    findLatestSession();
  }, []);

  useEffect(() => {
    if (!initialized || !selectedSession) return;
    const fetchResults = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("student_results")
        .select("*")
        .eq("session", selectedSession)
        .order("percentage", { ascending: false })
        .limit(10);
      if (data && data.length > 0) {
        setResults(data as StudentResult[]);
      } else {
        setResults([]);
      }
      setLoading(false);
    };
    fetchResults();

    // Realtime subscription
    const channel = supabase
      .channel("results-home-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "student_results" },
        (payload) => {
          if (payload.eventType === "INSERT") {
            const newItem = payload.new as StudentResult;
            if (newItem.session === selectedSession) {
              setResults((prev) => {
                const updated = [newItem, ...prev].sort(
                  (a, b) => Number(b.percentage) - Number(a.percentage)
                );
                return updated.slice(0, 10);
              });
            }
          } else if (payload.eventType === "UPDATE") {
            setResults((prev) =>
              prev.map((r) =>
                r.id === (payload.new as StudentResult).id
                  ? (payload.new as StudentResult)
                  : r
              )
            );
          } else if (payload.eventType === "DELETE") {
            setResults((prev) =>
              prev.filter((r) => r.id !== (payload.old as { id: string }).id)
            );
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [selectedSession, initialized]);

  return (
    <section
      id="results"
      className="py-10 md:py-14 px-4 md:px-8 lg:px-16 relative overflow-hidden"
      ref={ref}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-muted/60 via-background to-accent/[0.03]" />

      <div className="container mx-auto relative">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={isInView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.7 }}
          className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-8"
        >
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-accent/10 border border-accent/20 mb-3">
              <Award className="h-3.5 w-3.5 text-accent" />
              <span className="font-mono-display text-accent font-semibold text-xs uppercase tracking-[0.2em]">
                Our Results
              </span>
            </div>
            <h2 className="font-display text-3xl md:text-4xl font-bold text-foreground leading-tight">
              Student <span className="text-gradient-primary">Achievements</span>
            </h2>
            <div className="flex items-center gap-3 mt-3">
              <div className="w-12 h-1 bg-accent rounded-full" />
              <div className="w-6 h-1 bg-secondary rounded-full" />
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <select
                value={selectedSession}
                onChange={(e) => setSelectedSession(e.target.value)}
                className="appearance-none pl-3 pr-8 py-2 rounded-lg border border-border bg-card text-foreground text-sm font-semibold font-body cursor-pointer focus:outline-none focus:ring-2 focus:ring-accent/50 transition-all"
              >
                {sessions.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <ChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
            </div>
            <button
              onClick={() => navigate("/our-results")}
              className="flex items-center gap-1 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-xs font-semibold font-body hover:bg-primary/90 transition-colors"
            >
              All <ArrowRight className="h-3 w-3" />
            </button>
          </div>
        </motion.div>

        {/* Horizontal scroll — same pattern as teachers */}
        <div className="overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
          {loading && (
            <div className="flex gap-4 min-w-max">
              {Array.from({ length: 5 }).map((_, i) => (
                <div
                  key={i}
                  className="w-44 md:w-52 h-52 md:h-64 bg-muted animate-pulse rounded-2xl flex-shrink-0"
                />
              ))}
            </div>
          )}

          {!loading && results.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-14 bg-card rounded-2xl border border-border"
            >
              <Trophy className="h-12 w-12 text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-muted-foreground font-body text-sm">
                No results for session {selectedSession}
              </p>
            </motion.div>
          )}

          {!loading && results.length > 0 && (
            <div className="flex gap-4 min-w-max">
              {results.map((result, i) => (
                <ResultCard
                  key={result.id}
                  result={result}
                  index={i}
                  isInView={isInView}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ResultsPreviewSection;
