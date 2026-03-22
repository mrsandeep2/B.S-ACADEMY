import { useState, useEffect } from "react";
import { BookOpen, Plus, X, Check, Edit2, Trash2, Loader2, Shield, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

const MENTOR_CREDENTIALS = Array.from({ length: 13 }, (_, i) => `BSA${String(i + 1).padStart(4, "0")}`);
const allClasses = ["Nursery", "LKG", "UKG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];

type TeacherType = "mentor" | "sub";

const emptyForm = {
  admission_no: "",
  full_name: "",
  phone: "",
  assigned_classes: [] as string[],
  subjects: [] as string[],
};

const TeachersManager = () => {
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formType, setFormType] = useState<TeacherType>("mentor");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [subjectInput, setSubjectInput] = useState("");
  const [activeTab, setActiveTab] = useState<TeacherType>("mentor");
  const { toast } = useToast();

  const fetchTeachers = async () => {
    const { data } = await supabase
      .from("teachers")
      .select("*")
      .order("created_at", { ascending: true });
    setTeachers(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchTeachers();
    const channel = supabase
      .channel("teachers-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "teachers" }, () => {
        fetchTeachers();
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, []);

  const mentors = teachers.filter((t) => t.is_mentor);
  const subTeachers = teachers.filter((t) => !t.is_mentor);

  const usedMentorCredentials = mentors.map((t) => t.admission_no).filter(Boolean);
  const availableMentorCredentials = MENTOR_CREDENTIALS.filter(
    (c) => !usedMentorCredentials.includes(c) || (editingId && form.admission_no === c)
  );

  const toggleClass = (cls: string) => {
    setForm((prev) => ({
      ...prev,
      assigned_classes: prev.assigned_classes.includes(cls)
        ? prev.assigned_classes.filter((c) => c !== cls)
        : [...prev.assigned_classes, cls],
    }));
  };

  const removeSubject = (sub: string) => {
    setForm((prev) => ({ ...prev, subjects: prev.subjects.filter((s) => s !== sub) }));
  };

  const addSubject = (sub: string) => {
    const trimmed = sub.trim();
    if (trimmed && !form.subjects.includes(trimmed)) {
      setForm((prev) => ({ ...prev, subjects: [...prev.subjects, trimmed] }));
    }
    setSubjectInput("");
  };

  const existingSubjects = Array.from(
    new Set(teachers.flatMap((t) => [...(t.subjects || []), ...(t.subject ? [t.subject] : [])]).filter(Boolean))
  ).sort();

  const filteredSuggestions = existingSubjects.filter(
    (s) => !form.subjects.includes(s) && s.toLowerCase().includes(subjectInput.toLowerCase())
  );

  const handleSave = async () => {
    if (!form.full_name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    if (form.assigned_classes.length === 0) {
      toast({ title: "Select at least one class", variant: "destructive" });
      return;
    }

    if (formType === "mentor") {
      if (!form.admission_no) {
        toast({ title: "Select a credential for mentor", variant: "destructive" });
        return;
      }
      // Mentor → uses edge function (creates auth user + teacher record)
      setSaving(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { toast({ title: "Not authenticated", variant: "destructive" }); setSaving(false); return; }

        const res = await supabase.functions.invoke("create-teacher-credentials", {
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: {
            admission_no: form.admission_no,
            full_name: form.full_name,
            phone: form.phone,
            assigned_classes: form.assigned_classes,
            subjects: form.subjects,
            is_mentor: true,
          },
        });

        if (res.error) {
          toast({ title: "Error", description: res.error.message, variant: "destructive" });
        } else if (res.data?.error) {
          toast({ title: "Error", description: res.data.error, variant: "destructive" });
        } else {
          toast({ title: editingId ? "Mentor updated" : "Mentor added successfully" });
          resetForm();
        }
      } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      } finally {
        setSaving(false);
      }
    } else {
      // Sub-teacher → uses edge function (no auth user created, just teacher record)
      setSaving(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) { toast({ title: "Not authenticated", variant: "destructive" }); setSaving(false); return; }

        const res = await supabase.functions.invoke("create-teacher-credentials", {
          headers: { Authorization: `Bearer ${session.access_token}` },
          body: {
            full_name: form.full_name,
            phone: form.phone,
            assigned_classes: form.assigned_classes,
            subjects: form.subjects,
            is_mentor: false,
            edit_id: editingId || undefined,
          },
        });

        if (res.error) {
          toast({ title: "Error", description: res.error.message, variant: "destructive" });
        } else if (res.data?.error) {
          toast({ title: "Error", description: res.data.error, variant: "destructive" });
        } else {
          toast({ title: editingId ? "Sub-teacher updated" : "Sub-teacher added" });
          resetForm();
        }
      } catch (err: any) {
        toast({ title: "Error", description: err.message, variant: "destructive" });
      } finally {
        setSaving(false);
      }
    }
  };

  const resetForm = () => {
    setForm(emptyForm);
    setShowForm(false);
    setEditingId(null);
    setSubjectInput("");
  };

  const handleEdit = (t: any, type: TeacherType) => {
    setForm({
      admission_no: t.admission_no || "",
      full_name: t.full_name || "",
      phone: t.phone || "",
      assigned_classes: t.assigned_classes || (t.assigned_class ? [t.assigned_class] : []),
      subjects: t.subjects || (t.subject ? [t.subject] : []),
    });
    setEditingId(t.id);
    setFormType(type);
    setShowForm(true);
  };

  const handleDelete = async (t: any) => {
    const { error } = await supabase.from("teachers").delete().eq("id", t.id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Teacher removed" });
  };

  const openAddForm = (type: TeacherType) => {
    resetForm();
    setFormType(type);
    setShowForm(true);
  };

  const renderTeacherTable = (list: any[], type: TeacherType) => {
    if (list.length === 0) {
      return (
        <div className="admin-empty-state py-8">
          <div className="p-3 rounded-2xl bg-muted/30 w-fit mx-auto mb-3">
            {type === "mentor" ? <Shield className="h-8 w-8 text-muted-foreground/30" /> : <Users className="h-8 w-8 text-muted-foreground/30" />}
          </div>
          <p className="text-sm text-muted-foreground font-body">
            {type === "mentor" ? "No mentors added yet. Each mentor gets a login credential." : "No sub-teachers added yet."}
          </p>
        </div>
      );
    }

    return (
      <div className="overflow-x-auto">
        <table className="w-full text-sm font-body">
          <thead style={{ background: "linear-gradient(180deg, hsl(var(--muted) / 0.4), hsl(var(--card)))" }}>
            <tr className="border-b border-border/40">
              {type === "mentor" && <th className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">Credential</th>}
              {["Name", "Classes", "Subjects", "Phone"].map((h) => (
                <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
              ))}
              <th className="text-right px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody>
            {list.map((t, i) => {
              const classes = t.assigned_classes?.length ? t.assigned_classes : (t.assigned_class ? [t.assigned_class] : []);
              const subs = t.subjects?.length ? t.subjects : (t.subject ? [t.subject] : []);
              return (
                <motion.tr key={t.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                  className="border-b border-border/15 hover:bg-primary/[0.03] transition-colors">
                  {type === "mentor" && (
                    <td className="px-4 py-2.5">
                      <span className="font-semibold text-primary bg-primary/8 px-2 py-0.5 rounded-md text-xs font-mono">{t.admission_no}</span>
                    </td>
                  )}
                  <td className="px-4 py-2.5 font-medium text-foreground">{t.full_name || "—"}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {classes.map((c: string) => (
                        <span key={c} className="text-[10px] px-2 py-0.5 rounded-full bg-primary/10 text-primary font-semibold border border-primary/10">{c}</span>
                      ))}
                      {classes.length === 0 && <span className="text-muted-foreground text-xs">—</span>}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1">
                      {subs.map((s: string) => (
                        <span key={s} className="text-[10px] px-2 py-0.5 rounded-full bg-secondary/10 text-secondary font-semibold border border-secondary/10">{s}</span>
                      ))}
                      {subs.length === 0 && <span className="text-muted-foreground text-xs">—</span>}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-muted-foreground text-xs">{t.phone || "—"}</td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-primary/10 hover:text-primary" onClick={() => handleEdit(t, type)}>
                        <Edit2 className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(t)}>
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </td>
                </motion.tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  };

  return (
    <div>
      <div className="admin-page-header flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Teachers</h1>
          <p className="text-sm text-muted-foreground font-body mt-1">
            <span className="inline-flex items-center gap-1.5 bg-primary/10 text-primary px-2.5 py-0.5 rounded-full text-xs font-semibold mr-2">
              {mentors.length} mentors
            </span>
            <span className="inline-flex items-center gap-1.5 bg-secondary/10 text-secondary px-2.5 py-0.5 rounded-full text-xs font-semibold">
              {subTeachers.length} sub-teachers
            </span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button onClick={() => openAddForm("mentor")} className="gap-2 admin-btn-primary" size="sm">
            <Shield className="h-3.5 w-3.5" /> Add Mentor
          </Button>
          <Button onClick={() => openAddForm("sub")} variant="outline" className="gap-2 border-border/50" size="sm">
            <Plus className="h-3.5 w-3.5" /> Add Sub-Teacher
          </Button>
        </div>
      </div>

      {/* Add/Edit Form */}
      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="admin-form space-y-5 mb-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
              <div className="w-1 h-5 rounded-full bg-gradient-to-b from-primary to-secondary" />
              {editingId ? "Edit" : "Add"} {formType === "mentor" ? "Mentor" : "Sub-Teacher"}
            </h2>
            <Button variant="ghost" size="icon" className="h-7 w-7" onClick={resetForm}>
              <X className="h-4 w-4" />
            </Button>
          </div>

          {formType === "mentor" && (
            <div className="bg-primary/5 border border-primary/15 rounded-lg px-3 py-2 text-xs text-primary font-body">
              <Shield className="h-3.5 w-3.5 inline mr-1.5" />
              Mentors get login credentials (BSA0001–BSA0013) with password <code className="bg-primary/10 px-1 py-0.5 rounded font-mono">201516</code>. Each is unique per class.
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-x-5 gap-y-4">
            {formType === "mentor" && (
              <div>
                <Label className="admin-label">Mentor Credential *</Label>
                <Select
                  value={form.admission_no}
                  onValueChange={(v) => setForm({ ...form, admission_no: v })}
                  disabled={!!editingId}
                >
                  <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue placeholder="Select credential" /></SelectTrigger>
                  <SelectContent className="max-h-60 bg-card border-border/50 shadow-xl">
                    {availableMentorCredentials.map((c) => (
                      <SelectItem key={c} value={c} className="font-body text-sm hover:bg-primary/5">{c}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div>
              <Label className="admin-label">Full Name *</Label>
              <Input placeholder="Teacher name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} className="admin-input mt-1.5" />
            </div>
            <div>
              <Label className="admin-label">Phone</Label>
              <Input placeholder="Phone number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="admin-input mt-1.5" />
            </div>
          </div>

          {/* Multi-select Classes */}
          <div>
            <Label className="admin-label mb-2 block">Assigned Classes * <span className="text-xs text-muted-foreground font-normal ml-1">({form.assigned_classes.length} selected)</span></Label>
            <div className="flex flex-wrap gap-2">
              {allClasses.map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => toggleClass(cls)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    form.assigned_classes.includes(cls)
                      ? "bg-primary/15 text-primary border-primary/30 ring-1 ring-primary/20"
                      : "bg-muted/30 text-muted-foreground border-border/30 hover:bg-muted/50"
                  }`}
                >
                  {cls}
                </button>
              ))}
            </div>
          </div>

          {/* Dynamic Subjects Input */}
          <div>
            <Label className="admin-label mb-2 block">Subjects <span className="text-xs text-muted-foreground font-normal ml-1">({form.subjects.length} added)</span></Label>
            {form.subjects.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {form.subjects.map((sub) => (
                  <span key={sub} className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-secondary/15 text-secondary border border-secondary/30">
                    {sub}
                    <button type="button" onClick={() => removeSubject(sub)} className="hover:text-destructive transition-colors">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="relative">
              <Input
                placeholder="Type subject name & press Enter"
                value={subjectInput}
                onChange={(e) => setSubjectInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") { e.preventDefault(); addSubject(subjectInput); }
                }}
                className="admin-input"
              />
              {subjectInput.trim() && filteredSuggestions.length > 0 && (
                <div className="absolute z-10 top-full left-0 right-0 mt-1 bg-card border border-border/50 rounded-lg shadow-xl max-h-40 overflow-y-auto">
                  {filteredSuggestions.map((s) => (
                    <button key={s} type="button" onClick={() => addSubject(s)}
                      className="w-full text-left px-3 py-2 text-xs font-medium hover:bg-primary/5 transition-colors text-foreground">
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-border/30">
            <Button onClick={handleSave} disabled={saving} className="gap-2 admin-btn-primary">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
              {saving ? "Saving..." : editingId ? "Update" : formType === "mentor" ? "Create Mentor" : "Add Sub-Teacher"}
            </Button>
          </div>
        </motion.div>
      )}

      {/* Tabs */}
      {loading ? (
        <p className="text-muted-foreground text-center py-12 font-body">Loading...</p>
      ) : (
        <div>
          <div className="flex gap-1 mb-4 border-b border-border/30">
            <button
              onClick={() => setActiveTab("mentor")}
              className={`px-4 py-2.5 text-sm font-semibold transition-all border-b-2 -mb-px ${
                activeTab === "mentor"
                  ? "text-primary border-primary"
                  : "text-muted-foreground border-transparent hover:text-foreground"
              }`}
            >
              <Shield className="h-3.5 w-3.5 inline mr-1.5" />
              Mentors ({mentors.length}/13)
            </button>
            <button
              onClick={() => setActiveTab("sub")}
              className={`px-4 py-2.5 text-sm font-semibold transition-all border-b-2 -mb-px ${
                activeTab === "sub"
                  ? "text-primary border-primary"
                  : "text-muted-foreground border-transparent hover:text-foreground"
              }`}
            >
              <Users className="h-3.5 w-3.5 inline mr-1.5" />
              Sub-Teachers ({subTeachers.length})
            </button>
          </div>

          <div className="admin-table-wrapper">
            {activeTab === "mentor" ? renderTeacherTable(mentors, "mentor") : renderTeacherTable(subTeachers, "sub")}
          </div>
        </div>
      )}
    </div>
  );
};

export default TeachersManager;
