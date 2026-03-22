import { useState, useEffect } from "react";
import { UserMinus, Search, Eye, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const LeftStudentsManager = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [viewing, setViewing] = useState<any | null>(null);
  const [restoring, setRestoring] = useState<any | null>(null);
  const { toast } = useToast();

  const fetchStudents = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("left_students" as any)
      .select("*")
      .order("left_date", { ascending: false });
    setStudents(data || []);
    setLoading(false);
  };

  useEffect(() => { fetchStudents(); }, []);

  const filtered = students.filter((s: any) =>
    s.admission_no?.toLowerCase().includes(search.toLowerCase()) ||
    s.full_name?.toLowerCase().includes(search.toLowerCase())
  );

  const handleRestore = async () => {
    if (!restoring) return;
    // Re-insert into students table
    const { error } = await supabase.from("students").insert({
      admission_no: restoring.admission_no,
      full_name: restoring.full_name,
      father_name: restoring.father_name || "",
      mother_name: restoring.mother_name || "",
      class: restoring.last_class,
      section: restoring.section || "",
      academic_year: restoring.academic_year || "",
      phone: restoring.phone || "",
      address: restoring.address || "",
      gender: restoring.gender || "",
      dob: restoring.dob || null,
      user_id: restoring.user_id,
    });
    if (error) {
      toast({ title: "Error restoring student", description: error.message, variant: "destructive" });
      setRestoring(null);
      return;
    }
    await supabase.from("left_students" as any).delete().eq("id", restoring.id);
    toast({ title: "Student restored to active students" });
    setRestoring(null);
    fetchStudents();
  };

  return (
    <div>
      <div className="admin-page-header flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Left Students</h1>
          <p className="text-sm text-muted-foreground font-body mt-1">
            <span className="inline-flex items-center gap-1.5 bg-destructive/10 text-destructive px-2.5 py-0.5 rounded-full text-xs font-semibold">
              {students.length} left
            </span>
          </p>
        </div>
      </div>

      <div className="relative mb-5">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input placeholder="Search by admission number or name..." value={search} onChange={(e) => setSearch(e.target.value)} className="admin-input pl-10 h-11" />
      </div>

      {loading ? (
        <p className="text-muted-foreground text-center py-12 font-body">Loading...</p>
      ) : students.length === 0 ? (
        <div className="admin-empty-state">
          <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4"><UserMinus className="h-12 w-12 text-muted-foreground/30" /></div>
          <h2 className="font-display text-lg font-semibold text-foreground mb-1">No Left Students</h2>
          <p className="text-sm text-muted-foreground font-body">Students who leave the school will appear here.</p>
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
                  {["Adm No", "Name", "Father", "Last Class", "Left Date", "Reason"].map((h) => (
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
                      <span className="text-xs px-2.5 py-1 rounded-full bg-destructive/10 text-destructive font-semibold">{s.last_class}</span>
                    </td>
                    <td className="px-4 py-2.5 text-muted-foreground text-xs">{s.left_date || "—"}</td>
                    <td className="px-4 py-2.5 text-muted-foreground text-xs max-w-[150px] truncate">{s.reason || "—"}</td>
                    <td className="px-4 py-2.5 text-right flex gap-1 justify-end">
                      <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-primary/10 hover:text-primary"
                        onClick={() => setViewing(s)}>
                        <Eye className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 hover:bg-secondary/10 hover:text-secondary"
                        onClick={() => setRestoring(s)}>
                        <Undo2 className="h-3.5 w-3.5" />
                      </Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* View Dialog */}
      <Dialog open={!!viewing} onOpenChange={() => setViewing(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader><DialogTitle className="font-display">Student Profile</DialogTitle></DialogHeader>
          {viewing && (
            <div className="grid grid-cols-2 gap-3 font-body text-sm">
              {[
                ["Admission No", viewing.admission_no], ["Full Name", viewing.full_name],
                ["Father's Name", viewing.father_name], ["Mother's Name", viewing.mother_name],
                ["Last Class", viewing.last_class], ["Section", viewing.section],
                ["Left Date", viewing.left_date], ["Reason", viewing.reason],
                ["Phone", viewing.phone], ["Address", viewing.address],
              ].map(([label, value]) => (
                <div key={label}>
                  <p className="text-muted-foreground text-xs mb-0.5">{label}</p>
                  <p className="text-foreground font-medium">{value || "—"}</p>
                </div>
              ))}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Restore Confirmation */}
      <AlertDialog open={!!restoring} onOpenChange={() => setRestoring(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">Restore Student?</AlertDialogTitle>
            <AlertDialogDescription className="font-body">
              This will move {restoring?.full_name} back to active students in class {restoring?.last_class}.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleRestore}>Restore</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default LeftStudentsManager;
