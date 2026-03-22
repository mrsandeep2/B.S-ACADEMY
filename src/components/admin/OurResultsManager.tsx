import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Trophy, Plus, Trash2, Edit2, Check, X, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import ImageCropperModal from "./ImageCropperModal";

const sessions = Array.from({ length: 16 }, (_, i) => `${2020 + i}-${String(21 + i).padStart(2, "0")}`);
const grades = ["A+", "A", "B+", "B", "C", "D", "Fail"]; // For display only — grade is auto-generated in DB

const OurResultsManager = () => {
  const [results, setResults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [cropData, setCropData] = useState<string | null>(null);
  const [form, setForm] = useState({
    student_name: "", class: "", session: "2024-25", total_obtained_marks: 0,
    total_weightage: 0, photo_url: "",
  });
  const { toast } = useToast();

  const fetchResults = async () => { const { data } = await supabase.from("student_results").select("*").order("created_at", { ascending: false }); setResults(data || []); setLoading(false); };
  useEffect(() => { fetchResults(); }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setCropData(reader.result as string);
    reader.readAsDataURL(file);
  };

  const handleCropComplete = async (blob: Blob) => {
    setCropData(null);
    setUploading(true);
    const file = new File([blob], `result-${Date.now()}.jpg`, { type: "image/jpeg" });
    const path = `results/${Date.now()}.jpg`;
    const { error } = await supabase.storage.from("student-photos").upload(path, file);
    if (error) { toast({ title: "Upload failed", variant: "destructive" }); setUploading(false); return; }
    const { data: { publicUrl } } = supabase.storage.from("student-photos").getPublicUrl(path);
    setForm({ ...form, photo_url: publicUrl });
    setUploading(false);
    toast({ title: "Photo cropped & uploaded" });
  };

  

  const handleSave = async () => {
    if (!form.student_name.trim() || !form.class.trim()) { toast({ title: "Please fill required fields", variant: "destructive" }); return; }
    const { photo_url, ...rest } = form;
    const payload = { ...rest, photo_url: photo_url || null };
    if (editingId) {
      const { error } = await supabase.from("student_results").update(payload).eq("id", editingId);
      if (error) { toast({ title: "Error updating result", variant: "destructive" }); return; }
      toast({ title: "Result updated" });
    } else {
      const { error } = await supabase.from("student_results").insert(payload);
      if (error) { toast({ title: "Error adding result", variant: "destructive" }); return; }
      toast({ title: "Result added" });
    }
    resetForm(); fetchResults();
  };

  const resetForm = () => { setForm({ student_name: "", class: "", session: "2024-25", total_obtained_marks: 0, total_weightage: 0, photo_url: "" }); setShowForm(false); setEditingId(null); };
  const handleEdit = (r: any) => { setForm({ student_name: r.student_name, class: r.class, session: r.session, total_obtained_marks: r.total_obtained_marks, total_weightage: r.total_weightage, photo_url: r.photo_url || "" }); setEditingId(r.id); setShowForm(true); };
  const handleDelete = async (id: string) => { await supabase.from("student_results").delete().eq("id", id); toast({ title: "Result deleted" }); fetchResults(); };

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <p className="text-xs text-muted-foreground font-body">
          <span className="inline-flex items-center gap-1.5 bg-accent/10 text-accent px-2.5 py-0.5 rounded-full text-xs font-semibold">
            {results.length} results
          </span>
          <span className="ml-2">Manage previous year results displayed publicly</span>
        </p>
        <Button onClick={() => { setShowForm(!showForm); if (showForm) resetForm(); }} className={`gap-2 ${showForm ? "bg-muted text-muted-foreground hover:bg-muted/80" : "admin-btn-primary"}`} size="sm">
          {showForm ? <X className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5" />}
          {showForm ? "Cancel" : "Add Result"}
        </Button>
      </div>

      {showForm && (
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="admin-form space-y-4 mb-6">
          <h2 className="font-display text-lg font-semibold text-foreground flex items-center gap-2">
            <div className="w-1 h-5 rounded-full bg-gradient-to-b from-accent to-accent/50" />
            {editingId ? "Edit Result" : "Add Result"}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-5 gap-y-4">
            <div><Label className="admin-label">Student Name *</Label><Input placeholder="Student name" value={form.student_name} onChange={(e) => setForm({ ...form, student_name: e.target.value })} className="admin-input mt-1.5" /></div>
            <div><Label className="admin-label">Class *</Label><Input placeholder="e.g. 10th" value={form.class} onChange={(e) => setForm({ ...form, class: e.target.value })} className="admin-input mt-1.5" /></div>
            <div>
              <Label className="admin-label">Session</Label>
              <Select value={form.session} onValueChange={(v) => setForm({ ...form, session: v })}>
                <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue /></SelectTrigger>
                <SelectContent className="bg-card border-border/50 shadow-xl">{sessions.map((s) => <SelectItem key={s} value={s} className="font-body text-sm hover:bg-primary/5">{s}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-2 mt-1.5">
              <span className="text-xs text-muted-foreground font-body">Grade is auto-calculated from percentage</span>
            </div>
            <div><Label className="admin-label">Obtained Marks</Label><Input type="number" placeholder="Obtained marks" value={form.total_obtained_marks || ""} onChange={(e) => setForm({ ...form, total_obtained_marks: parseFloat(e.target.value) || 0 })} className="admin-input mt-1.5" /></div>
            <div><Label className="admin-label">Total Marks</Label><Input type="number" placeholder="Total marks" value={form.total_weightage || ""} onChange={(e) => setForm({ ...form, total_weightage: parseFloat(e.target.value) || 0 })} className="admin-input mt-1.5" /></div>
          </div>
          <div className="flex items-center gap-4 pt-2">
            <label className="flex items-center gap-2 cursor-pointer text-sm font-body text-muted-foreground border border-dashed border-border/50 rounded-xl px-4 py-2.5 hover:bg-primary/5 hover:border-primary/30 transition-all">
              <Upload className="h-4 w-4" />
              {uploading ? "Uploading..." : form.photo_url ? "Photo uploaded ✓" : "Upload & crop photo"}
              <input type="file" accept="image/*" className="hidden" onChange={handleFileSelect} disabled={uploading} />
            </label>
            {form.photo_url && (
              <img src={form.photo_url} alt="Preview" className="w-10 h-10 rounded-lg object-cover border border-border/30" />
            )}
            <Button onClick={handleSave} className="gap-2 ml-auto admin-btn-primary">
              <Check className="h-4 w-4" /> {editingId ? "Update" : "Save"}
            </Button>
          </div>
        </motion.div>
      )}

      {loading ? (
        <p className="text-muted-foreground text-center py-12 font-body">Loading...</p>
      ) : results.length === 0 ? (
        <div className="admin-empty-state">
          <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4"><Trophy className="h-12 w-12 text-muted-foreground/30" /></div>
          <h2 className="font-display text-lg font-semibold text-foreground mb-1">No Results</h2>
          <p className="text-sm text-muted-foreground font-body">Add student results to display on the public results page.</p>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <div className="admin-table-header">
            <p className="text-xs text-muted-foreground font-body font-medium">{results.length} results</p>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm font-body">
              <thead style={{ background: "linear-gradient(180deg, hsl(var(--muted) / 0.4), hsl(var(--card)))" }}>
                <tr className="border-b border-border/40">
                  {["Student", "Class", "Session", "%", "Grade"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
                  ))}
                  <th className="text-right px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {results.map((r, i) => (
                  <motion.tr key={r.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}
                    className="border-b border-border/15 hover:bg-primary/[0.03] transition-colors">
                    <td className="px-4 py-3 font-medium text-foreground flex items-center gap-2">
                      {r.photo_url && <img src={r.photo_url} alt="" className="w-7 h-7 rounded-full object-cover ring-2 ring-border/30" />}
                      {r.student_name}
                    </td>
                    <td className="px-4 py-3 text-muted-foreground">{r.class}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.session}</td>
                    <td className="px-4 py-3 font-semibold text-foreground">{r.percentage}%</td>
                    <td className="px-4 py-3">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                        r.grade === "A+" ? "bg-secondary/10 text-secondary border-secondary/15" :
                        r.grade === "Fail" ? "bg-destructive/10 text-destructive border-destructive/15" :
                        "bg-accent/10 text-accent border-accent/15"
                      }`}>{r.grade}</span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-primary/10 hover:text-primary" onClick={() => handleEdit(r)}><Edit2 className="h-3.5 w-3.5" /></Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10" onClick={() => handleDelete(r.id)}><Trash2 className="h-3.5 w-3.5" /></Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Crop Modal - 4:3 for result photos */}
      {cropData && (
        <ImageCropperModal
          imageSrc={cropData}
          aspect={4 / 3}
          onCropComplete={handleCropComplete}
          onCancel={() => setCropData(null)}
        />
      )}
    </div>
  );
};

export default OurResultsManager;
