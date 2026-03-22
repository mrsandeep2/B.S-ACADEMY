import { useEffect, useState } from "react";
import PageTransition from "@/components/PageTransition";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import {
  LogOut, GraduationCap, Users, ClipboardCheck, BookOpen,
  IndianRupee, Bell, FileText, Lock, Eye, EyeOff, Download, CheckCircle2, XCircle, Printer
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { generateExamReportCardPDF, generateFeeReceiptPDF } from "@/lib/pdfGenerators";

type Tab = "profile" | "attendance" | "results" | "exams" | "homework" | "notices" | "fees" | "password";

const StudentDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<Tab>("profile");
  const [student, setStudent] = useState<any>(null);
  const [attendance, setAttendance] = useState<any[]>([]);
  const [results, setResults] = useState<any[]>([]);
  const [homework, setHomework] = useState<any[]>([]);
  const [notices, setNotices] = useState<any[]>([]);
  const [fees, setFees] = useState<{ structure: any[]; payments: any[] }>({ structure: [], payments: [] });
  const [studentExams, setStudentExams] = useState<any[]>([]);

  // Password change
  const [passwordForm, setPasswordForm] = useState({ current: "", new: "", confirm: "" });
  const [showPasswords, setShowPasswords] = useState(false);

  useEffect(() => {
    const init = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { navigate("/login"); return; }
      const { data: role } = await supabase.rpc("get_user_role", { _user_id: session.user.id });
      if (role !== "student") { navigate("/login"); return; }

      // Fetch student profile
      const { data: studentData } = await supabase.from("students").select("*").eq("user_id", session.user.id).maybeSingle();
      if (!studentData) { navigate("/login"); return; }
      setStudent(studentData);

      // Fetch all data in parallel
      const [attRes, notRes, hwRes] = await Promise.all([
        supabase.from("attendance").select("*").eq("student_admission_no", studentData.admission_no).order("date", { ascending: false }),
        supabase.from("notices").select("*").eq("is_active", true).order("priority", { ascending: false }),
        supabase.from("homework").select("*").eq("class", studentData.class || "").eq("is_published", true).order("due_date", { ascending: false }),
      ]);
      setAttendance(attRes.data || []);
      setNotices(notRes.data || []);
      setHomework(hwRes.data || []);

      // Fetch published exams for student's class
      const { data: examData } = await supabase.from("exams").select("*")
        .eq("class", studentData.class || "")
        .eq("is_published", true)
        .order("created_at", { ascending: false });
      
      // Fetch exam subjects and marks for these exams
      const examIds = (examData || []).map((e: any) => e.id);
      let examSubjects: any[] = [];
      let examMarks: any[] = [];
      if (examIds.length > 0) {
        const [subRes, markRes] = await Promise.all([
          supabase.from("exam_subjects").select("*").in("exam_id", examIds).order("sort_order"),
          supabase.from("exam_marks").select("*").in("exam_id", examIds).eq("student_admission_no", studentData.admission_no || ""),
        ]);
        examSubjects = subRes.data || [];
        examMarks = markRes.data || [];
      }
      
      // Build structured results: each exam with its subjects and marks
      const structuredResults = (examData || []).map((exam: any) => {
        const subs = examSubjects.filter((s: any) => s.exam_id === exam.id);
        const subjectsWithMarks = subs.map((sub: any) => {
          const mark = examMarks.find((m: any) => m.exam_subject_id === sub.id);
          return {
            subject_name: sub.subject_name,
            max_marks: Number(sub.max_marks),
            passing_marks: Number(sub.passing_marks),
            marks_obtained: mark ? Number(mark.marks_obtained) : 0,
          };
        });
        return { ...exam, subjects: subjectsWithMarks };
      });
      setResults(structuredResults);

      // Fetch fees
      const [feeStr, feePay] = await Promise.all([
        supabase.from("fee_structure").select("*").eq("class", studentData.class || ""),
        supabase.from("fee_payments").select("*").eq("student_admission_no", studentData.admission_no || "").order("created_at", { ascending: false }),
      ]);
      setFees({ structure: feeStr.data || [], payments: feePay.data || [] });

      setLoading(false);

      // Subscribe to realtime fee payment updates
      const feeChannel = supabase
        .channel('student-fee-payments')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'fee_payments', filter: `student_admission_no=eq.${studentData.admission_no}` },
          async () => {
            const { data: updatedPayments } = await supabase.from("fee_payments")
              .select("*").eq("student_admission_no", studentData.admission_no || "")
              .order("created_at", { ascending: false });
            setFees(prev => ({ ...prev, payments: updatedPayments || [] }));
          }
        ).subscribe();

      // Fetch results function (reusable for realtime)
      const fetchResults = async () => {
        const { data: examData } = await supabase.from("exams").select("*")
          .eq("class", studentData.class || "").eq("is_published", true)
          .order("created_at", { ascending: false });
        const eIds = (examData || []).map((e: any) => e.id);
        let eSubs: any[] = [];
        let eMarks: any[] = [];
        if (eIds.length > 0) {
          const [subRes, markRes] = await Promise.all([
            supabase.from("exam_subjects").select("*").in("exam_id", eIds).order("sort_order"),
            supabase.from("exam_marks").select("*").in("exam_id", eIds).eq("student_admission_no", studentData.admission_no || ""),
          ]);
          eSubs = subRes.data || [];
          eMarks = markRes.data || [];
        }
        const structured = (examData || []).map((exam: any) => {
          const subs = eSubs.filter((s: any) => s.exam_id === exam.id);
          return {
            ...exam,
            subjects: subs.map((sub: any) => {
              const mark = eMarks.find((m: any) => m.exam_subject_id === sub.id);
              return { subject_name: sub.subject_name, max_marks: Number(sub.max_marks), passing_marks: Number(sub.passing_marks), marks_obtained: mark ? Number(mark.marks_obtained) : 0 };
            }),
          };
        });
        setResults(structured);
      };
      fetchResults();

      // Fetch and subscribe to exams schedule
      const fetchStudentExams = async () => {
        const { data: examsData } = await supabase.from("exams").select("*")
          .eq("class", studentData.class || "").eq("is_published", true)
          .order("created_at", { ascending: false });
        const examIds = (examsData || []).map((e: any) => e.id);
        let examSubjects: any[] = [];
        if (examIds.length > 0) {
          const { data } = await supabase.from("exam_subjects").select("*").in("exam_id", examIds).order("exam_date").order("sort_order");
          examSubjects = data || [];
        }
        setStudentExams((examsData || []).map((exam: any) => ({
          ...exam,
          subjects: examSubjects.filter((s: any) => s.exam_id === exam.id),
        })));
      };
      fetchStudentExams();

      // Fetch homework function (reusable for realtime)
      const fetchHomework = async () => {
        const { data } = await supabase.from("homework").select("*")
          .eq("class", studentData.class || "").eq("is_published", true)
          .order("due_date", { ascending: false });
        setHomework(data || []);
      };
      fetchHomework();

      // Fetch attendance function (reusable for realtime)
      const fetchAttendance = async () => {
        const { data } = await supabase.from("attendance").select("*")
          .eq("student_admission_no", studentData.admission_no)
          .order("date", { ascending: false });
        setAttendance(data || []);
      };

      // Fetch notices function (reusable for realtime)
      const fetchNotices = async () => {
        const { data } = await supabase.from("notices").select("*")
          .eq("is_active", true).order("priority", { ascending: false });
        setNotices(data || []);
      };

      // Realtime: exams, results, marks, homework, attendance, notices
      const examChannel = supabase
        .channel('student-realtime')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'exams' }, () => { fetchStudentExams(); fetchResults(); })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'exam_subjects' }, () => { fetchStudentExams(); fetchResults(); })
        .on('postgres_changes', { event: '*', schema: 'public', table: 'exam_marks' }, () => fetchResults())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'homework' }, () => fetchHomework())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'attendance' }, () => fetchAttendance())
        .on('postgres_changes', { event: '*', schema: 'public', table: 'notices' }, () => fetchNotices())
        .subscribe();

      return () => { supabase.removeChannel(feeChannel); supabase.removeChannel(examChannel); };
    };
    init();
  }, [navigate]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const handleChangePassword = async () => {
    if (passwordForm.new !== passwordForm.confirm) {
      toast({ title: "Passwords do not match", variant: "destructive" }); return;
    }
    if (passwordForm.new.length < 6) {
      toast({ title: "Password must be at least 6 characters", variant: "destructive" }); return;
    }
    const { error } = await supabase.auth.updateUser({ password: passwordForm.new });
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Password changed successfully" });
    setPasswordForm({ current: "", new: "", confirm: "" });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground font-body">Loading...</p>
      </div>
    );
  }

  // Attendance summary
  const presentCount = attendance.filter((a) => a.status === "present").length;
  const absentCount = attendance.filter((a) => a.status === "absent").length;
  const totalDays = attendance.length;
  const attendancePercent = totalDays > 0 ? Math.round((presentCount / totalDays) * 100) : 0;

  // Fee summary
  const totalFee = fees.structure.filter((f) => !f.is_optional).reduce((s, f) => s + Number(f.amount), 0);
  const totalPaid = fees.payments.reduce((s, p) => s + Number(p.amount_paid), 0);
  const totalDue = totalFee - totalPaid;

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "profile", label: "Profile", icon: <Users className="h-4 w-4" /> },
    { id: "attendance", label: "Attendance", icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: "exams", label: "Exams", icon: <FileText className="h-4 w-4" /> },
    { id: "results", label: "Results", icon: <GraduationCap className="h-4 w-4" /> },
    { id: "homework", label: "Homework", icon: <BookOpen className="h-4 w-4" /> },
    { id: "notices", label: "Notices", icon: <Bell className="h-4 w-4" /> },
    { id: "fees", label: "Fees", icon: <IndianRupee className="h-4 w-4" /> },
    { id: "password", label: "Password", icon: <Lock className="h-4 w-4" /> },
  ];

  return (
    <PageTransition>
    <div className="min-h-screen bg-gradient-to-br from-muted/40 via-background to-accent/[0.03]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card/90 backdrop-blur-md border-b border-border/60 shadow-sm">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-gradient-to-br from-primary to-secondary text-primary-foreground">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-display text-lg font-bold text-foreground">{student?.full_name || "Student"}</h1>
              <p className="text-xs text-muted-foreground font-body">
                {student?.admission_no} · {student?.class} Class · B.S Academy
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
            <LogOut className="h-4 w-4" /> Logout
          </Button>
        </div>
      </header>

      {/* Summary Cards */}
      <div className="container mx-auto px-4 py-6">
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
          {[
            { label: "Attendance", value: `${attendancePercent}%`, sub: `${presentCount}/${totalDays} days`, gradient: "from-secondary/15 to-secondary/5" },
            { label: "Results", value: results.length > 0 ? `${results.length}` : "—", sub: results.length > 0 ? `${results.length} exams` : "No results", gradient: "from-primary/15 to-primary/5" },
            { label: "Due Amount", value: `₹${totalDue.toLocaleString("en-IN")}`, sub: `Paid: ₹${totalPaid.toLocaleString("en-IN")}`, gradient: totalDue > 0 ? "from-destructive/15 to-destructive/5" : "from-secondary/15 to-secondary/5" },
            { label: "Homework", value: homework.length, sub: "Pending tasks", gradient: "from-accent/15 to-accent/5" },
          ].map((card) => (
            <div key={card.label} className={`rounded-xl bg-gradient-to-br ${card.gradient} border border-border/30 p-4`}>
              <p className="text-xl font-bold text-foreground font-display">{card.value}</p>
              <p className="text-xs font-medium text-foreground/80 font-body">{card.label}</p>
              <p className="text-[10px] text-muted-foreground font-body">{card.sub}</p>
            </div>
          ))}
        </div>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-all whitespace-nowrap ${
                activeTab === t.id ? "bg-primary text-primary-foreground shadow-sm" : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
              }`}>
              {t.icon} {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {/* Profile */}
          {activeTab === "profile" && (
            <motion.div key="profile" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="admin-card p-6 space-y-4">
                <h2 className="font-display text-xl font-bold text-foreground">Profile Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm font-body">
                  {[
                    ["Name", student?.full_name],
                    ["Admission No", student?.admission_no],
                    ["Class", student?.class],
                    ["Section", student?.section || "—"],
                    ["Father's Name", student?.father_name || "—"],
                    ["Mother's Name", student?.mother_name || "—"],
                    ["Phone", student?.phone || "—"],
                    ["Gender", student?.gender || "—"],
                    ["DOB", student?.dob ? new Date(student.dob).toLocaleDateString("en-IN") : "—"],
                    ["Address", student?.address || "—"],
                    ["Academic Year", student?.academic_year || "—"],
                  ].map(([label, value]) => (
                    <div key={label as string}>
                      <p className="text-xs text-muted-foreground uppercase tracking-wider">{label}</p>
                      <p className="font-medium text-foreground">{value}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* Attendance */}
          {activeTab === "attendance" && (
            <motion.div key="attendance" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="admin-card p-6 mb-4">
                <h2 className="font-display text-xl font-bold text-foreground mb-2">Attendance Summary</h2>
                <div className="flex gap-4 flex-wrap text-sm font-body">
                  <span className="text-secondary font-semibold">Present: {presentCount}</span>
                  <span className="text-destructive font-semibold">Absent: {absentCount}</span>
                  <span className="text-accent font-semibold">Leave: {attendance.filter((a) => a.status === "leave").length}</span>
                  <span className="text-foreground font-semibold">Total: {totalDays} | {attendancePercent}%</span>
                </div>
              </div>
              {attendance.length === 0 ? (
                <p className="text-muted-foreground font-body text-center py-8">No attendance records</p>
              ) : (
                <div className="admin-card-elevated overflow-hidden">
                  <table className="w-full text-sm font-body">
                    <thead className="admin-table-header">
                      <tr>{["Date", "Status"].map((h) => (
                        <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase">{h}</th>
                      ))}</tr>
                    </thead>
                    <tbody>
                      {attendance.slice(0, 30).map((a) => (
                        <tr key={a.id} className="border-b border-border/15">
                          <td className="px-4 py-2.5 text-foreground">{new Date(a.date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</td>
                          <td className="px-4 py-2.5">
                            <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                              a.status === "present" ? "bg-secondary/10 text-secondary" :
                              a.status === "absent" ? "bg-destructive/10 text-destructive" : "bg-accent/10 text-accent"
                            }`}>{a.status}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {/* Exams Schedule */}
          {activeTab === "exams" && (
            <motion.div key="exams" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {studentExams.length === 0 ? (
                <div className="admin-empty-state">
                  <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-muted-foreground font-body">No exam schedule available</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {studentExams.map((exam: any) => (
                    <div key={exam.id} className="admin-card overflow-hidden">
                      <div className="flex items-center justify-between p-4 border-b border-border/20">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                            <FileText className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-display font-bold text-foreground">{exam.name}</h3>
                            <p className="text-xs text-muted-foreground font-body">
                              {exam.class} Class · {exam.academic_year}
                              {exam.start_date && ` · ${new Date(exam.start_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`}
                              {exam.end_date && ` - ${new Date(exam.end_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`}
                            </p>
                          </div>
                        </div>
                      </div>
                      {exam.subjects?.length > 0 ? (
                        <table className="w-full text-sm font-body">
                          <thead>
                            <tr className="border-b border-border/20 bg-muted/10">
                              {["Subject", "Date", "Time", "Shift", "Max Marks"].map(h => (
                                <th key={h} className="text-left px-4 py-2.5 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {exam.subjects.map((sub: any) => (
                              <tr key={sub.id} className="border-b border-border/10">
                                <td className="px-4 py-2.5 font-medium text-foreground">{sub.subject_name}</td>
                                <td className="px-4 py-2.5 text-muted-foreground text-xs">
                                  {sub.exam_date ? new Date(sub.exam_date).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short", year: "numeric" }) : "TBD"}
                                </td>
                                <td className="px-4 py-2.5 text-muted-foreground text-xs">
                                  {sub.start_time && sub.end_time ? `${sub.start_time.slice(0,5)} - ${sub.end_time.slice(0,5)}` : "TBD"}
                                </td>
                                <td className="px-4 py-2.5">
                                  {sub.shift ? (
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${sub.shift === "Morning" ? "bg-amber-500/10 text-amber-600" : "bg-primary/10 text-primary"}`}>{sub.shift}</span>
                                  ) : "—"}
                                </td>
                                <td className="px-4 py-2.5 text-foreground">{sub.max_marks}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      ) : (
                        <p className="px-4 py-3 text-sm text-muted-foreground font-body">Schedule not available yet.</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Results */}
          {activeTab === "results" && (
            <motion.div key="results" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {results.length === 0 ? (
                <div className="admin-empty-state">
                  <GraduationCap className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-muted-foreground font-body">No results published yet</p>
                </div>
              ) : (
                <div className="space-y-5">
                  {results.map((exam: any) => {
                    const subs = exam.subjects || [];
                    let totalObtained = 0;
                    let totalMax = 0;
                    let anyFail = false;

                    subs.forEach((s: any) => {
                      totalObtained += s.marks_obtained;
                      totalMax += s.max_marks;
                      if (s.marks_obtained < s.passing_marks) anyFail = true;
                    });

                    const pct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100 * 100) / 100 : 0;
                    const grade = pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B+" : pct >= 60 ? "B" : pct >= 50 ? "C" : pct >= 33 ? "D" : "F";
                    const status = anyFail || grade === "F" ? "FAIL" : "PASS";

                    return (
                      <div key={exam.id} className="admin-card overflow-hidden">
                        <div className="flex items-center justify-between p-4 border-b border-border/20">
                          <div>
                            <p className="font-display font-bold text-foreground">{exam.name}</p>
                            <p className="text-xs text-muted-foreground font-body mt-0.5">
                              {exam.class} Class · {exam.academic_year} · {subs.length} subjects
                            </p>
                          </div>
                          <div className="flex items-center gap-3">
                            <div className="text-right">
                              <p className="text-2xl font-bold text-primary font-display">{pct}%</p>
                              <div className="flex items-center gap-1.5 justify-end">
                                <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                                  grade === "F" ? "bg-destructive/10 text-destructive" : "bg-secondary/10 text-secondary"
                                }`}>{grade}</span>
                                <span className={`text-xs font-bold ${status === "PASS" ? "text-secondary" : "text-destructive"}`}>{status}</span>
                              </div>
                            </div>
                            <Button variant="outline" size="sm" className="gap-1" onClick={() => generateExamReportCardPDF(student, exam, subs)}>
                              <Download className="h-3.5 w-3.5" /> PDF
                            </Button>
                          </div>
                        </div>
                        {/* Subject-wise table */}
                        <table className="w-full text-sm font-body">
                          <thead>
                            <tr className="border-b border-border/20 bg-muted/20">
                              {["Subject", "Marks", "Max", "Passing", "Status"].map(h => (
                                <th key={h} className="text-left px-4 py-2.5 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {subs.map((s: any, i: number) => {
                              const passed = s.marks_obtained >= s.passing_marks;
                              return (
                                <tr key={i} className="border-b border-border/10">
                                  <td className="px-4 py-2.5 font-medium text-foreground">{s.subject_name}</td>
                                  <td className={`px-4 py-2.5 font-semibold ${passed ? "text-foreground" : "text-destructive"}`}>{s.marks_obtained}</td>
                                  <td className="px-4 py-2.5 text-muted-foreground">{s.max_marks}</td>
                                  <td className="px-4 py-2.5 text-muted-foreground">{s.passing_marks}</td>
                                  <td className="px-4 py-2.5">
                                    <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                                      passed ? "bg-secondary/10 text-secondary" : "bg-destructive/10 text-destructive"
                                    }`}>{passed ? "Pass" : "Fail"}</span>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                        {/* Summary row */}
                        <div className="px-4 py-3 bg-muted/10 border-t border-border/20 flex items-center gap-6 text-sm font-body flex-wrap">
                          <span className="font-semibold text-foreground">Total: {totalObtained}/{totalMax}</span>
                          <span className="font-bold text-primary">Percentage: {pct}%</span>
                          <span className={`font-semibold ${grade === "F" ? "text-destructive" : "text-secondary"}`}>Grade: {grade}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          )}

          {/* Homework */}
          {activeTab === "homework" && (
            <motion.div key="homework" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {homework.length === 0 ? (
                <div className="admin-empty-state">
                  <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-muted-foreground font-body">No homework assigned</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {homework.map((hw) => (
                    <div key={hw.id} className="admin-card p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-secondary/10 text-secondary font-semibold">{hw.subject}</span>
                        <span className="text-xs text-muted-foreground">Due: {new Date(hw.due_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                      </div>
                      <p className="font-medium text-foreground font-body">{hw.title}</p>
                      {hw.description && <p className="text-sm text-muted-foreground font-body mt-1">{hw.description}</p>}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Notices */}
          {activeTab === "notices" && (
            <motion.div key="notices" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              {notices.length === 0 ? (
                <div className="admin-empty-state">
                  <Bell className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
                  <p className="text-muted-foreground font-body">No notices</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {notices.map((n) => (
                    <div key={n.id} className="admin-card p-4">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">{n.category}</span>
                        <span className="text-xs text-muted-foreground">{new Date(n.created_at).toLocaleDateString("en-IN")}</span>
                      </div>
                      <p className="font-medium text-foreground font-body">{n.title}</p>
                      <p className="text-sm text-muted-foreground font-body mt-1">{n.content}</p>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* Fees */}
          {activeTab === "fees" && (
            <motion.div key="fees" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
                <div className="admin-card p-4 border-l-4 border-primary">
                  <p className="text-xl font-bold text-foreground font-display">₹{totalFee.toLocaleString("en-IN")}</p>
                  <p className="text-xs text-muted-foreground font-body">Total Fee</p>
                </div>
                <div className="admin-card p-4 border-l-4 border-secondary">
                  <p className="text-xl font-bold text-secondary font-display">₹{totalPaid.toLocaleString("en-IN")}</p>
                  <p className="text-xs text-muted-foreground font-body">Total Paid</p>
                </div>
                <div className={`admin-card p-4 border-l-4 ${totalDue > 0 ? "border-destructive" : "border-secondary"}`}>
                  <p className={`text-xl font-bold font-display ${totalDue > 0 ? "text-destructive" : "text-secondary"}`}>₹{totalDue.toLocaleString("en-IN")}</p>
                  <p className="text-xs text-muted-foreground font-body">Due Amount</p>
                </div>
              </div>

              {/* Month-wise Payment Tracker */}
              <h3 className="font-display font-semibold text-foreground mb-3">Month-wise Payment Status</h3>
              <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2 mb-6">
                {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((month) => {
                  const monthPayments = fees.payments.filter((p) => p.payment_month === month);
                  const monthPaid = monthPayments.reduce((s: number, p: any) => s + Number(p.amount_paid), 0);
                  const isPaid = monthPaid > 0;
                  return (
                    <div key={month} className={`rounded-xl p-3 text-center border transition-all ${
                      isPaid 
                        ? "bg-secondary/10 border-secondary/30" 
                        : "bg-muted/20 border-border/20"
                    }`}>
                      {isPaid ? (
                        <CheckCircle2 className="h-5 w-5 text-secondary mx-auto mb-1" />
                      ) : (
                        <XCircle className="h-5 w-5 text-muted-foreground/40 mx-auto mb-1" />
                      )}
                      <p className="text-xs font-semibold text-foreground font-body">{month.slice(0, 3)}</p>
                      {isPaid && (
                        <p className="text-[10px] text-secondary font-semibold mt-0.5">₹{monthPaid.toLocaleString("en-IN")}</p>
                      )}
                    </div>
                  );
                })}
              </div>

              {fees.payments.length > 0 && (
                <div>
                  <h3 className="font-display font-semibold text-foreground mb-3">Payment History</h3>
                  <div className="admin-card-elevated overflow-hidden">
                    <table className="w-full text-sm font-body">
                      <thead className="admin-table-header">
                        <tr>{["Receipt", "Fee Type", "Month", "Amount", "Mode", "Date", ""].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase">{h}</th>
                        ))}</tr>
                      </thead>
                      <tbody>
                        {fees.payments.map((p) => (
                          <tr key={p.id} className="border-b border-border/15">
                            <td className="px-4 py-2.5 font-mono text-xs text-primary">{p.receipt_number}</td>
                            <td className="px-4 py-2.5 text-foreground">{p.fee_type}</td>
                            <td className="px-4 py-2.5">
                              <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent font-semibold">{p.payment_month || "—"}</span>
                            </td>
                            <td className="px-4 py-2.5 text-secondary font-semibold">₹{Number(p.amount_paid).toLocaleString("en-IN")}</td>
                            <td className="px-4 py-2.5 text-muted-foreground capitalize">{p.payment_mode}</td>
                            <td className="px-4 py-2.5 text-muted-foreground text-xs">{new Date(p.payment_date).toLocaleDateString("en-IN")}</td>
                            <td className="px-4 py-2.5">
                              <div className="flex gap-1">
                                <Button variant="ghost" size="sm" onClick={() => generateFeeReceiptPDF(student, p)} className="gap-1 h-7 text-xs">
                                  <Download className="h-3 w-3" /> PDF
                                </Button>
                                <Button variant="ghost" size="sm" onClick={() => generateFeeReceiptPDF(student, p, true)} className="gap-1 h-7 text-xs">
                                  <Printer className="h-3 w-3" /> Print
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* Password Change */}
          {activeTab === "password" && (
            <motion.div key="password" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="admin-card p-6 max-w-md space-y-4">
                <h2 className="font-display text-xl font-bold text-foreground">Change Password</h2>
                <div>
                  <Label className="text-sm font-body text-muted-foreground">New Password</Label>
                  <div className="relative mt-1.5">
                    <Input type={showPasswords ? "text" : "password"} value={passwordForm.new}
                      onChange={(e) => setPasswordForm({ ...passwordForm, new: e.target.value })} placeholder="Enter new password" />
                    <button onClick={() => setShowPasswords(!showPasswords)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">
                      {showPasswords ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-body text-muted-foreground">Confirm Password</Label>
                  <Input type={showPasswords ? "text" : "password"} value={passwordForm.confirm}
                    onChange={(e) => setPasswordForm({ ...passwordForm, confirm: e.target.value })} placeholder="Confirm new password" className="mt-1.5" />
                </div>
                <Button onClick={handleChangePassword} className="admin-btn-primary w-full">Update Password</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
    </PageTransition>
  );
};

export default StudentDashboard;
