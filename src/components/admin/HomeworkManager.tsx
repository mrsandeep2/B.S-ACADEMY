import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BookOpen, Trash2, Edit2, X, Eye, EyeOff, CheckCircle2 } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

const classes = ["Nursery", "LKG", "UKG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];
const subjects = ["Math", "Science", "English", "Hindi", "Computer", "Social Science", "Sanskrit", "Drawing"];

const HomeworkManager = () => {
  const { toast } = useToast();
  const [homework, setHomework] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState<string | null>(null);
  const [filterClass, setFilterClass] = useState("All");
  const [editForm, setEditForm] = useState({ class: "", section: "", subject: "", title: "", description: "", due_date: "" });

  const fetchHomework = async () => {
    let q = supabase.from("homework").select("*").order("created_at", { ascending: false });
    if (filterClass !== "All") q = q.eq("class", filterClass);
    const { data } = await q;
    setHomework(data || []);
    setLoading(false);
  };

  useEffect(() => {
    fetchHomework();
    const channel = supabase
      .channel("admin-homework-rt")
      .on("postgres_changes", { event: "*", schema: "public", table: "homework" }, () => fetchHomework())
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [filterClass]);

  const handleEdit = (hw: any) => {
    setEditForm({ class: hw.class, section: hw.section || "", subject: hw.subject, title: hw.title, description: hw.description || "", due_date: hw.due_date });
    setEditId(hw.id);
  };

  const handleSaveEdit = async () => {
    if (!editId) return;
    const { error } = await supabase.from("homework").update({ ...editForm, updated_at: new Date().toISOString() }).eq("id", editId);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Homework updated" });
    setEditId(null);
    fetchHomework();
  };

  const handleDelete = async (id: string) => {
    await supabase.from("homework").delete().eq("id", id);
    toast({ title: "Homework deleted" });
    fetchHomework();
  };

  const handleTogglePublish = async (hw: any) => {
    const newStatus = !hw.is_published;
    const { error } = await supabase.from("homework").update({ is_published: newStatus, updated_at: new Date().toISOString() }).eq("id", hw.id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: newStatus ? "Homework published — visible to students" : "Homework unpublished" });
    fetchHomework();
  };

  // Group homework by class
  const groupedByClass = homework.reduce((acc: Record<string, any[]>, hw) => {
    const cls = hw.class || "Unassigned";
    if (!acc[cls]) acc[cls] = [];
    acc[cls].push(hw);
    return acc;
  }, {});

  return (
    <div>
      <div className="admin-page-header">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Homework Management</h1>
          <p className="text-sm text-muted-foreground font-body">View and manage homework assigned by class mentors</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 flex-wrap mb-6">
        {["All", ...classes].map((c) => (
          <button key={c} onClick={() => setFilterClass(c)}
            className={`admin-chip ${filterClass === c ? "admin-chip-active" : "admin-chip-inactive"}`}>
            {c}
          </button>
        ))}
      </div>

      {/* Edit Form */}
      <AnimatePresence>
        {editId && (
          <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="admin-form space-y-4 mb-6">
            <div className="flex items-center justify-between">
              <h3 className="font-display font-semibold text-foreground">Edit Homework</h3>
              <Button variant="ghost" size="icon" onClick={() => setEditId(null)}><X className="h-4 w-4" /></Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <Label className="admin-label">Class</Label>
                <Select value={editForm.class} onValueChange={(v) => setEditForm({ ...editForm, class: v })}>
                  <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-card">{classes.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="admin-label">Subject</Label>
                <Select value={editForm.subject} onValueChange={(v) => setEditForm({ ...editForm, subject: v })}>
                  <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue /></SelectTrigger>
                  <SelectContent className="bg-card">{subjects.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div>
                <Label className="admin-label">Due Date</Label>
                <Input type="date" value={editForm.due_date} onChange={(e) => setEditForm({ ...editForm, due_date: e.target.value })} className="admin-input mt-1.5" />
              </div>
            </div>
            <div>
              <Label className="admin-label">Title</Label>
              <Input value={editForm.title} onChange={(e) => setEditForm({ ...editForm, title: e.target.value })} className="admin-input mt-1.5" />
            </div>
            <div>
              <Label className="admin-label">Description</Label>
              <Textarea value={editForm.description} onChange={(e) => setEditForm({ ...editForm, description: e.target.value })} className="admin-input mt-1.5 min-h-[80px]" />
            </div>
            <Button onClick={handleSaveEdit} className="admin-btn-primary">Save Changes</Button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* List grouped by class */}
      {loading ? (
        <p className="text-muted-foreground font-body text-center py-12">Loading...</p>
      ) : homework.length === 0 ? (
        <div className="admin-empty-state">
          <BookOpen className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
          <h2 className="font-display text-lg font-semibold text-foreground mb-1">No Homework</h2>
          <p className="text-sm text-muted-foreground font-body">No homework has been assigned by class mentors yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.entries(groupedByClass).map(([cls, items]: [string, any[]]) => (
            <div key={cls}>
              <div className="flex items-center gap-2 mb-3">
                <span className="text-sm font-bold px-3 py-1 rounded-full bg-primary/10 text-primary">{cls} Class</span>
                <span className="text-xs text-muted-foreground font-body">{items.length} homework</span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {items.map((hw: any) => (
                  <motion.div key={hw.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                    className="admin-card p-4 relative">
                    {/* Status badge */}
                    <div className="absolute top-3 right-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        hw.is_published
                          ? "bg-secondary/10 text-secondary border border-secondary/20"
                          : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                      }`}>
                        {hw.is_published ? "Published" : "Draft"}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap mb-2 pr-16">
                      <span className="text-xs px-2 py-0.5 rounded-full bg-secondary/10 text-secondary font-semibold">{hw.subject}</span>
                      {hw.section && <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent font-semibold">Sec {hw.section}</span>}
                    </div>
                    <p className="font-medium text-foreground font-body">{hw.title}</p>
                    {hw.description && <p className="text-sm text-muted-foreground font-body mt-1 line-clamp-2">{hw.description}</p>}
                    <div className="flex items-center justify-between mt-3">
                      <div>
                        <p className="text-xs text-muted-foreground font-body">
                          Due: {new Date(hw.due_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                        </p>
                        {hw.teacher_name && (
                          <p className="text-[10px] text-muted-foreground/70 font-body mt-0.5">
                            By: {hw.teacher_name}
                          </p>
                        )}
                      </div>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="icon" onClick={() => handleTogglePublish(hw)} className="h-8 w-8"
                          title={hw.is_published ? "Unpublish" : "Publish"}>
                          {hw.is_published ? <EyeOff className="h-3.5 w-3.5 text-secondary" /> : <Eye className="h-3.5 w-3.5 text-amber-600" />}
                        </Button>
                        <Button variant="ghost" size="icon" onClick={() => handleEdit(hw)} className="h-8 w-8"><Edit2 className="h-3.5 w-3.5" /></Button>
                        <Button variant="ghost" size="icon" onClick={() => handleDelete(hw.id)} className="h-8 w-8 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default HomeworkManager;
