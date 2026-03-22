import { useState, useEffect } from "react";
import { GraduationCap, Search, Eye, X, StickyNote, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

const CompletedStudentsManager = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<any | null>(null);
  const [editingNotes, setEditingNotes] = useState(false);
  const [notes, setNotes] = useState("");
  const { toast } = useToast();

  const fetchStudents = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("completed_students" as any)
      .select("*")
      .order("created_at", { ascending: false });
    setStudents(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchStudents(); }, []);

  const filtered = students.filter((s: any) =>
    s.admission_no?.toLowerCase().includes(search.toLowerCase()) ||
    s.full_name?.toLowerCase().includes(search.toLowerCase()) ||
    s.father_name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleSaveNotes = async () => {
    if (!viewing) return;
    const { error } = await supabase
      .from("completed_students" as any)
      .update({ notes } as any)
      .eq("id", viewing.id);
    if (error) {
      toast({ title: "Error saving notes", variant: "destructive" });
    } else {
      toast({ title: "Notes saved" });
      setViewing({ ...viewing, notes });
      setEditingNotes(false);
      fetchStudents();
    }
  };

  return (
    <div>
      <div className="admin-page-header flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Completed Students</h1>
          <p className="text-sm text-muted-foreground font-body mt-1">
            <span className="inline-flex items-center gap-1.5 bg-amber-500/10 text-amber-600 px-2.5 py-0.5 rounded-full text-xs font-semibold">
              {students.length} completed
            </span>
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-5">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Search by admission number, name, or father's name..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="admin-input pl-10 h-11"
        />
      </div>

      {loading ? (
        <p className="text-muted-foreground text-center py-12 font-body">Loading...</p>
      ) : students.length === 0 ? (
        <div className="admin-empty-state">
          <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4">
            <GraduationCap className="h-12 w-12 text-muted-foreground/30" />
          </div>
          <h2 className="font-display text-lg font-semibold text-foreground mb-1">No Completed Students</h2>
          <p className="text-sm text-muted-foreground font-body">Students who complete the final class will appear here.</p>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <div className="admin-table-header">
            <p className="text-xs text-muted-foreground font-body font-medium">{filtered.length} students found</p>
          </div>
          <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
            <table className="w-full text-sm font-body">
              <thead className="sticky top-0 z-10" style={{ background: "linear-gradient(180deg, hsl(var(--muted) / 0.6), hsl(var(--card)))" }}>
                <tr className="border-b border-border/40">
                  {["Adm No", "Name", "Father", "Final Class", "Year", "Phone"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
                  ))}
                  <th className="text-right px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((s: any, i: number) => (
                  <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i * 0.02, 0.5) }}
                    className="border-b border-border/15 hover:bg-primary/[0.03] transition-colors">
                    <td className="px-4 py-2.5"><span className="font-semibold text-primary bg-primary/8 px-2 py-0.5 rounded-md text-xs">{s.admission_no}</span></td>
                    <td className="px-4 py-2.5 text-foreground font-medium">{s.full_name}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{s.father_name || "—"}</td>
                    <td className="px-4 py-2.5">
                      <span className="text-xs px-2.5 py-1 rounded-full bg-amber-500/10 text-amber-600 font-semibold border border-amber-500/10">{s.final_class}</span>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground">{s.completion_year}</td>
                    <td className="px-4 py-2.5 text-muted-foreground font-mono text-xs">{s.phone || "—"}</td>
                    <td className="px-4 py-2.5 text-right">
                      <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-primary/10 hover:text-primary"
                        onClick={() => { setViewing(s); setNotes(s.notes || ""); setEditingNotes(false); }}>
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Profile Dialog */}
      <Dialog open={!!viewing} onOpenChange={() => setViewing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-display flex items-center gap-2">
              <GraduationCap className="h-5 w-5 text-amber-600" />
              Student Profile
            </DialogTitle>
          </DialogHeader>
          {viewing && (
            <div className="space-y-4 font-body text-sm">
              <div className="grid grid-cols-2 gap-3">
                {[
                  ["Admission No", viewing.admission_no],
                  ["Full Name", viewing.full_name],
                  ["Father's Name", viewing.father_name],
                  ["Mother's Name", viewing.mother_name],
                  ["Final Class", viewing.final_class],
                  ["Section", viewing.section],
                  ["Completion Year", viewing.completion_year],
                  ["Academic Year", viewing.academic_year],
                  ["Gender", viewing.gender],
                  ["Date of Birth", viewing.dob],
                  ["Phone", viewing.phone],
                  ["Address", viewing.address],
                ].map(([label, value]) => (
                  <div key={label}>
                    <p className="text-muted-foreground text-xs mb-0.5">{label}</p>
                    <p className="text-foreground font-medium">{value || "—"}</p>
                  </div>
                ))}
              </div>

              {/* Notes */}
              <div className="border-t border-border/30 pt-3">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-muted-foreground text-xs flex items-center gap-1"><StickyNote className="h-3 w-3" /> Notes</p>
                  <Button variant="ghost" size="sm" className="h-6 text-xs" onClick={() => setEditingNotes(!editingNotes)}>
                    {editingNotes ? <X className="h-3 w-3 mr-1" /> : <StickyNote className="h-3 w-3 mr-1" />}
                    {editingNotes ? "Cancel" : "Edit Notes"}
                  </Button>
                </div>
                {editingNotes ? (
                  <div className="space-y-2">
                    <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} className="admin-input min-h-[80px]" placeholder="Add notes about this student..." />
                    <Button size="sm" onClick={handleSaveNotes} className="gap-1.5 admin-btn-primary">
                      <Save className="h-3.5 w-3.5" /> Save Notes
                    </Button>
                  </div>
                ) : (
                  <p className="text-foreground text-sm">{viewing.notes || "No notes added."}</p>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CompletedStudentsManager;
