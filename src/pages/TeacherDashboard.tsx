import { useEffect, useState } from "react";
import PageTransition from "@/components/PageTransition";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import {
  LogOut, GraduationCap, Users, ClipboardCheck, FileText,
  Calendar, Check, X, Minus, Send, BookOpen, Plus, Trash2, Edit2, Eye, EyeOff
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

const sessions = Array.from({ length: 16 }, (_, i) => `${2020 + i}-${String(21 + i).padStart(2, "0")}`);
const grades = ["A+", "A", "B+", "B", "C", "D", "Fail"];

type Tab = "students" | "results" | "attendance" | "exams" | "homework";

const TeacherDashboard = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState<Tab>("students");
  const [teacherInfo, setTeacherInfo] = useState<any>(null);
  const [assignedClasses, setAssignedClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [admissionNo, setAdmissionNo] = useState("");
  const [loading, setLoading] = useState(true);
  const [teacherSubjects, setTeacherSubjects] = useState<string[]>([]);

  // Students state
  const [students, setStudents] = useState<any[]>([]);

  // Results state
  const [results, setResults] = useState<any[]>([]);
  const [teacherExams, setTeacherExams] = useState<any[]>([]);
  const [resultForm, setResultForm] = useState({
    student_admission_no: "", student_name: "", subject: "",
    marks_obtained: 0, total_marks: 0, session: "2024-25", grade: "A+",
  });
  const [showResultForm, setShowResultForm] = useState(false);

  // Attendance state
  const [attendanceDate, setAttendanceDate] = useState(new Date().toISOString().split("T")[0]);
  const [attendanceRecords, setAttendanceRecords] = useState<Record<string, string>>({});
  const [existingAttendance, setExistingAttendance] = useState<any[]>([]);

  // Homework state
  const [teacherHomework, setTeacherHomework] = useState<any[]>([]);
  const [showHwForm, setShowHwForm] = useState(false);
  const [editHwId, setEditHwId] = useState<string | null>(null);
  const [hwForm, setHwForm] = useState({ class: "", section: "", subject: "", title: "", description: "", due_date: "" });

  useEffect(() => {
    const check = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { navigate("/login"); return; }
      const { data: role } = await supabase.rpc("get_user_role", { _user_id: session.user.id });
      if (role !== "teacher") { navigate("/login"); return; }

      const { data: teacher } = await supabase
        .from("teachers").select("*")
        .eq("user_id", session.user.id).maybeSingle();

      if (teacher) {
        setTeacherInfo(teacher);
        setAdmissionNo(teacher.admission_no || "");
        const classes = teacher.assigned_classes?.length
          ? teacher.assigned_classes
          : (teacher.assigned_class ? [teacher.assigned_class] : []);
        setAssignedClasses(classes);
        setSelectedClass(classes[0] || "");
        const subs = teacher.subjects?.length
          ? teacher.subjects
          : (teacher.subject ? [teacher.subject] : []);
        setTeacherSubjects(subs);
      }
      setLoading(false);
    };
    check();
  }, [navigate]);

  // Fetch students for selected class
  useEffect(() => {
    if (!selectedClass) return;
    const fetchStudents = async () => {
      const { data } = await supabase
        .from("students").select("*")
        .eq("class", selectedClass)
        .order("admission_no");
      setStudents((data || []).filter((s: any) => s.full_name && s.full_name !== s.admission_no));
    };
    fetchStudents();
  }, [selectedClass]);

  // Fetch results
  useEffect(() => {
    if (!teacherInfo) return;
    const fetchResults = async () => {
      const { data } = await supabase
        .from("teacher_results").select("*")
        .eq("teacher_user_id", teacherInfo.user_id)
        .order("created_at", { ascending: false });
      setResults(data || []);
    };
    fetchResults();

    // Realtime subscription for results
    const channel = supabase
      .channel("teacher-results-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "teacher_results" }, () => fetchResults())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [teacherInfo]);

  // Fetch exams for assigned classes
  useEffect(() => {
    if (!assignedClasses.length) return;
    const fetchExams = async () => {
      const { data: examsData } = await supabase.from("exams").select("*")
        .in("class", assignedClasses)
        .order("created_at", { ascending: false });
      
      const examIds = (examsData || []).map((e: any) => e.id);
      let examSubjects: any[] = [];
      if (examIds.length > 0) {
        const { data } = await supabase.from("exam_subjects").select("*").in("exam_id", examIds).order("exam_date").order("sort_order");
        examSubjects = data || [];
      }
      
      const enriched = (examsData || []).map((exam: any) => ({
        ...exam,
        subjects: examSubjects.filter((s: any) => s.exam_id === exam.id),
      }));
      setTeacherExams(enriched);
    };
    fetchExams();

    // Realtime for exams
    const examChannel = supabase
      .channel("teacher-exams-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "exams" }, () => fetchExams())
      .on("postgres_changes", { event: "*", schema: "public", table: "exam_subjects" }, () => fetchExams())
      .subscribe();
    return () => { supabase.removeChannel(examChannel); };
  }, [assignedClasses]);

  // Fetch attendance for selected date & class
  useEffect(() => {
    if (!teacherInfo || !selectedClass) return;
    const fetchAttendance = async () => {
      const { data } = await supabase
        .from("attendance").select("*")
        .eq("class", selectedClass)
        .eq("date", attendanceDate);
      setExistingAttendance(data || []);
      const records: Record<string, string> = {};
      (data || []).forEach((a: any) => { records[a.student_admission_no] = a.status; });
      setAttendanceRecords(records);
    };
    fetchAttendance();
  }, [teacherInfo, selectedClass, attendanceDate]);

  // Fetch homework
  useEffect(() => {
    if (!teacherInfo) return;
    const fetchHw = async () => {
      const { data } = await supabase.from("homework").select("*")
        .eq("assigned_by", teacherInfo.user_id)
        .order("created_at", { ascending: false });
      setTeacherHomework(data || []);
    };
    fetchHw();
    const channel = supabase
      .channel("teacher-hw-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "homework" }, () => fetchHw())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [teacherInfo]);

  const resetHwForm = () => {
    setHwForm({ class: "", section: "", subject: "", title: "", description: "", due_date: "" });
    setEditHwId(null);
    setShowHwForm(false);
  };

  const handleSubmitHomework = async () => {
    if (!hwForm.class || !hwForm.subject || !hwForm.title || !hwForm.due_date) {
      toast({ title: "Please fill all required fields", variant: "destructive" }); return;
    }
    if (editHwId) {
      const { error } = await supabase.from("homework").update({ ...hwForm, updated_at: new Date().toISOString() }).eq("id", editHwId);
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Homework updated" });
    } else {
      const { error } = await supabase.from("homework").insert({
        ...hwForm,
        assigned_by: teacherInfo.user_id,
        teacher_name: teacherInfo.full_name || "",
        is_published: false,
      });
      if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
      toast({ title: "Homework assigned — pending admin approval" });
    }
    resetHwForm();
  };

  const handleDeleteHomework = async (id: string) => {
    await supabase.from("homework").delete().eq("id", id);
    toast({ title: "Homework deleted" });
  };
  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate("/login");
  };

  const calcPercentage = (o: number, t: number) => t > 0 ? Math.round((o / t) * 100 * 100) / 100 : 0;

  const handleSubmitResult = async () => {
    if (!resultForm.student_name.trim() || !resultForm.subject.trim()) {
      toast({ title: "Please fill required fields", variant: "destructive" });
      return;
    }
    const percentage = calcPercentage(resultForm.marks_obtained, resultForm.total_marks);
    const { error } = await supabase.from("teacher_results").insert({
      teacher_user_id: teacherInfo.user_id,
      student_name: resultForm.student_name,
      student_admission_no: resultForm.student_admission_no,
      class: selectedClass,
      session: resultForm.session,
      subject: resultForm.subject,
      marks_obtained: resultForm.marks_obtained,
      total_marks: resultForm.total_marks,
      percentage,
      grade: resultForm.grade,
      is_published: false,
    });
    if (error) {
      toast({ title: "Error submitting result", description: error.message, variant: "destructive" });
      return;
    }
    toast({ title: "Result submitted for admin review" });
    setResultForm({ student_admission_no: "", student_name: "", subject: "", marks_obtained: 0, total_marks: 0, session: "2024-25", grade: "A+" });
    setShowResultForm(false);
  };

  const handleSaveAttendance = async () => {
    if (!teacherInfo) return;
    const records = students.map((s) => ({
      teacher_user_id: teacherInfo.user_id,
      student_admission_no: s.admission_no,
      student_name: s.full_name,
      class: selectedClass,
      date: attendanceDate,
      status: attendanceRecords[s.admission_no] || "present",
    }));

    for (const rec of records) {
      const existing = existingAttendance.find((a) => a.student_admission_no === rec.student_admission_no);
      if (existing) {
        await supabase.from("attendance").update({ status: rec.status }).eq("id", existing.id);
      } else {
        await supabase.from("attendance").insert(rec);
      }
    }
    toast({ title: "Attendance saved" });
  };

  const setAllAttendance = (status: string) => {
    const records: Record<string, string> = {};
    students.forEach((s) => { records[s.admission_no] = status; });
    setAttendanceRecords(records);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <p className="text-muted-foreground font-body">Loading...</p>
      </div>
    );
  }

  const tabs: { id: Tab; label: string; icon: React.ReactNode }[] = [
    { id: "students", label: "Students", icon: <Users className="h-4 w-4" /> },
    { id: "exams", label: "Exam Schedule", icon: <BookOpen className="h-4 w-4" /> },
    { id: "results", label: "Upload Results", icon: <FileText className="h-4 w-4" /> },
    { id: "attendance", label: "Attendance", icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: "homework", label: "Homework", icon: <BookOpen className="h-4 w-4" /> },
  ];

  // Class selector component used across tabs
  const ClassSelector = () => (
    assignedClasses.length > 1 ? (
      <div className="flex gap-2 flex-wrap">
        {assignedClasses.map((cls) => (
          <button
            key={cls}
            onClick={() => setSelectedClass(cls)}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
              selectedClass === cls
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/40 text-muted-foreground hover:bg-muted/60"
            }`}
          >
            {cls}
          </button>
        ))}
      </div>
    ) : null
  );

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
              <h1 className="font-display text-lg font-bold text-foreground">
                {teacherInfo?.full_name !== admissionNo ? teacherInfo?.full_name : "Teacher Dashboard"}
              </h1>
              <p className="text-xs text-muted-foreground font-body">
                {admissionNo} · {assignedClasses.length > 0 && (
                  <span className="text-primary font-semibold">{assignedClasses.join(", ")} Class</span>
                )}
              </p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout} className="gap-2">
            <LogOut className="h-4 w-4" /> Logout
          </Button>
        </div>
      </header>

      {/* Tabs */}
      <div className="container mx-auto px-4 pt-6">
        <div className="flex gap-2 mb-6 bg-muted/30 p-1 rounded-xl w-fit">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? "bg-primary text-primary-foreground shadow-sm"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}
            >
              {tab.icon} {tab.label}
            </button>
          ))}
        </div>
      </div>

      <main className="container mx-auto px-4 pb-12">
        <AnimatePresence mode="wait">
          {/* STUDENTS TAB */}
          {activeTab === "students" && (
            <motion.div key="students" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground">{selectedClass} Class Students</h2>
                  <p className="text-sm text-muted-foreground font-body">{students.length} students enrolled</p>
                </div>
                <ClassSelector />
              </div>
              {students.length === 0 ? (
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground font-body">No students registered in {selectedClass} class yet.</p>
                </div>
              ) : (
                <div className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-xl overflow-hidden">
                  <table className="w-full text-sm font-body">
                    <thead className="bg-muted/40">
                      <tr className="border-b border-border/40">
                        {["#", "Adm No", "Name", "Father", "Phone", "Gender"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((s, i) => (
                        <tr key={s.id} className="border-b border-border/15 hover:bg-primary/[0.03]">
                          <td className="px-4 py-2.5 text-muted-foreground">{i + 1}</td>
                          <td className="px-4 py-2.5 font-mono text-xs text-primary font-semibold">{s.admission_no}</td>
                          <td className="px-4 py-2.5 font-medium text-foreground">{s.full_name}</td>
                          <td className="px-4 py-2.5 text-muted-foreground">{s.father_name || "—"}</td>
                          <td className="px-4 py-2.5 text-muted-foreground text-xs">{s.phone || "—"}</td>
                          <td className="px-4 py-2.5 text-muted-foreground">{s.gender || "—"}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {/* EXAMS TAB */}
          {activeTab === "exams" && (
            <motion.div key="exams" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground">Exam Schedule</h2>
                  <p className="text-sm text-muted-foreground font-body">Upcoming exams for your assigned classes</p>
                </div>
                <ClassSelector />
              </div>

              {teacherExams.filter(e => !selectedClass || e.class === selectedClass).length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground font-body">No exams scheduled yet.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {teacherExams.filter(e => !selectedClass || e.class === selectedClass).map((exam: any) => (
                    <div key={exam.id} className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-xl overflow-hidden">
                      <div className="flex items-center justify-between p-4 border-b border-border/20">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                            <BookOpen className="h-4 w-4 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-display font-bold text-foreground">{exam.name}</h3>
                            <p className="text-xs text-muted-foreground font-body">
                              <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold mr-2">{exam.class} Class</span>
                              {exam.academic_year}
                            </p>
                          </div>
                        </div>
                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                          exam.is_published ? "bg-secondary/10 text-secondary border border-secondary/20" : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                        }`}>{exam.is_published ? "Published" : "Draft"}</span>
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
                                  {sub.exam_date ? new Date(sub.exam_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                                </td>
                                <td className="px-4 py-2.5 text-muted-foreground text-xs">
                                  {sub.start_time && sub.end_time ? `${sub.start_time.slice(0,5)} - ${sub.end_time.slice(0,5)}` : "—"}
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
                        <p className="px-4 py-3 text-sm text-muted-foreground font-body">No subjects added yet.</p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {/* RESULTS TAB */}
          {activeTab === "results" && (
            <motion.div key="results" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground">Upload Results — {selectedClass}</h2>
                  <p className="text-sm text-muted-foreground font-body">Submit results · Admin will review & publish</p>
                </div>
                <div className="flex items-center gap-3">
                  <ClassSelector />
                  {!showResultForm && (
                    <Button onClick={() => setShowResultForm(true)} className="gap-2 bg-primary text-primary-foreground">
                      <FileText className="h-4 w-4" /> New Result
                    </Button>
                  )}
                </div>
              </div>

              {showResultForm && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-xl p-6 mb-6 space-y-4">
                  <h3 className="font-display font-semibold text-foreground">Submit Result — {selectedClass} Class</h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Student *</Label>
                      <Select value={resultForm.student_admission_no} onValueChange={(v) => {
                        const student = students.find((s) => s.admission_no === v);
                        setResultForm({ ...resultForm, student_admission_no: v, student_name: student?.full_name || "" });
                      }}>
                        <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select student" /></SelectTrigger>
                        <SelectContent className="bg-card max-h-60">
                          {students.map((s) => (
                            <SelectItem key={s.admission_no} value={s.admission_no}>{s.full_name} ({s.admission_no})</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Subject *</Label>
                      {teacherSubjects.length > 0 ? (
                        <Select value={resultForm.subject} onValueChange={(v) => setResultForm({ ...resultForm, subject: v })}>
                          <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select subject" /></SelectTrigger>
                          <SelectContent className="bg-card">
                            {teacherSubjects.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Input placeholder="e.g. Mathematics" value={resultForm.subject}
                          onChange={(e) => setResultForm({ ...resultForm, subject: e.target.value })} className="mt-1.5" />
                      )}
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Marks Obtained</Label>
                      <Input type="number" value={resultForm.marks_obtained || ""} onChange={(e) => setResultForm({ ...resultForm, marks_obtained: parseFloat(e.target.value) || 0 })} className="mt-1.5" />
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Total Marks</Label>
                      <Input type="number" value={resultForm.total_marks || ""} onChange={(e) => setResultForm({ ...resultForm, total_marks: parseFloat(e.target.value) || 0 })} className="mt-1.5" />
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Session</Label>
                      <Select value={resultForm.session} onValueChange={(v) => setResultForm({ ...resultForm, session: v })}>
                        <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-card">{sessions.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Grade</Label>
                      <Select value={resultForm.grade} onValueChange={(v) => setResultForm({ ...resultForm, grade: v })}>
                        <SelectTrigger className="mt-1.5"><SelectValue /></SelectTrigger>
                        <SelectContent className="bg-card">{grades.map((g) => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div className="flex gap-3 justify-end pt-2">
                    <Button variant="outline" onClick={() => setShowResultForm(false)}>Cancel</Button>
                    <Button onClick={handleSubmitResult} className="gap-2 bg-primary text-primary-foreground">
                      <Send className="h-4 w-4" /> Submit for Review
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Uploaded results list */}
              {results.length === 0 ? (
                <div className="text-center py-12">
                  <FileText className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground font-body">No results uploaded yet.</p>
                </div>
              ) : (
                <div className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-xl overflow-hidden">
                  <table className="w-full text-sm font-body">
                    <thead className="bg-muted/40">
                      <tr className="border-b border-border/40">
                        {["Student", "Class", "Subject", "Marks", "%", "Grade", "Session", "Status"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {results.map((r) => (
                        <tr key={r.id} className="border-b border-border/15">
                          <td className="px-4 py-2.5 font-medium text-foreground">{r.student_name}</td>
                          <td className="px-4 py-2.5">
                            <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">{r.class}</span>
                          </td>
                          <td className="px-4 py-2.5 text-muted-foreground">{r.subject}</td>
                          <td className="px-4 py-2.5 text-muted-foreground">{r.marks_obtained}/{r.total_marks}</td>
                          <td className="px-4 py-2.5 font-semibold text-foreground">{r.percentage}%</td>
                          <td className="px-4 py-2.5">
                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                              r.grade === "A+" ? "bg-secondary/10 text-secondary" :
                              r.grade === "Fail" ? "bg-destructive/10 text-destructive" :
                              "bg-accent/10 text-accent"
                            }`}>{r.grade}</span>
                          </td>
                          <td className="px-4 py-2.5 text-muted-foreground">{r.session}</td>
                          <td className="px-4 py-2.5">
                            <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                              r.is_published
                                ? "bg-secondary/10 text-secondary border border-secondary/20"
                                : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                            }`}>
                              {r.is_published ? "Published" : "Pending Review"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {/* ATTENDANCE TAB */}
          {activeTab === "attendance" && (
            <motion.div key="attendance" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground">Attendance — {selectedClass} Class</h2>
                  <p className="text-sm text-muted-foreground font-body">{students.length} students</p>
                </div>
                <div className="flex items-center gap-3 flex-wrap">
                  <ClassSelector />
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-muted-foreground" />
                    <Input type="date" value={attendanceDate} onChange={(e) => setAttendanceDate(e.target.value)}
                      className="w-44 h-9 text-sm" />
                  </div>
                  <Button onClick={handleSaveAttendance} className="gap-2 bg-primary text-primary-foreground" size="sm">
                    <Check className="h-4 w-4" /> Save
                  </Button>
                </div>
              </div>

              {/* Quick actions */}
              <div className="flex gap-2 mb-4">
                <Button variant="outline" size="sm" onClick={() => setAllAttendance("present")} className="gap-1.5 text-xs">
                  <Check className="h-3 w-3" /> All Present
                </Button>
                <Button variant="outline" size="sm" onClick={() => setAllAttendance("absent")} className="gap-1.5 text-xs">
                  <X className="h-3 w-3" /> All Absent
                </Button>
              </div>

              {students.length === 0 ? (
                <div className="text-center py-12">
                  <ClipboardCheck className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground font-body">No students in {selectedClass} class.</p>
                </div>
              ) : (
                <div className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-xl overflow-hidden">
                  <table className="w-full text-sm font-body">
                    <thead className="bg-muted/40">
                      <tr className="border-b border-border/40">
                        {["#", "Adm No", "Name", "Status"].map((h) => (
                          <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {students.map((s, i) => {
                        const status = attendanceRecords[s.admission_no] || "present";
                        return (
                          <tr key={s.id} className="border-b border-border/15">
                            <td className="px-4 py-2.5 text-muted-foreground">{i + 1}</td>
                            <td className="px-4 py-2.5 font-mono text-xs text-primary font-semibold">{s.admission_no}</td>
                            <td className="px-4 py-2.5 font-medium text-foreground">{s.full_name}</td>
                            <td className="px-4 py-2.5">
                              <div className="flex gap-1.5">
                                {["present", "absent", "late"].map((st) => (
                                  <button
                                    key={st}
                                    onClick={() => setAttendanceRecords({ ...attendanceRecords, [s.admission_no]: st })}
                                    className={`px-3 py-1 rounded-full text-xs font-semibold transition-all ${
                                      status === st
                                        ? st === "present" ? "bg-secondary/20 text-secondary ring-1 ring-secondary/30"
                                        : st === "absent" ? "bg-destructive/20 text-destructive ring-1 ring-destructive/30"
                                        : "bg-amber-500/20 text-amber-600 ring-1 ring-amber-500/30"
                                        : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
                                    }`}
                                  >
                                    {st === "present" ? <Check className="h-3 w-3 inline mr-1" /> :
                                     st === "absent" ? <X className="h-3 w-3 inline mr-1" /> :
                                     <Minus className="h-3 w-3 inline mr-1" />}
                                    {st.charAt(0).toUpperCase() + st.slice(1)}
                                  </button>
                                ))}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </motion.div>
          )}

          {/* HOMEWORK TAB */}
          {activeTab === "homework" && (
            <motion.div key="homework" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
              <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
                <div>
                  <h2 className="font-display text-xl font-bold text-foreground">Homework — {selectedClass} Class</h2>
                  <p className="text-sm text-muted-foreground font-body">Assign homework for your class students</p>
                </div>
                <div className="flex items-center gap-3">
                  <ClassSelector />
                  {!showHwForm && (
                    <Button onClick={() => { setHwForm({ ...hwForm, class: selectedClass }); setShowHwForm(true); }} className="gap-2 bg-primary text-primary-foreground">
                      <Plus className="h-4 w-4" /> Assign Homework
                    </Button>
                  )}
                </div>
              </div>

              {showHwForm && (
                <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}
                  className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-xl p-6 mb-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="font-display font-semibold text-foreground">{editHwId ? "Edit" : "New"} Homework</h3>
                    <Button variant="ghost" size="icon" onClick={resetHwForm}><X className="h-4 w-4" /></Button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Class *</Label>
                      <Select value={hwForm.class} onValueChange={(v) => setHwForm({ ...hwForm, class: v })}>
                        <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select class" /></SelectTrigger>
                        <SelectContent className="bg-card">
                          {assignedClasses.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Subject *</Label>
                      {teacherSubjects.length > 0 ? (
                        <Select value={hwForm.subject} onValueChange={(v) => setHwForm({ ...hwForm, subject: v })}>
                          <SelectTrigger className="mt-1.5"><SelectValue placeholder="Select subject" /></SelectTrigger>
                          <SelectContent className="bg-card">
                            {teacherSubjects.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      ) : (
                        <Input placeholder="e.g. Mathematics" value={hwForm.subject}
                          onChange={(e) => setHwForm({ ...hwForm, subject: e.target.value })} className="mt-1.5" />
                      )}
                    </div>
                    <div>
                      <Label className="text-sm font-medium text-muted-foreground">Due Date *</Label>
                      <Input type="date" value={hwForm.due_date} onChange={(e) => setHwForm({ ...hwForm, due_date: e.target.value })} className="mt-1.5" />
                    </div>
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Title *</Label>
                    <Input value={hwForm.title} onChange={(e) => setHwForm({ ...hwForm, title: e.target.value })} placeholder="e.g. Chapter 5 Exercise" className="mt-1.5" />
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Description</Label>
                    <Textarea value={hwForm.description} onChange={(e) => setHwForm({ ...hwForm, description: e.target.value })} placeholder="Details about the homework..." className="mt-1.5 min-h-[80px]" />
                  </div>
                  <div>
                    <Label className="text-sm font-medium text-muted-foreground">Section (optional)</Label>
                    <Input value={hwForm.section} onChange={(e) => setHwForm({ ...hwForm, section: e.target.value })} placeholder="e.g. A" className="mt-1.5" />
                  </div>
                  <div className="flex gap-3 justify-end pt-2">
                    <Button variant="outline" onClick={resetHwForm}>Cancel</Button>
                    <Button onClick={handleSubmitHomework} className="gap-2 bg-primary text-primary-foreground">
                      <Send className="h-4 w-4" /> {editHwId ? "Update" : "Assign"} Homework
                    </Button>
                  </div>
                </motion.div>
              )}

              {teacherHomework.filter(h => !selectedClass || h.class === selectedClass).length === 0 ? (
                <div className="text-center py-12">
                  <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-3" />
                  <p className="text-muted-foreground font-body">No homework assigned for {selectedClass} class yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {teacherHomework.filter(h => !selectedClass || h.class === selectedClass).map((hw: any) => (
                    <div key={hw.id} className="bg-card/60 backdrop-blur-sm border border-border/40 rounded-xl p-4 relative">
                      <div className="absolute top-3 right-3">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          hw.is_published
                            ? "bg-secondary/10 text-secondary border border-secondary/20"
                            : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                        }`}>
                          {hw.is_published ? "Published" : "Pending Approval"}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 flex-wrap mb-2 pr-24">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold">{hw.class}</span>
                        <span className="text-xs px-2 py-0.5 rounded-full bg-secondary/10 text-secondary font-semibold">{hw.subject}</span>
                        {hw.section && <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent font-semibold">Sec {hw.section}</span>}
                      </div>
                      <p className="font-medium text-foreground font-body">{hw.title}</p>
                      {hw.description && <p className="text-sm text-muted-foreground font-body mt-1 line-clamp-2">{hw.description}</p>}
                      <div className="flex items-center justify-between mt-3">
                        <p className="text-xs text-muted-foreground font-body">
                          Due: {new Date(hw.due_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                        {!hw.is_published && (
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => {
                              setHwForm({ class: hw.class, section: hw.section || "", subject: hw.subject, title: hw.title, description: hw.description || "", due_date: hw.due_date });
                              setEditHwId(hw.id);
                              setShowHwForm(true);
                            }} className="h-8 w-8"><Edit2 className="h-3.5 w-3.5" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteHomework(hw.id)} className="h-8 w-8 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
    </PageTransition>
  );
};

export default TeacherDashboard;
