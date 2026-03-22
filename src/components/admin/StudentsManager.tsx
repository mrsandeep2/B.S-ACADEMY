import { useState, useEffect } from "react";
import { Users, UserPlus, Search, X, Check, Edit2, ShieldBan, ShieldCheck, UserMinus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Textarea as TextareaDialog } from "@/components/ui/textarea";

const classes = ["Nursery", "LKG", "UKG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];
const sections = ["A", "B", "C", "D"];
const genders = ["Male", "Female", "Other"];
const academicYears = Array.from({ length: 10 }, (_, i) => `${2024 + i}-${String(25 + i).padStart(2, "0")}`);
const allCredentials = Array.from({ length: 500 }, (_, i) => `BSA${String(i + 1).padStart(3, "0")}`);

const emptyForm = {
  admission_no: "", login_credential: "", full_name: "", father_name: "",
  mother_name: "", dob: "", gender: "", phone: "", class: "", section: "",
  academic_year: "2026-27", address: "",
};

const StudentsManager = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [usedCredentials, setUsedCredentials] = useState<string[]>([]);
  const [classFilter, setClassFilter] = useState("all");
  const [markingLeft, setMarkingLeft] = useState<any | null>(null);
  const [leftReason, setLeftReason] = useState("");
  const { toast } = useToast();

  const fetchStudents = async () => {
    const { data } = await supabase
      .from("students")
      .select("*")
      .order("admission_no", { ascending: true });
    const allStudents = data || [];
    setStudents(allStudents);
    // "Used" = credentials where admin has already filled in real student data (full_name differs from admission_no)
    setUsedCredentials(
      allStudents
        .filter((s: any) => s.full_name && s.full_name !== s.admission_no)
        .map((s: any) => s.admission_no)
        .filter(Boolean)
    );
    setLoading(false);
  };

  useEffect(() => { fetchStudents(); }, []);

  // Available = credentials that exist in DB but haven't been registered with real student data yet
  // When editing, also include the current student's credential
  const availableCredentials = allCredentials.filter(
    (c) => !usedCredentials.includes(c) || (editingId && form.login_credential === c)
  );

  const handleSave = async () => {
    if (!form.login_credential || !form.full_name.trim() || !form.class) {
      toast({ title: "Please fill required fields (Login Credential, Full Name, Class)", variant: "destructive" });
      return;
    }
    const updateData: any = {
      admission_no: form.admission_no || form.login_credential,
      full_name: form.full_name, father_name: form.father_name, mother_name: form.mother_name,
      dob: form.dob || null, gender: form.gender, phone: form.phone, class: form.class,
      section: form.section, academic_year: form.academic_year, address: form.address,
    };
    const { data: student } = await supabase.from("students").select("id").eq("admission_no", form.login_credential).maybeSingle();
    if (!student) {
      toast({ title: "No account found for this credential", description: `${form.login_credential} doesn't exist.`, variant: "destructive" });
      return;
    }
    const { error } = await supabase.from("students").update(updateData).eq("id", student.id);
    if (error) { toast({ title: "Error saving student", description: error.message, variant: "destructive" }); return; }
    toast({ title: editingId ? "Student updated" : "Student created successfully" });
    setForm(emptyForm); setShowForm(false); setEditingId(null); fetchStudents();
  };

  const handleEdit = (s: any) => {
    setForm({
      admission_no: s.admission_no || "", login_credential: s.admission_no || "",
      full_name: s.full_name || "", father_name: s.father_name || "", mother_name: s.mother_name || "",
      dob: s.dob || "", gender: s.gender || "", phone: s.phone || "", class: s.class || "",
      section: s.section || "", academic_year: s.academic_year || "2026-27", address: s.address || "",
    });
    setEditingId(s.id); setShowForm(true);
  };

  const handleCancel = () => { setForm(emptyForm); setShowForm(false); setEditingId(null); };

  const createdStudents = students.filter((s) => s.full_name && s.full_name !== s.admission_no);
  const filtered = createdStudents.filter((s) => {
    const matchesSearch = s.admission_no?.toLowerCase().includes(search.toLowerCase()) ||
      s.full_name?.toLowerCase().includes(search.toLowerCase()) ||
      s.father_name?.toLowerCase().includes(search.toLowerCase());
    return matchesSearch && (classFilter === "all" || s.class === classFilter);
  });
  const classCounts = classes.map((c) => ({ name: c, count: createdStudents.filter((s) => s.class === c).length }));

  return (
    <div>
      {/* Header */}
      <div className="admin-page-header flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Students</h1>
          <p className="text-sm text-muted-foreground font-body mt-1">
            <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-xs font-semibold mr-2">{createdStudents.length} registered</span>
            <span className="inline-flex items-center gap-1.5 bg-secondary/10 text-secondary px-2.5 py-0.5 rounded-full text-xs font-semibold">{availableCredentials.length} available</span>
          </p>
        </div>
        <Button onClick={() => { showForm ? handleCancel() : setShowForm(true); }} className={`gap-2 ${showForm ? "bg-muted text-muted-foreground hover:bg-muted/80" : "admin-btn-primary"}`}>
          {showForm ? <X className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
          {showForm ? "Cancel" : "Add Student"}
        </Button>
      </div>

      {/* Class chips */}
      <div className="flex flex-wrap gap-2 mb-5">
        <button onClick={() => setClassFilter("all")} className={`admin-chip ${classFilter === "all" ? "admin-chip-active" : "admin-chip-inactive"}`}>
          All: {createdStudents.length}
        </button>
        {classCounts.map((c) => (
          <button key={c.name} onClick={() => setClassFilter(c.name)} className={`admin-chip ${classFilter === c.name ? "admin-chip-active" : "admin-chip-inactive"}`}>
            {c.name}: {c.count}
          </button>
        ))}
      </div>

      {/* Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="admin-form">
          <h2 className="font-display text-lg font-semibold text-foreground mb-5 flex items-center gap-2">
            <div className="w-1 h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
            {editingId ? "Edit Student" : "Add New Student"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
            <div>
              <Label className="admin-label">Admission No *</Label>
              <Input placeholder="e.g. 2026001" value={form.admission_no} onChange={(e) => setForm({ ...form, admission_no: e.target.value })} className="admin-input mt-1.5" />
            </div>
            <div>
              <Label className="admin-label">Login Credential *</Label>
              <Select value={form.login_credential} onValueChange={(v) => setForm({ ...form, login_credential: v })}>
                <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue placeholder="Select credential" /></SelectTrigger>
                <SelectContent className="max-h-60 bg-card border-border/50 shadow-xl">
                  {availableCredentials.map((c) => (
                    <SelectItem key={c} value={c} className="font-body text-sm hover:bg-primary/5">{c}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="text-[10px] text-secondary font-body mt-1 font-medium">{availableCredentials.length} credentials available</p>
            </div>
            <div>
              <Label className="admin-label">Full Name *</Label>
              <Input placeholder="Student full name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="admin-input mt-1.5" />
            </div>
            <div>
              <Label className="admin-label">Father's Name</Label>
              <Input placeholder="Father's name" value={form.father_name} onChange={(e) => setForm({ ...form, father_name: e.target.value })} className="admin-input mt-1.5" />
            </div>
            <div>
              <Label className="admin-label">Mother's Name</Label>
              <Input placeholder="Mother's name" value={form.mother_name} onChange={(e) => setForm({ ...form, mother_name: e.target.value })} className="admin-input mt-1.5" />
            </div>
            <div>
              <Label className="admin-label">Date of Birth</Label>
              <Input type="date" value={form.dob} onChange={(e) => setForm({ ...form, dob: e.target.value })} className="admin-input mt-1.5" />
            </div>
            <div>
              <Label className="admin-label">Gender</Label>
              <Select value={form.gender} onValueChange={(v) => setForm({ ...form, gender: v })}>
                <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue placeholder="Select gender" /></SelectTrigger>
                <SelectContent className="bg-card border-border/50 shadow-xl">
                  {genders.map((g) => <SelectItem key={g} value={g} className="font-body text-sm hover:bg-primary/5">{g}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="admin-label">Phone</Label>
              <Input placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="admin-input mt-1.5" />
            </div>
            <div>
              <Label className="admin-label">Class *</Label>
              <Select value={form.class} onValueChange={(v) => setForm({ ...form, class: v })}>
                <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue placeholder="Select class" /></SelectTrigger>
                <SelectContent className="bg-card border-border/50 shadow-xl">
                  {classes.map((c) => <SelectItem key={c} value={c} className="font-body text-sm hover:bg-primary/5">{c}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="admin-label">Section</Label>
              <Select value={form.section} onValueChange={(v) => setForm({ ...form, section: v })}>
                <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue placeholder="Select section" /></SelectTrigger>
                <SelectContent className="bg-card border-border/50 shadow-xl">
                  {sections.map((s) => <SelectItem key={s} value={s} className="font-body text-sm hover:bg-primary/5">{s}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="admin-label">Academic Year</Label>
              <Select value={form.academic_year} onValueChange={(v) => setForm({ ...form, academic_year: v })}>
                <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border/50 shadow-xl">
                  {academicYears.map((y) => <SelectItem key={y} value={y} className="font-body text-sm hover:bg-primary/5">{y}</SelectItem>)}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2">
              <Label className="admin-label">Address</Label>
              <Textarea placeholder="Student address" value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} className="admin-input mt-1.5 min-h-[60px]" rows={2} />
            </div>
          </div>
          <div className="flex justify-end mt-5 pt-4 border-t border-border/30">
            <Button onClick={handleSave} className="gap-2 admin-btn-primary">
              <Check className="h-4 w-4" /> {editingId ? "Update Student" : "Create Student"}
            </Button>
          </div>
        </motion.div>
      )}

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search by name, admission no, or father's name..." value={search} onChange={(e) => setSearch(e.target.value)} className="admin-input pl-10 h-11" />
      </div>

      {/* Table */}
      {loading ? (
        <p className="text-muted-foreground text-center py-12 font-body">Loading...</p>
      ) : createdStudents.length === 0 ? (
        <div className="admin-empty-state">
          <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4"><Users className="h-12 w-12 text-muted-foreground/30" /></div>
          <h2 className="font-display text-lg font-semibold text-foreground mb-1">No Students Added Yet</h2>
          <p className="text-sm text-muted-foreground font-body">Click "Add Student" to register students with their login credentials.</p>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <div className="admin-table-header">
            <p className="text-xs text-muted-foreground font-body font-medium">{filtered.length} students found</p>
          </div>
          <div className="overflow-x-auto max-h-[55vh] overflow-y-auto">
            <table className="w-full text-sm font-body">
              <thead className="sticky top-0 z-10" style={{ background: "linear-gradient(180deg, hsl(var(--muted) / 0.6), hsl(var(--card)))" }}>
                <tr className="border-b border-border/40">
                  {["Adm No", "Login", "Name", "Father", "Class", "Section", "Phone", "Status"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
                  ))}
                  <th className="text-right px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s, i) => (
                  <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i * 0.02, 0.5) }}
                    className="border-b border-border/15 hover:bg-primary/[0.03] transition-colors">
                    <td className="px-4 py-2.5 text-muted-foreground font-mono-display text-xs">{s.admission_no || "—"}</td>
                    <td className="px-4 py-2.5"><span className="font-semibold text-primary bg-primary/8 px-2 py-0.5 rounded-md text-xs">{s.admission_no || "—"}</span></td>
                    <td className="px-4 py-2.5 text-foreground font-medium">{s.full_name}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{s.father_name || "—"}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-xs px-2.5 py-1 rounded-full bg-gradient-to-r from-primary/10 to-primary/5 text-primary font-semibold border border-primary/10">{s.class || "—"}</span>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">{s.section || "—"}</td>
                    <td className="px-4 py-2.5 text-muted-foreground font-mono-display text-xs">{s.phone || "—"}</td>
                    <td className="px-4 py-2.5">
                      <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${s.is_blocked ? "bg-destructive/10 text-destructive" : "bg-secondary/10 text-secondary"}`}>
                        {s.is_blocked ? "Blocked" : "Active"}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-right flex gap-1 justify-end">
                      <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-primary/10 hover:text-primary" onClick={() => handleEdit(s)}>
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon"
                        className={`h-7 w-7 ${s.is_blocked ? "hover:bg-secondary/10 hover:text-secondary" : "hover:bg-destructive/10 hover:text-destructive"}`}
                        onClick={async () => {
                          await supabase.from("students").update({ is_blocked: !s.is_blocked }).eq("id", s.id);
                          toast({ title: s.is_blocked ? "Student unblocked" : "Student blocked" });
                          fetchStudents();
                        }}>
                        {s.is_blocked ? <ShieldCheck className="h-3.5 w-3.5" /> : <ShieldBan className="h-3.5 w-3.5" />}
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-destructive/10 hover:text-destructive"
                        title="Mark as Left"
                        onClick={() => { setMarkingLeft(s); setLeftReason(""); }}>
                        <UserMinus className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Mark as Left Dialog */}
      <AlertDialog open={!!markingLeft} onOpenChange={() => setMarkingLeft(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Mark Student as Left?</AlertDialogTitle>
            <AlertDialogDescription className="font-body">
              {markingLeft?.full_name} will be moved to Left Students. This can be undone later.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="px-1">
            <TextareaDialog placeholder="Reason for leaving (optional)" value={leftReason} onChange={(e) => setLeftReason(e.target.value)} className="admin-input min-h-[60px]" />
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction className="bg-destructive hover:bg-destructive/90" onClick={async () => {
              if (!markingLeft) return;
              const s = markingLeft;
              await supabase.from("left_students" as any).insert({
                admission_no: s.admission_no || "",
                full_name: s.full_name,
                father_name: s.father_name || "",
                mother_name: s.mother_name || "",
                last_class: s.class || "",
                section: s.section || "",
                academic_year: s.academic_year || "",
                phone: s.phone || "",
                address: s.address || "",
                gender: s.gender || "",
                dob: s.dob || null,
                reason: leftReason,
                original_student_id: s.id,
                user_id: s.user_id,
              });
              await supabase.from("students").delete().eq("id", s.id);
              toast({ title: "Student marked as left" });
              setMarkingLeft(null);
              fetchStudents();
            }}>Mark as Left</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default StudentsManager;
