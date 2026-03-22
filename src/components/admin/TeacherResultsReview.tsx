import { useState, useEffect } from "react";
import { FileCheck, Check, Edit2, X, Trash2, Download, ChevronDown, ChevronUp, Lock, Unlock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";
import { generateStudentResultPDF } from "@/lib/pdfGenerators";

const grades = ["A+", "A", "B+", "B", "C", "D", "Fail"];
const classes = ["Nursery", "LKG", "UKG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];
const sessions = Array.from({ length: 16 }, (_, i) => `${2020 + i}-${String(21 + i).padStart(2, "0")}`);

const TeacherResultsReview = () => {
  const [results, setResults] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState({ marks_obtained: 0, total_marks: 0, grade: "A+" });
  const [expandedClass, setExpandedClass] = useState<string | null>(null);
  const [selectedSession, setSelectedSession] = useState("2024-25");
  const { toast } = useToast();

  const fetchResults = async () => {
    const { data } = await supabase
      .from("teacher_results")
      .select("*")
      .eq("session", selectedSession)
      .order("class").order("student_name");
    setResults(data || []);
    setLoading(false);
  };

  const fetchStudents = async () => {
    const { data } = await supabase.from("students").select("admission_no, full_name, class, father_name, mother_name, phone, dob");
    setStudents(data || []);
  };

  useEffect(() => { fetchResults(); fetchStudents(); }, [selectedSession]);

  const handleBulkPublish = async (cls: string) => {
    const { data: { session } } = await supabase.auth.getSession();
    const ids = results.filter(r => r.class === cls && !r.is_published).map(r => r.id);
    if (ids.length === 0) { toast({ title: "All results already published" }); return; }
    const { error } = await supabase.from("teacher_results")
      .update({ is_published: true, published_by: session?.user.id, updated_at: new Date().toISOString() })
      .in("id", ids);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: `Published ${ids.length} results for ${cls} class` });
    fetchResults();
  };

  const handleBulkUnpublish = async (cls: string) => {
    const ids = results.filter(r => r.class === cls && r.is_published).map(r => r.id);
    if (ids.length === 0) return;
    const { error } = await supabase.from("teacher_results")
      .update({ is_published: false, published_by: null, updated_at: new Date().toISOString() })
      .in("id", ids);
    if (error) { toast({ title: "Error", variant: "destructive" }); return; }
    toast({ title: `Unpublished results for ${cls} class` });
    fetchResults();
  };

  const handleEdit = (r: any) => {
    setEditForm({ marks_obtained: r.marks_obtained, total_marks: r.total_marks, grade: r.grade || "A+" });
    setEditingId(r.id);
  };

  const handleSaveEdit = async () => {
    if (!editingId) return;
    const percentage = editForm.total_marks > 0
      ? Math.round((editForm.marks_obtained / editForm.total_marks) * 100 * 100) / 100 : 0;
    const { error } = await supabase.from("teacher_results").update({
      marks_obtained: editForm.marks_obtained,
      total_marks: editForm.total_marks,
      grade: editForm.grade,
      percentage,
      updated_at: new Date().toISOString(),
    }).eq("id", editingId);
    if (error) { toast({ title: "Error", variant: "destructive" }); return; }
    toast({ title: "Result updated" });
    setEditingId(null);
    fetchResults();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("teacher_results").delete().eq("id", id);
    toast({ title: "Result deleted" });
    fetchResults();
  };

  const downloadStudentPDF = (studentAdmNo: string, cls: string) => {
    const studentResults = results.filter(r => r.student_admission_no === studentAdmNo && r.class === cls && r.is_published);
    const student = students.find(s => s.admission_no === studentAdmNo);
    if (studentResults.length === 0) { toast({ title: "No published results to download", variant: "destructive" }); return; }
    generateStudentResultPDF(student || { full_name: studentResults[0].student_name, admission_no: studentAdmNo, class: cls }, studentResults, selectedSession);
  };

  // Group results by class
  const classGroups = classes.map(cls => {
    const classResults = results.filter(r => r.class === cls);
    const published = classResults.filter(r => r.is_published).length;
    const pending = classResults.filter(r => !r.is_published).length;
    const uniqueStudents = [...new Set(classResults.map(r => r.student_admission_no || r.student_name))];
    return { cls, total: classResults.length, published, pending, uniqueStudents, results: classResults };
  }).filter(g => g.total > 0);

  return (
    <div>
      <div className="admin-page-header flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Teacher Results Review</h1>
          <p className="text-sm text-muted-foreground font-body mt-1">
            Publish results class-wise. Download subject-wise PDF per student.
          </p>
        </div>
        <Select value={selectedSession} onValueChange={setSelectedSession}>
          <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
          <SelectContent className="bg-card">{sessions.map(s => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {loading ? (
        <p className="text-muted-foreground text-center py-12 font-body">Loading...</p>
      ) : classGroups.length === 0 ? (
        <div className="admin-empty-state">
          <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4"><FileCheck className="h-12 w-12 text-muted-foreground/30" /></div>
          <h2 className="font-display text-lg font-semibold text-foreground mb-1">No Results</h2>
          <p className="text-sm text-muted-foreground font-body">No teacher-uploaded results for {selectedSession}.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {classGroups.map(({ cls, total, published, pending, uniqueStudents, results: classResults }) => {
            const isExpanded = expandedClass === cls;
            const allPublished = pending === 0;
            return (
              <motion.div key={cls} layout className="admin-card overflow-hidden">
                {/* Card Header */}
                <button
                  onClick={() => setExpandedClass(isExpanded ? null : cls)}
                  className="w-full flex items-center justify-between p-4 hover:bg-muted/20 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                      <span className="font-display font-bold text-primary text-sm">{cls}</span>
                    </div>
                    <div className="text-left">
                      <h3 className="font-display font-bold text-foreground">{cls} Class</h3>
                      <p className="text-xs text-muted-foreground font-body">
                        {uniqueStudents.length} students · {total} entries
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                      allPublished
                        ? "bg-secondary/10 text-secondary border border-secondary/20"
                        : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                    }`}>
                      {allPublished ? "All Published" : `${pending} Pending`}
                    </span>
                    {/* Progress bar */}
                    <div className="w-20 h-2 bg-muted/30 rounded-full overflow-hidden hidden sm:block">
                      <div className="h-full bg-secondary rounded-full transition-all" style={{ width: `${total > 0 ? (published / total) * 100 : 0}%` }} />
                    </div>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                  </div>
                </button>

                {/* Expanded Content */}
                <AnimatePresence>
                  {isExpanded && (
                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }}>
                      {/* Bulk actions */}
                      <div className="px-4 pb-3 flex items-center gap-2 flex-wrap border-t border-border/20 pt-3">
                        {pending > 0 && (
                          <Button size="sm" onClick={() => handleBulkPublish(cls)} className="gap-1.5 bg-secondary hover:bg-secondary/90 text-secondary-foreground">
                            <Lock className="h-3.5 w-3.5" /> Publish All ({pending})
                          </Button>
                        )}
                        {published > 0 && (
                          <Button variant="outline" size="sm" onClick={() => handleBulkUnpublish(cls)} className="gap-1.5 text-amber-600 border-amber-500/30 hover:bg-amber-500/10">
                            <Unlock className="h-3.5 w-3.5" /> Unpublish All
                          </Button>
                        )}
                      </div>

                      {/* Student-wise grouped results */}
                      <div className="px-4 pb-4 space-y-3">
                        {uniqueStudents.map((studentKey) => {
                          const studentResults = classResults.filter(r => (r.student_admission_no || r.student_name) === studentKey);
                          const studentInfo = students.find(s => s.admission_no === studentKey);
                          const name = studentInfo?.full_name || studentResults[0]?.student_name || "—";
                          const admNo = studentResults[0]?.student_admission_no || "—";
                          const allStudentPublished = studentResults.every(r => r.is_published);

                          return (
                            <div key={String(studentKey)} className="rounded-xl border border-border/30 bg-muted/10 overflow-hidden">
                              {/* Student header */}
                              <div className="flex items-center justify-between p-3 bg-muted/20">
                                <div>
                                  <p className="font-semibold text-sm text-foreground font-body">{name}</p>
                                  <p className="text-xs text-muted-foreground font-body">
                                    {admNo} {studentInfo?.father_name && `· F: ${studentInfo.father_name}`}
                                  </p>
                                </div>
                                <div className="flex items-center gap-2">
                                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                    allStudentPublished ? "bg-secondary/10 text-secondary" : "bg-amber-500/10 text-amber-600"
                                  }`}>
                                    {allStudentPublished ? "Published" : "Draft"}
                                  </span>
                                  {allStudentPublished && (
                                    <Button variant="outline" size="sm" className="h-7 text-xs gap-1" onClick={() => downloadStudentPDF(admNo, cls)}>
                                      <Download className="h-3 w-3" /> PDF
                                    </Button>
                                  )}
                                </div>
                              </div>

                              {/* Subject rows */}
                              <table className="w-full text-xs font-body">
                                <thead>
                                  <tr className="border-b border-border/20 bg-muted/10">
                                    {["Subject", "Marks", "%", "Grade", "Status", ""].map(h => (
                                      <th key={h} className="text-left px-3 py-2 text-muted-foreground font-semibold uppercase tracking-wider">{h}</th>
                                    ))}
                                  </tr>
                                </thead>
                                <tbody>
                                  {studentResults.map(r => {
                                    const isEditing = editingId === r.id;
                                    return (
                                      <tr key={r.id} className="border-b border-border/10 hover:bg-primary/[0.02]">
                                        <td className="px-3 py-2 text-foreground font-medium">{r.subject}</td>
                                        <td className="px-3 py-2">
                                          {isEditing ? (
                                            <div className="flex gap-1 items-center">
                                              <Input type="number" value={editForm.marks_obtained} onChange={e => setEditForm({ ...editForm, marks_obtained: parseFloat(e.target.value) || 0 })} className="h-6 w-14 text-xs" />
                                              <span>/</span>
                                              <Input type="number" value={editForm.total_marks} onChange={e => setEditForm({ ...editForm, total_marks: parseFloat(e.target.value) || 0 })} className="h-6 w-14 text-xs" />
                                            </div>
                                          ) : (
                                            <span className="text-muted-foreground">{r.marks_obtained}/{r.total_marks}</span>
                                          )}
                                        </td>
                                        <td className="px-3 py-2 font-semibold text-foreground">{r.percentage}%</td>
                                        <td className="px-3 py-2">
                                          {isEditing ? (
                                            <Select value={editForm.grade} onValueChange={v => setEditForm({ ...editForm, grade: v })}>
                                              <SelectTrigger className="h-6 w-16 text-xs"><SelectValue /></SelectTrigger>
                                              <SelectContent className="bg-card">{grades.map(g => <SelectItem key={g} value={g}>{g}</SelectItem>)}</SelectContent>
                                            </Select>
                                          ) : (
                                            <span className={`text-xs font-semibold px-1.5 py-0.5 rounded-full ${
                                              r.grade === "A+" ? "bg-secondary/10 text-secondary" :
                                              r.grade === "Fail" ? "bg-destructive/10 text-destructive" :
                                              "bg-accent/10 text-accent"
                                            }`}>{r.grade}</span>
                                          )}
                                        </td>
                                        <td className="px-3 py-2">
                                          <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                                            r.is_published ? "bg-secondary/10 text-secondary" : "bg-amber-500/10 text-amber-600"
                                          }`}>{r.is_published ? "Published" : "Pending"}</span>
                                        </td>
                                        <td className="px-3 py-2 text-right">
                                          <div className="flex items-center justify-end gap-0.5">
                                            {isEditing ? (
                                              <>
                                                <Button variant="ghost" size="icon" className="h-6 w-6 text-secondary hover:bg-secondary/10" onClick={handleSaveEdit}><Check className="h-3 w-3" /></Button>
                                                <Button variant="ghost" size="icon" className="h-6 w-6 hover:bg-muted" onClick={() => setEditingId(null)}><X className="h-3 w-3" /></Button>
                                              </>
                                            ) : (
                                              <>
                                                <Button variant="ghost" size="icon" className="h-6 w-6 hover:bg-primary/10 hover:text-primary" onClick={() => handleEdit(r)}><Edit2 className="h-3 w-3" /></Button>
                                                <Button variant="ghost" size="icon" className="h-6 w-6 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(r.id)}><Trash2 className="h-3 w-3" /></Button>
                                              </>
                                            )}
                                          </div>
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          );
                        })}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default TeacherResultsReview;
