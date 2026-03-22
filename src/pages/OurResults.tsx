import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PageTransition from "@/components/PageTransition";
import { Trophy, GraduationCap, Award, ChevronDown, ArrowLeft, User } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/school/Navbar";
import Footer from "@/components/school/Footer";

// Generate sessions from 2020-21 to 2035-36
const sessions = Array.from({ length: 16 }, (_, i) => {
  const startYear = 2020 + i;
  return `${startYear}-${String(startYear + 1).slice(2)}`;
});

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
  created_at: string;
};

const gradeColor: Record<string, string> = {
  "A+": "bg-emerald-100 text-emerald-700 border-emerald-200",
  A: "bg-green-100 text-green-700 border-green-200",
  "B+": "bg-blue-100 text-blue-700 border-blue-200",
  B: "bg-sky-100 text-sky-700 border-sky-200",
  C: "bg-amber-100 text-amber-700 border-amber-200",
  D: "bg-orange-100 text-orange-700 border-orange-200",
  Fail: "bg-red-100 text-red-700 border-red-200",
};

const OurResults = () => {
  const [selectedSession, setSelectedSession] = useState(sessions[sessions.length - 1]);
  const [results, setResults] = useState<StudentResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const fetchResults = async () => {
      setLoading(true);
      const { data } = await supabase
        .from("student_results")
        .select("*")
        .eq("session", selectedSession)
        .order("percentage", { ascending: false });
      if (data) setResults(data as StudentResult[]);
      setLoading(false);
    };
    fetchResults();
  }, [selectedSession]);

  // Stats
  const totalStudents = results.length;
  const avgPercentage =
    totalStudents > 0
      ? (results.reduce((s, r) => s + Number(r.percentage), 0) / totalStudents).toFixed(1)
      : "0";
  const passCount = results.filter((r) => r.grade !== "Fail").length;
  const toppers = results.filter((r) => r.grade === "A+" || r.grade === "A");

  return (
    <PageTransition>
    <div className="min-h-screen bg-background">
      <Navbar />

      {/* Hero header */}
      <section className="relative pt-24 md:pt-32 pb-12 md:pb-16 px-4 bg-gradient-to-br from-primary via-primary/95 to-secondary/70 overflow-hidden border-t-2 border-white/80" style={{ marginTop: 'var(--header-gap)' }}>
        <div className="absolute inset-0 pointer-events-none">
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 60, repeat: Infinity, ease: "linear" }}
            className="absolute -top-20 -right-20 w-60 md:w-96 h-60 md:h-96 rounded-full border border-primary-foreground/[0.05]"
          />
          <div className="absolute bottom-0 left-0 right-0 h-20 bg-gradient-to-t from-background to-transparent" />
        </div>

        <div className="container mx-auto relative z-10">
          <a
            href="/"
            className="inline-flex items-center gap-2 text-primary-foreground/60 hover:text-primary-foreground text-sm font-body mb-6 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" /> Back to Home
          </a>
          <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary-foreground/10 border border-primary-foreground/15 mb-4">
                <Trophy className="h-3.5 w-3.5 text-accent" />
                <span className="font-mono-display text-accent text-xs font-semibold uppercase tracking-[0.2em]">
                  Achievements
                </span>
              </div>
              <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-primary-foreground leading-tight">
                Our Results
              </h1>
              <p className="text-primary-foreground/60 font-body text-sm md:text-base mt-2 max-w-lg">
                Celebrating academic excellence across sessions
              </p>
            </div>

            {/* Session dropdown */}
            <div className="relative">
              <button
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center gap-3 px-5 py-3 rounded-2xl bg-primary-foreground/10 border border-primary-foreground/20 backdrop-blur-sm text-primary-foreground font-semibold font-body text-sm hover:bg-primary-foreground/15 transition-all min-w-[180px]"
              >
                <GraduationCap className="h-4 w-4 text-accent" />
                Session: {selectedSession}
                <ChevronDown
                  className={`h-4 w-4 ml-auto transition-transform ${dropdownOpen ? "rotate-180" : ""}`}
                />
              </button>
              <AnimatePresence>
                {dropdownOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    className="absolute right-0 top-full mt-2 w-full bg-card border border-border rounded-2xl shadow-2xl overflow-hidden z-50 max-h-60 overflow-y-auto"
                  >
                    {sessions.map((s) => (
                      <button
                        key={s}
                        onClick={() => {
                          setSelectedSession(s);
                          setDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2.5 text-sm font-body transition-colors ${
                          s === selectedSession
                            ? "bg-primary text-primary-foreground font-semibold"
                            : "text-foreground hover:bg-muted"
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="px-4 -mt-6 relative z-10">
        <div className="container mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
            {[
              { label: "Total Students", value: totalStudents, icon: User },
              { label: "Avg. Percentage", value: `${avgPercentage}%`, icon: Award },
              { label: "Pass Rate", value: totalStudents > 0 ? `${((passCount / totalStudents) * 100).toFixed(0)}%` : "0%", icon: Trophy },
              { label: "Top Scorers", value: toppers.length, icon: GraduationCap },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="bg-card border border-border rounded-2xl p-4 md:p-5 shadow-sm"
              >
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-primary/10">
                    <stat.icon className="h-4 w-4 text-primary" />
                  </div>
                  <div>
                    <p className="font-display text-xl md:text-2xl font-bold text-foreground">{stat.value}</p>
                    <p className="text-[10px] md:text-xs text-muted-foreground font-body">{stat.label}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Results grid */}
      <section className="px-4 py-10 md:py-16">
        <div className="container mx-auto">
          {loading && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="bg-muted animate-pulse rounded-2xl h-64" />
              ))}
            </div>
          )}

          {!loading && results.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-20"
            >
              <GraduationCap className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
              <p className="text-muted-foreground font-body text-lg">
                No results available for session {selectedSession}
              </p>
              <p className="text-muted-foreground/60 font-body text-sm mt-1">
                Results will appear here once added by the admin
              </p>
            </motion.div>
          )}

          {!loading && results.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-5">
              {results.map((result, i) => (
                <motion.div
                  key={result.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05, duration: 0.4 }}
                  whileHover={{ y: -6 }}
                  className="bg-card border border-border rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 group"
                >
                  {/* Student photo */}
                  <div className="relative h-48 md:h-52 bg-gradient-to-br from-primary/10 via-secondary/5 to-accent/10 overflow-hidden">
                    {result.photo_url ? (
                      <img
                        src={result.photo_url}
                        alt={result.student_name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                        loading="lazy"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="w-20 h-20 rounded-full bg-primary/15 flex items-center justify-center">
                          <span className="font-display text-3xl font-bold text-primary">
                            {result.student_name
                              .split(" ")
                              .map((w) => w[0])
                              .join("")
                              .slice(0, 2)}
                          </span>
                        </div>
                      </div>
                    )}
                    {/* Grade badge */}
                    <div
                      className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold border ${
                        gradeColor[result.grade] || gradeColor.Fail
                      }`}
                    >
                      {result.grade}
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-4 md:p-5">
                    <h3 className="font-display text-base font-bold text-foreground truncate">
                      {result.student_name}
                    </h3>
                    <p className="text-xs text-muted-foreground font-body mt-0.5">
                      Class: {result.class}
                    </p>

                    {/* Marks bar */}
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center justify-between text-xs font-body">
                        <span className="text-muted-foreground">Marks</span>
                        <span className="font-semibold text-foreground">
                          {result.total_obtained_marks} / {result.total_weightage}
                        </span>
                      </div>
                      <div className="w-full h-2 bg-muted rounded-full overflow-hidden">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${Math.min(Number(result.percentage), 100)}%` }}
                          transition={{ delay: 0.3 + i * 0.05, duration: 0.8 }}
                          className={`h-full rounded-full ${
                            Number(result.percentage) >= 80
                              ? "bg-emerald-500"
                              : Number(result.percentage) >= 60
                              ? "bg-blue-500"
                              : Number(result.percentage) >= 33
                              ? "bg-amber-500"
                              : "bg-red-500"
                          }`}
                        />
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] text-muted-foreground font-body">
                          Percentage
                        </span>
                        <span className="font-display text-lg font-bold text-foreground">
                          {result.percentage}%
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
    </PageTransition>
  );
};

export default OurResults;
