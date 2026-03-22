import { useState, useEffect } from "react";
import { ArrowUpCircle, CheckCircle2, Users, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";
import {
  AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent,
  AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle,
} from "@/components/ui/alert-dialog";

const promotionOrder = ["Nursery", "LKG", "UKG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th", "11th", "12th"];
const FINAL_CLASS = "12th";

const getNextClass = (currentClass: string) => {
  const idx = promotionOrder.indexOf(currentClass);
  if (idx === -1 || idx >= promotionOrder.length - 1) return null;
  return promotionOrder[idx + 1];
};

const PromotionManager = () => {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClass, setSelectedClass] = useState("Nursery");
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
  const [promoting, setPromoting] = useState(false);
  const [completing, setCompleting] = useState(false);
  const [confirmDialog, setConfirmDialog] = useState<{ type: "promote" | "complete"; count: number } | null>(null);
  const { toast } = useToast();

  const fetchStudents = async () => {
    setLoading(true);
    const { data } = await supabase
      .from("students")
      .select("*")
      .eq("class", selectedClass)
      .order("full_name");
    setStudents((data || []).filter((s: any) => s.full_name && s.full_name !== s.admission_no));
    setSelectedIds(new Set());
    setLoading(false);
  };

  useEffect(() => { fetchStudents(); }, [selectedClass]);

  const isFinalClass = selectedClass === FINAL_CLASS;
  const nextClass = getNextClass(selectedClass);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === students.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(students.map((s) => s.id)));
    }
  };

  const handlePromote = async () => {
    if (!nextClass || selectedIds.size === 0) return;
    setPromoting(true);
    const ids = Array.from(selectedIds);
    const { error } = await supabase
      .from("students")
      .update({ class: nextClass })
      .in("id", ids);
    if (error) {
      toast({ title: "Promotion failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: `${ids.length} student(s) promoted to ${nextClass}` });
    }
    setPromoting(false);
    setConfirmDialog(null);
    fetchStudents();
  };

  const handleComplete = async () => {
    if (selectedIds.size === 0) return;
    setCompleting(true);
    const selected = students.filter((s) => selectedIds.has(s.id));
    const year = new Date().getFullYear().toString();

    for (const s of selected) {
      const { error: insertError } = await supabase.from("completed_students" as any).insert({
        admission_no: s.admission_no || "",
        full_name: s.full_name,
        father_name: s.father_name || "",
        mother_name: s.mother_name || "",
        final_class: s.class,
        section: s.section || "",
        completion_year: year,
        academic_year: s.academic_year || "",
        phone: s.phone || "",
        address: s.address || "",
        gender: s.gender || "",
        dob: s.dob || null,
        original_student_id: s.id,
        user_id: s.user_id,
      });
      if (insertError) {
        toast({ title: "Error completing student", description: `${s.full_name}: ${insertError.message}`, variant: "destructive" });
        continue;
      }
      await supabase.from("students").delete().eq("id", s.id);
    }
    toast({ title: `${selected.length} student(s) marked as completed` });
    setCompleting(false);
    setConfirmDialog(null);
    fetchStudents();
  };

  return (
    <div>
      <div className="admin-page-header flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">Student Promotion</h1>
          <p className="text-sm text-muted-foreground font-body mt-1">Promote students to next class or mark final class students as completed</p>
        </div>
      </div>

      {/* Class Selector */}
      <div className="flex items-center gap-4 mb-6">
        <Select value={selectedClass} onValueChange={setSelectedClass}>
          <SelectTrigger className="admin-select-trigger w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-card border-border/50 shadow-xl">
            {promotionOrder.map((c) => (
              <SelectItem key={c} value={c} className="font-body text-sm hover:bg-primary/5">{c}</SelectItem>
            ))}
          </SelectContent>
        </Select>

        {isFinalClass ? (
          <span className="text-xs px-3 py-1.5 rounded-full bg-amber-500/10 text-amber-600 font-semibold border border-amber-500/20 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" /> Final Class — Completion Only
          </span>
        ) : nextClass ? (
          <span className="text-xs px-3 py-1.5 rounded-full bg-primary/10 text-primary font-semibold border border-primary/20 flex items-center gap-1.5">
            <ArrowUpCircle className="h-3.5 w-3.5" /> Promotes to: {nextClass}
          </span>
        ) : null}
      </div>

      {/* Actions */}
      {students.length > 0 && (
        <div className="flex items-center gap-3 mb-5">
          <Button variant="outline" size="sm" onClick={toggleAll} className="text-xs">
            {selectedIds.size === students.length ? "Deselect All" : "Select All"}
          </Button>
          <span className="text-xs text-muted-foreground font-body">{selectedIds.size} of {students.length} selected</span>
          <div className="ml-auto flex gap-2">
            {isFinalClass ? (
              <Button
                disabled={selectedIds.size === 0 || completing}
                onClick={() => setConfirmDialog({ type: "complete", count: selectedIds.size })}
                className="gap-2 bg-amber-600 hover:bg-amber-700 text-white"
              >
                <CheckCircle2 className="h-4 w-4" />
                Mark Completed ({selectedIds.size})
              </Button>
            ) : (
              <Button
                disabled={selectedIds.size === 0 || promoting}
                onClick={() => setConfirmDialog({ type: "promote", count: selectedIds.size })}
                className="gap-2 admin-btn-primary"
              >
                <ArrowUpCircle className="h-4 w-4" />
                Promote to {nextClass} ({selectedIds.size})
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Student List */}
      {loading ? (
        <p className="text-muted-foreground text-center py-12 font-body">Loading...</p>
      ) : students.length === 0 ? (
        <div className="admin-empty-state">
          <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4"><Users className="h-12 w-12 text-muted-foreground/30" /></div>
          <h2 className="font-display text-lg font-semibold text-foreground mb-1">No Students in {selectedClass}</h2>
          <p className="text-sm text-muted-foreground font-body">No registered students found in this class.</p>
        </div>
      ) : (
        <div className="admin-table-wrapper">
          <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
            <table className="w-full text-sm font-body">
              <thead className="sticky top-0 z-10" style={{ background: "linear-gradient(180deg, hsl(var(--muted) / 0.6), hsl(var(--card)))" }}>
                <tr className="border-b border-border/40">
                  <th className="text-left px-4 py-3 w-10">
                    <Checkbox checked={selectedIds.size === students.length && students.length > 0} onCheckedChange={toggleAll} />
                  </th>
                  {["Adm No", "Name", "Father", "Section", "Phone"].map((h) => (
                    <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {students.map((s, i) => (
                  <motion.tr key={s.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: Math.min(i * 0.02, 0.5) }}
                    className={`border-b border-border/15 hover:bg-primary/[0.03] transition-colors cursor-pointer ${selectedIds.has(s.id) ? "bg-primary/[0.06]" : ""}`}
                    onClick={() => toggleSelect(s.id)}>
                    <td className="px-4 py-2.5">
                      <Checkbox checked={selectedIds.has(s.id)} onCheckedChange={() => toggleSelect(s.id)} />
                    </td>
                    <td className="px-4 py-2.5"><span className="font-semibold text-primary bg-primary/8 px-2 py-0.5 rounded-md text-xs">{s.admission_no || "—"}</span></td>
                    <td className="px-4 py-2.5 text-foreground font-medium">{s.full_name}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{s.father_name || "—"}</td>
                    <td className="px-4 py-2.5 text-muted-foreground">{s.section || "—"}</td>
                    <td className="px-4 py-2.5 text-muted-foreground font-mono text-xs">{s.phone || "—"}</td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Confirmation Dialog */}
      <AlertDialog open={!!confirmDialog} onOpenChange={() => setConfirmDialog(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="font-display">
              {confirmDialog?.type === "promote" ? "Confirm Promotion" : "Confirm Completion"}
            </AlertDialogTitle>
            <AlertDialogDescription className="font-body">
              {confirmDialog?.type === "promote"
                ? `Are you sure you want to promote ${confirmDialog.count} student(s) from ${selectedClass} to ${nextClass}?`
                : `Are you sure you want to mark ${confirmDialog?.count} student(s) as completed? They will be moved from active students to completed students and removed from the active list.`
              }
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDialog?.type === "promote" ? handlePromote : handleComplete}
              className={confirmDialog?.type === "complete" ? "bg-amber-600 hover:bg-amber-700" : ""}
            >
              {confirmDialog?.type === "promote" ? "Promote" : "Mark Completed"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default PromotionManager;
