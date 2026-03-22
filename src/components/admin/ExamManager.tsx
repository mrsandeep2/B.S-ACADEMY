import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Plus, Trash2, ChevronDown, ChevronUp, Edit2, Check, X,
  FileText, Lock, Unlock, Download, Users, BookOpen, Eye
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { generateExamReportCardPDF } from "@/lib/pdfGenerators";

const classes = ["Nursery", "LKG", "UKG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];
const academicYears = Array.from({ length: 16 }, (_, i) => `${2020 + i}-${String(21 + i).padStart(2, "0")}`);
const examTypes = ["Unit Test 1", "Unit Test 2", "Unit Test 3", "Half Yearly", "Annual Exam"];

type ViewMode = "list" | "subjects" | "marks";

const ExamManager = () => {
  const { toast } = useToast();
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [createForm, setCreateForm] = useState({ name: "Unit Test 1", class: "", academic_year: "2025-26", start_date: "", end_date: "" });

  // Current exam being managed
  const [activeExam, setActiveExam] = useState<any>(null);
  const [viewMode, setViewMode] = useState<ViewMode>("list");

  // Subjects state
  const [subjects, setSubjects] = useState<any[]>([]);
  const [subjectForm, setSubjectForm] = useState({ subject_name: "", max_marks: 100, passing_marks: 33, exam_date: "", start_time: "", end_time: "", shift: "Morning" });

  // Marks state
  const [students, setStudents] = useState<any[]>([]);
  const [marks, setMarks] = useState<Record<string, Record<string, number>>>({});
  const [savingMarks, setSavingMarks] = useState(false);

  const [selectedYear, setSelectedYear] = useState("2025-26");
  const [selectedClass, setSelectedClass] = useState("All");

  const fetchExams = async () => {
    let q = supabase.from("exams").select("*").eq("academic_year", selectedYear).order("created_at", { ascending: false });
    if (selectedClass !== "All") q = q.eq("class", selectedClass);
    const { data } = await q;
    setExams(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchExams(); }, [selectedYear, selectedClass]);

  const handleCreateExam = async () => {
    if (!createForm.name || !createForm.class) {
      toast({ title: "Please fill exam name and class", variant: "destructive" }); return;
    }
    const { error } = await supabase.from("exams").insert({
      name: createForm.name,
      class: createForm.class,
      academic_year: createForm.academic_year,
      start_date: createForm.start_date || null,
      end_date: createForm.end_date || null,
    });
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Exam created successfully" });
    setShowCreateForm(false);
    setCreateForm({ name: "Unit Test 1", class: "", academic_year: "2025-26", start_date: "", end_date: "" });
    fetchExams();
  };

  const handleDeleteExam = async (id: string) => {
    await supabase.from("exams").delete().eq("id", id);
    toast({ title: "Exam deleted" });
    if (activeExam?.id === id) { setActiveExam(null); setViewMode("list"); }
    fetchExams();
  };

  const handlePublish = async (exam: any) => {
    const { data: { session } } = await supabase.auth.getSession();
    await supabase.from("exams").update({ is_published: true, published_by: session?.user.id, updated_at: new Date().toISOString() }).eq("id", exam.id);
    toast({ title: `${exam.name} results published for ${exam.class} class` });
    fetchExams();
  };

  const handleUnpublish = async (exam: any) => {
    await supabase.from("exams").update({ is_published: false, published_by: null, updated_at: new Date().toISOString() }).eq("id", exam.id);
    toast({ title: `${exam.name} results unpublished` });
    fetchExams();
  };

  // ─── Subjects ───
  const fetchSubjects = async (examId: string) => {
    const { data } = await supabase.from("exam_subjects").select("*").eq("exam_id", examId).order("sort_order");
    setSubjects(data || []);
  };

  const handleAddSubject = async () => {
    if (!subjectForm.subject_name || !activeExam) return;
    const { error } = await supabase.from("exam_subjects").insert({
      exam_id: activeExam.id,
      subject_name: subjectForm.subject_name,
      max_marks: subjectForm.max_marks,
      passing_marks: subjectForm.passing_marks,
      exam_date: subjectForm.exam_date || null,
      start_time: subjectForm.start_time || null,
      end_time: subjectForm.end_time || null,
      shift: subjectForm.shift,
      sort_order: subjects.length,
    });
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Subject added" });
    setSubjectForm({ subject_name: "", max_marks: 100, passing_marks: 33, exam_date: "", start_time: "", end_time: "", shift: "Morning" });
    fetchSubjects(activeExam.id);
  };

  const handleDeleteSubject = async (id: string) => {
    await supabase.from("exam_subjects").delete().eq("id", id);
    toast({ title: "Subject deleted" });
    if (activeExam) fetchSubjects(activeExam.id);
  };

  // ─── Marks ───
  const fetchStudentsAndMarks = async (exam: any) => {
    const [studentsRes, marksRes] = await Promise.all([
      supabase.from("students").select("admission_no, full_name, class, father_name, mother_name, phone, dob").eq("class", exam.class).order("admission_no"),
      supabase.from("exam_marks").select("*").eq("exam_id", exam.id),
    ]);
    const studentsList = (studentsRes.data || []).filter((s: any) => s.full_name && s.full_name !== s.admission_no);
    setStudents(studentsList);

    // Build marks map: { admNo: { subjectId: marks } }
    const marksMap: Record<string, Record<string, number>> = {};
    (marksRes.data || []).forEach((m: any) => {
      if (!marksMap[m.student_admission_no]) marksMap[m.student_admission_no] = {};
      marksMap[m.student_admission_no][m.exam_subject_id] = Number(m.marks_obtained);
    });
    setMarks(marksMap);
  };

  const handleMarkChange = (admNo: string, subjectId: string, value: number) => {
    setMarks(prev => ({
      ...prev,
      [admNo]: { ...(prev[admNo] || {}), [subjectId]: value }
    }));
  };

  const handleSaveAllMarks = async () => {
    if (!activeExam) return;
    setSavingMarks(true);
    const { data: { session } } = await supabase.auth.getSession();

    const upsertData: any[] = [];
    for (const admNo of Object.keys(marks)) {
      for (const subId of Object.keys(marks[admNo])) {
        upsertData.push({
          exam_id: activeExam.id,
          exam_subject_id: subId,
          student_admission_no: admNo,
          marks_obtained: marks[admNo][subId],
          entered_by: session?.user.id,
          updated_at: new Date().toISOString(),
        });
      }
    }

    if (upsertData.length > 0) {
      const { error } = await supabase.from("exam_marks").upsert(upsertData, { onConflict: "exam_subject_id,student_admission_no" });
      if (error) { toast({ title: "Error saving marks", description: error.message, variant: "destructive" }); setSavingMarks(false); return; }
    }
    toast({ title: `Marks saved for ${students.length} students` });
    setSavingMarks(false);
  };

  const openExamView = (exam: any, mode: ViewMode) => {
    setActiveExam(exam);
    setViewMode(mode);
    if (mode === "subjects") fetchSubjects(exam.id);
    if (mode === "marks") { fetchSubjects(exam.id); fetchStudentsAndMarks(exam); }
  };

  const calcGrade = (pct: number) => pct >= 90 ? "A+" : pct >= 80 ? "A" : pct >= 70 ? "B+" : pct >= 60 ? "B" : pct >= 50 ? "C" : pct >= 33 ? "D" : "F";

  const downloadStudentPDF = (student: any) => {
    if (!activeExam || subjects.length === 0) return;
    const studentMarks = marks[student.admission_no] || {};
    const subjectResults = subjects.map((sub: any) => ({
      subject_name: sub.subject_name,
      max_marks: Number(sub.max_marks),
      passing_marks: Number(sub.passing_marks),
      marks_obtained: studentMarks[sub.id] ?? 0,
    }));
    generateExamReportCardPDF(student, activeExam, subjectResults);
  };

  // ─── List View ───
  if (viewMode === "list") {
    return (
      <div>
        <div className="admin-page-header flex items-center justify-between flex-wrap gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-foreground">Exam Management</h1>
            <p className="text-sm text-muted-foreground font-body mt-1">Create exams, add subjects, enter marks, publish results.</p>
          </div>
          <Button onClick={() => setShowCreateForm(true)} className="admin-btn-primary gap-1.5">
            <Plus className="h-4 w-4" /> Create Exam
          </Button>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-5 flex-wrap">
          <Select value={selectedYear} onValueChange={setSelectedYear}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-card">{academicYears.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
          </Select>
          <Select value={selectedClass} onValueChange={setSelectedClass}>
            <SelectTrigger className="w-32"><SelectValue /></SelectTrigger>
            <SelectContent className="bg-card">
              <SelectItem value="All">All Classes</SelectItem>
              {classes.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>

        {/* Create Exam Form */}
        <AnimatePresence>
          {showCreateForm && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} exit={{ opacity: 0, height: 0 }} className="admin-card p-5 mb-5">
              <h3 className="font-display font-bold text-foreground mb-4">Create New Exam</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                <div>
                  <Label className="text-xs text-muted-foreground">Exam Name</Label>
                  <Select value={createForm.name} onValueChange={v => setCreateForm({ ...createForm, name: v })}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-card">{examTypes.map(e => <SelectItem key={e} value={e}>{e}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Class</Label>
                  <Select value={createForm.class} onValueChange={v => setCreateForm({ ...createForm, class: v })}>
                    <SelectTrigger className="mt-1"><SelectValue placeholder="Select class" /></SelectTrigger>
                    <SelectContent className="bg-card">{classes.map(c => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Academic Year</Label>
                  <Select value={createForm.academic_year} onValueChange={v => setCreateForm({ ...createForm, academic_year: v })}>
                    <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                    <SelectContent className="bg-card">{academicYears.map(y => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">Start Date</Label>
                  <Input type="date" value={createForm.start_date} onChange={e => setCreateForm({ ...createForm, start_date: e.target.value })} className="mt-1" />
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground">End Date</Label>
                  <Input type="date" value={createForm.end_date} onChange={e => setCreateForm({ ...createForm, end_date: e.target.value })} className="mt-1" />
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <Button onClick={handleCreateExam} className="admin-btn-primary">Create Exam</Button>
                <Button variant="outline" onClick={() => setShowCreateForm(false)}>Cancel</Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Exam List */}
        {loading ? (
          <p className="text-muted-foreground text-center py-12 font-body">Loading...</p>
        ) : exams.length === 0 ? (
          <div className="admin-empty-state">
            <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4"><FileText className="h-12 w-12 text-muted-foreground/30" /></div>
            <h2 className="font-display text-lg font-semibold text-foreground mb-1">No Exams</h2>
            <p className="text-sm text-muted-foreground font-body">Create your first exam to get started.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {exams.map((exam) => (
              <motion.div key={exam.id} layout className="admin-card p-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                      <FileText className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-foreground">{exam.name}</h3>
                      <p className="text-xs text-muted-foreground font-body">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold mr-2">{exam.class} Class</span>
                        {exam.academic_year}
                        {exam.start_date && ` · ${new Date(exam.start_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`}
                        {exam.end_date && ` - ${new Date(exam.end_date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}`}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      exam.is_published
                        ? "bg-secondary/10 text-secondary border border-secondary/20"
                        : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                    }`}>
                      {exam.is_published ? "Published" : "Draft"}
                    </span>
                    <Button variant="outline" size="sm" className="h-8 text-xs gap-1" onClick={() => openExamView(exam, "subjects")}>
                      <BookOpen className="h-3 w-3" /> Subjects
                    </Button>
                    <Button variant="outline" size="sm" className="h-8 text-xs gap-1" onClick={() => openExamView(exam, "marks")}>
                      <Edit2 className="h-3 w-3" /> Marks
                    </Button>
                    {exam.is_published ? (
                      <Button variant="outline" size="sm" className="h-8 text-xs gap-1 text-amber-600 border-amber-500/30 hover:bg-amber-500/10" onClick={() => handleUnpublish(exam)}>
                        <Unlock className="h-3 w-3" /> Unpublish
                      </Button>
                    ) : (
                      <Button size="sm" className="h-8 text-xs gap-1 bg-secondary hover:bg-secondary/90 text-secondary-foreground" onClick={() => handlePublish(exam)}>
                        <Lock className="h-3 w-3" /> Publish
                      </Button>
                    )}
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:bg-destructive/10" onClick={() => handleDeleteExam(exam.id)}>
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ─── Subjects View ───
  if (viewMode === "subjects" && activeExam) {
    return (
      <div>
        <div className="admin-page-header">
          <Button variant="ghost" size="sm" onClick={() => setViewMode("list")} className="mb-2 text-muted-foreground hover:text-foreground gap-1">
            ← Back to Exams
          </Button>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {activeExam.name} — {activeExam.class} Class
          </h1>
          <p className="text-sm text-muted-foreground font-body mt-1">Define subjects with max marks and passing marks.</p>
        </div>

        {/* Add Subject Form */}
        <div className="admin-card p-4 mb-5">
          <h3 className="font-display font-semibold text-foreground mb-3">Add Subject</h3>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 items-end">
            <div>
              <Label className="text-xs text-muted-foreground">Subject Name *</Label>
              <Input value={subjectForm.subject_name} onChange={e => setSubjectForm({ ...subjectForm, subject_name: e.target.value })} placeholder="e.g. Math" className="mt-1" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Max Marks</Label>
              <Input type="number" value={subjectForm.max_marks} onChange={e => setSubjectForm({ ...subjectForm, max_marks: Number(e.target.value) })} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Passing Marks</Label>
              <Input type="number" value={subjectForm.passing_marks} onChange={e => setSubjectForm({ ...subjectForm, passing_marks: Number(e.target.value) })} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Exam Date</Label>
              <Input type="date" value={subjectForm.exam_date} onChange={e => setSubjectForm({ ...subjectForm, exam_date: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Start Time</Label>
              <Input type="time" value={subjectForm.start_time} onChange={e => setSubjectForm({ ...subjectForm, start_time: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">End Time</Label>
              <Input type="time" value={subjectForm.end_time} onChange={e => setSubjectForm({ ...subjectForm, end_time: e.target.value })} className="mt-1" />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground">Shift</Label>
              <Select value={subjectForm.shift} onValueChange={v => setSubjectForm({ ...subjectForm, shift: v })}>
                <SelectTrigger className="mt-1"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card">
                  <SelectItem value="Morning">Morning</SelectItem>
                  <SelectItem value="Afternoon">Afternoon</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleAddSubject} className="admin-btn-primary gap-1 h-10"><Plus className="h-4 w-4" /> Add</Button>
          </div>
        </div>

        {/* Subjects list */}
        {subjects.length === 0 ? (
          <p className="text-muted-foreground text-center py-8 font-body">No subjects added yet.</p>
        ) : (
          <div className="admin-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-body">
                <thead>
                  <tr className="border-b border-border/30 bg-muted/20">
                    {["#", "Subject", "Max", "Pass", "Date", "Time", "Shift", ""].map(h => (
                      <th key={h} className="text-left px-3 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((sub, i) => (
                    <tr key={sub.id} className="border-b border-border/10 hover:bg-primary/[0.02]">
                      <td className="px-3 py-2.5 text-muted-foreground">{i + 1}</td>
                      <td className="px-3 py-2.5 font-medium text-foreground">{sub.subject_name}</td>
                      <td className="px-3 py-2.5 text-foreground">{sub.max_marks}</td>
                      <td className="px-3 py-2.5 text-foreground">{sub.passing_marks}</td>
                      <td className="px-3 py-2.5 text-muted-foreground text-xs">
                        {sub.exam_date ? new Date(sub.exam_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—"}
                      </td>
                      <td className="px-3 py-2.5 text-muted-foreground text-xs">
                        {sub.start_time && sub.end_time ? `${sub.start_time.slice(0,5)} - ${sub.end_time.slice(0,5)}` : sub.start_time ? sub.start_time.slice(0,5) : "—"}
                      </td>
                      <td className="px-3 py-2.5">
                        {sub.shift ? (
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${sub.shift === "Morning" ? "bg-amber-500/10 text-amber-600" : "bg-primary/10 text-primary"}`}>{sub.shift}</span>
                        ) : "—"}
                      </td>
                      <td className="px-3 py-2.5 text-right">
                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10" onClick={() => handleDeleteSubject(sub.id)}>
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className="mt-4">
          <Button variant="outline" onClick={() => openExamView(activeExam, "marks")} className="gap-1">
            <Edit2 className="h-4 w-4" /> Go to Enter Marks →
          </Button>
        </div>
      </div>
    );
  }

  // ─── Marks Entry View ───
  if (viewMode === "marks" && activeExam) {
    const isLocked = activeExam.is_published;
    return (
      <div>
        <div className="admin-page-header">
          <Button variant="ghost" size="sm" onClick={() => setViewMode("list")} className="mb-2 text-muted-foreground hover:text-foreground gap-1">
            ← Back to Exams
          </Button>
          <div className="flex items-center justify-between flex-wrap gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold text-foreground">
                Enter Marks — {activeExam.name}
              </h1>
              <p className="text-sm text-muted-foreground font-body mt-1">
                {activeExam.class} Class · {students.length} students · {subjects.length} subjects
                {isLocked && <span className="text-destructive font-semibold ml-2">🔒 Published — Unpublish to edit</span>}
              </p>
            </div>
            {!isLocked && (
              <Button onClick={handleSaveAllMarks} disabled={savingMarks} className="admin-btn-primary gap-1.5">
                <Check className="h-4 w-4" /> {savingMarks ? "Saving..." : "Save All Marks"}
              </Button>
            )}
          </div>
        </div>

        {subjects.length === 0 ? (
          <div className="admin-empty-state">
            <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground font-body">Add subjects first before entering marks.</p>
            <Button variant="outline" className="mt-3" onClick={() => openExamView(activeExam, "subjects")}>Add Subjects</Button>
          </div>
        ) : students.length === 0 ? (
          <div className="admin-empty-state">
            <Users className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <p className="text-muted-foreground font-body">No students found for {activeExam.class} class.</p>
          </div>
        ) : (
          <div className="admin-card overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm font-body">
                <thead>
                  <tr className="border-b border-border/30 bg-muted/20">
                    <th className="text-left px-3 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider sticky left-0 bg-muted/20 z-10">Student</th>
                    <th className="text-left px-3 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">Adm No</th>
                    {subjects.map(sub => (
                      <th key={sub.id} className="text-center px-3 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider min-w-[80px]">
                        {sub.subject_name}<br />
                        <span className="text-[10px] font-normal">({sub.max_marks})</span>
                      </th>
                    ))}
                    <th className="text-center px-3 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">Total</th>
                    <th className="text-center px-3 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">%</th>
                    <th className="text-center px-3 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">Grade</th>
                    <th className="text-center px-3 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">Status</th>
                    <th className="px-3 py-3"></th>
                  </tr>
                </thead>
                <tbody>
                  {students.map((student, si) => {
                    const studentMarks = marks[student.admission_no] || {};
                    let totalObtained = 0;
                    let totalMax = 0;
                    let failed = false;

                    subjects.forEach((sub: any) => {
                      const m = studentMarks[sub.id] ?? 0;
                      totalObtained += m;
                      totalMax += Number(sub.max_marks);
                      if (m < Number(sub.passing_marks)) failed = true;
                    });

                    const pct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100 * 100) / 100 : 0;
                    const grade = calcGrade(pct);
                    const status = failed || grade === "F" ? "FAIL" : "PASS";

                    return (
                      <tr key={student.admission_no} className={`border-b border-border/10 ${si % 2 === 0 ? "" : "bg-muted/5"}`}>
                        <td className="px-3 py-2 font-medium text-foreground whitespace-nowrap sticky left-0 bg-card z-10">{student.full_name}</td>
                        <td className="px-3 py-2 text-muted-foreground text-xs">{student.admission_no}</td>
                        {subjects.map(sub => {
                          const val = studentMarks[sub.id] ?? "";
                          const isFail = typeof val === "number" && val < Number(sub.passing_marks) && val > 0;
                          return (
                            <td key={sub.id} className="px-1 py-1.5 text-center">
                              <Input
                                type="number"
                                min={0}
                                max={sub.max_marks}
                                value={val === "" ? "" : val}
                                onChange={e => handleMarkChange(student.admission_no, sub.id, Number(e.target.value) || 0)}
                                disabled={isLocked}
                                className={`h-8 w-16 text-center text-xs mx-auto ${isFail ? "border-destructive/50 text-destructive" : ""}`}
                              />
                            </td>
                          );
                        })}
                        <td className="px-3 py-2 text-center font-semibold text-foreground">{totalObtained}/{totalMax}</td>
                        <td className="px-3 py-2 text-center font-bold text-primary">{pct}%</td>
                        <td className="px-3 py-2 text-center">
                          <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                            grade === "A+" ? "bg-secondary/10 text-secondary" : grade === "F" ? "bg-destructive/10 text-destructive" : "bg-accent/10 text-accent"
                          }`}>{grade}</span>
                        </td>
                        <td className="px-3 py-2 text-center">
                          <span className={`text-xs font-bold ${status === "PASS" ? "text-secondary" : "text-destructive"}`}>{status}</span>
                        </td>
                        <td className="px-2 py-2">
                          <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => downloadStudentPDF(student)} title="Download PDF">
                            <Download className="h-3 w-3" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    );
  }

  return null;
};

export default ExamManager;
