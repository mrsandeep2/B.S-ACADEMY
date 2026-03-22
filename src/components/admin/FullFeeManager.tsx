import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { IndianRupee, Plus, Trash2, Receipt, X, Search, Edit2, Check, Calculator, Users, ChevronDown, ChevronUp, Download, Printer } from "lucide-react";
import { generateFeeReceiptPDF } from "@/lib/pdfGenerators";
import { motion, AnimatePresence } from "framer-motion";

const classes = ["Nursery", "LKG", "UKG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];
const academicYears = Array.from({ length: 16 }, (_, i) => `${2020 + i}-${String(21 + i).padStart(2, "0")}`);
const feeTypes = ["Tuition", "Admission", "Examination", "Computer", "Transport"];
const paymentModes = ["cash", "bank", "online"];
const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

type Tab = "structure" | "payment" | "receipts" | "student-dues";

const FullFeeManager = () => {
  const { toast } = useToast();
  const [tab, setTab] = useState<Tab>("structure");
  const [selectedYear, setSelectedYear] = useState("2025-26");
  const [selectedClass, setSelectedClass] = useState("All");

  // Fee Structure state
  const [feeStructures, setFeeStructures] = useState<any[]>([]);
  const [showStructureForm, setShowStructureForm] = useState(false);
  const [structureForm, setStructureForm] = useState({ class: "", fee_type: "", amount: 0, is_optional: false, route_name: "" });
  const [editingFeeId, setEditingFeeId] = useState<string | null>(null);
  const [editAmount, setEditAmount] = useState<number>(0);

  // Payment state
  const [students, setStudents] = useState<any[]>([]);
  const [payments, setPayments] = useState<any[]>([]);
  const [searchAdm, setSearchAdm] = useState("");
  const [showPayForm, setShowPayForm] = useState(false);
  const [payForm, setPayForm] = useState({ student_admission_no: "", student_name: "", class: "", fee_type: "Tuition", amount_paid: 0, payment_mode: "cash", payment_date: new Date().toISOString().split("T")[0], remarks: "", payment_month: months[new Date().getMonth()] });

  // Student dues state
  const [studentDues, setStudentDues] = useState<any[]>([]);
  const [duesSearch, setDuesSearch] = useState("");

  const fetchStructures = async () => {
    let q = supabase.from("fee_structure").select("*").eq("academic_year", selectedYear).order("class");
    if (selectedClass !== "All") q = q.eq("class", selectedClass);
    const { data } = await q;
    setFeeStructures(data || []);
  };

  const fetchPayments = async () => {
    let q = supabase.from("fee_payments").select("*").eq("academic_year", selectedYear).order("created_at", { ascending: false });
    if (selectedClass !== "All") q = q.eq("class", selectedClass);
    const { data } = await q;
    setPayments(data || []);
  };

  const fetchStudents = async () => {
    const { data } = await supabase.from("students").select("admission_no, full_name, class, transport_route, father_name, mother_name, phone")
      .order("admission_no");
    setStudents((data || []).filter((s: any) => s.full_name && s.full_name !== s.admission_no));
  };

  const calculateStudentDues = () => {
    const classStudents = selectedClass !== "All"
      ? students.filter((s) => s.class === selectedClass)
      : students;

    const dues = classStudents.map((s) => {
      // Get fee structure for student's class
      const classFees = feeStructures.filter((f) => f.class === s.class && !f.is_optional);
      const totalFee = classFees.reduce((sum, f) => sum + Number(f.amount), 0);

      // Get optional transport fee if student has route
      const transportFee = s.transport_route
        ? feeStructures
            .filter((f) => f.class === s.class && f.fee_type === "Transport" && f.route_name === s.transport_route)
            .reduce((sum, f) => sum + Number(f.amount), 0)
        : 0;

      const grandTotal = totalFee + transportFee;

      // Get payments
      const studentPayments = payments.filter((p) => p.student_admission_no === s.admission_no);
      const totalPaid = studentPayments.reduce((sum, p) => sum + Number(p.amount_paid), 0);

      return {
        ...s,
        totalFee: grandTotal,
        totalPaid,
        due: grandTotal - totalPaid,
        feeBreakdown: classFees,
      };
    });

    setStudentDues(dues);
  };

  useEffect(() => { fetchStructures(); fetchPayments(); fetchStudents(); }, [selectedYear, selectedClass]);
  useEffect(() => { if (tab === "student-dues") calculateStudentDues(); }, [tab, feeStructures, payments, students, selectedClass]);

  const generateReceipt = () => `RCP-${Date.now().toString(36).toUpperCase()}`;

  // Total fee summary for current class/year
  const totalStructureAmount = feeStructures.filter((f) => !f.is_optional).reduce((s, f) => s + Number(f.amount), 0);
  const totalCollected = payments.reduce((s, p) => s + Number(p.amount_paid), 0);

  const handleAddStructure = async () => {
    if (!structureForm.class || !structureForm.fee_type || structureForm.amount <= 0) {
      toast({ title: "Fill all fields", variant: "destructive" }); return;
    }
    const { error } = await supabase.from("fee_structure").insert({ ...structureForm, academic_year: selectedYear });
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Fee structure added" });
    setStructureForm({ class: "", fee_type: "", amount: 0, is_optional: false, route_name: "" });
    setShowStructureForm(false);
    fetchStructures();
  };

  const handleUpdateAmount = async (id: string) => {
    if (editAmount <= 0) { toast({ title: "Amount must be positive", variant: "destructive" }); return; }
    const { error } = await supabase.from("fee_structure").update({ amount: editAmount, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Amount updated" });
    setEditingFeeId(null);
    fetchStructures();
  };

  const handleDeleteStructure = async (id: string) => {
    await supabase.from("fee_structure").delete().eq("id", id);
    toast({ title: "Deleted" }); fetchStructures();
  };

  const handleRecordPayment = async () => {
    if (!payForm.student_admission_no || !payForm.fee_type || payForm.amount_paid <= 0) {
      toast({ title: "Fill all required fields", variant: "destructive" }); return;
    }
    const { data: { session } } = await supabase.auth.getSession();
    const { error } = await supabase.from("fee_payments").insert({
      ...payForm, academic_year: selectedYear, receipt_number: generateReceipt(), recorded_by: session?.user.id,
    });
    if (error) { toast({ title: "Error", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Payment recorded" });
    setPayForm({ student_admission_no: "", student_name: "", class: "", fee_type: "Tuition", amount_paid: 0, payment_mode: "cash", payment_date: new Date().toISOString().split("T")[0], remarks: "", payment_month: months[new Date().getMonth()] });
    setShowPayForm(false);
    fetchPayments();
  };

  // When student is selected for payment, auto-calculate due and show breakdown
  const selectedStudentForPay = payForm.student_admission_no
    ? students.find((s) => s.admission_no === payForm.student_admission_no)
    : null;
  const selectedStudentFees = selectedStudentForPay
    ? feeStructures.filter((f) => f.class === selectedStudentForPay.class)
    : [];
  const selectedStudentTotalFee = selectedStudentFees.filter((f) => !f.is_optional).reduce((s, f) => s + Number(f.amount), 0);
  const selectedStudentPaid = payForm.student_admission_no
    ? payments.filter((p) => p.student_admission_no === payForm.student_admission_no).reduce((s, p) => s + Number(p.amount_paid), 0)
    : 0;
  const selectedStudentDue = selectedStudentTotalFee - selectedStudentPaid;

  const filteredStudents = students.filter((s) =>
    s.admission_no?.toLowerCase().includes(searchAdm.toLowerCase()) || s.full_name?.toLowerCase().includes(searchAdm.toLowerCase())
  ).slice(0, 10);

  const filteredDues = studentDues.filter((s) =>
    !duesSearch || s.admission_no?.toLowerCase().includes(duesSearch.toLowerCase()) || s.full_name?.toLowerCase().includes(duesSearch.toLowerCase())
  );

  const tabs: { id: Tab; label: string }[] = [
    { id: "structure", label: "Fee Structure" },
    { id: "student-dues", label: "Student Dues" },
    { id: "payment", label: "Record Payment" },
    { id: "receipts", label: "Payment History" },
  ];

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="font-display text-2xl font-bold text-foreground">Fee Management</h1>
        <p className="text-sm text-muted-foreground font-body">Manage fee structures, record payments & track dues</p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
        <div className="admin-card p-4 border-l-4 border-primary">
          <p className="text-xl font-bold text-foreground font-display">₹{totalStructureAmount.toLocaleString("en-IN")}</p>
          <p className="text-xs text-muted-foreground font-body">Fee Per Student {selectedClass !== "All" ? `(${selectedClass})` : ""}</p>
        </div>
        <div className="admin-card p-4 border-l-4 border-secondary">
          <p className="text-xl font-bold text-secondary font-display">₹{totalCollected.toLocaleString("en-IN")}</p>
          <p className="text-xs text-muted-foreground font-body">Total Collected</p>
        </div>
        <div className="admin-card p-4 border-l-4 border-accent">
          <p className="text-xl font-bold text-foreground font-display">{feeStructures.length}</p>
          <p className="text-xs text-muted-foreground font-body">Fee Items</p>
        </div>
        <div className="admin-card p-4 border-l-4 border-destructive">
          <p className="text-xl font-bold text-foreground font-display">{payments.length}</p>
          <p className="text-xs text-muted-foreground font-body">Payments Recorded</p>
        </div>
      </div>

      <div className="flex gap-3 mb-6 flex-wrap items-center">
        <div className="flex gap-1 bg-muted/30 p-1 rounded-xl overflow-x-auto">
          {tabs.map((t) => (
            <button key={t.id} onClick={() => setTab(t.id)}
              className={`px-3 py-2 rounded-lg text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                tab === t.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              }`}>
              {t.label}
            </button>
          ))}
        </div>
        <Select value={selectedYear} onValueChange={setSelectedYear}>
          <SelectTrigger className="admin-select-trigger w-[130px]"><SelectValue /></SelectTrigger>
          <SelectContent className="bg-card">{academicYears.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
        </Select>
        <Select value={selectedClass} onValueChange={setSelectedClass}>
          <SelectTrigger className="admin-select-trigger w-[130px]"><SelectValue /></SelectTrigger>
          <SelectContent className="bg-card">
            <SelectItem value="All">All Classes</SelectItem>
            {classes.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
      </div>

      {/* Fee Structure Tab */}
      {tab === "structure" && (
        <div>
          <div className="flex justify-end mb-4">
            <Button onClick={() => setShowStructureForm(true)} className="admin-btn-primary gap-2"><Plus className="h-4 w-4" /> Add Fee</Button>
          </div>
          <AnimatePresence>
            {showStructureForm && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="admin-form space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-semibold text-foreground">Add Fee Structure ({selectedYear})</h3>
                  <Button variant="ghost" size="icon" onClick={() => setShowStructureForm(false)}><X className="h-4 w-4" /></Button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label className="admin-label">Class *</Label>
                    <Select value={structureForm.class} onValueChange={(v) => setStructureForm({ ...structureForm, class: v })}>
                      <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent className="bg-card">{classes.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="admin-label">Fee Type *</Label>
                    <Select value={structureForm.fee_type} onValueChange={(v) => setStructureForm({ ...structureForm, fee_type: v })}>
                      <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue placeholder="Select" /></SelectTrigger>
                      <SelectContent className="bg-card">{feeTypes.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="admin-label">Amount (₹) *</Label>
                    <Input type="number" value={structureForm.amount || ""} onChange={(e) => setStructureForm({ ...structureForm, amount: parseFloat(e.target.value) || 0 })} className="admin-input mt-1.5" />
                  </div>
                </div>
                {structureForm.fee_type === "Transport" && (
                  <div>
                    <Label className="admin-label">Route Name</Label>
                    <Input value={structureForm.route_name} onChange={(e) => setStructureForm({ ...structureForm, route_name: e.target.value })} placeholder="e.g. Route A" className="admin-input mt-1.5" />
                  </div>
                )}
                <Button onClick={handleAddStructure} className="admin-btn-primary">Save Fee Structure</Button>
              </motion.div>
            )}
          </AnimatePresence>
          {feeStructures.length === 0 ? (
            <div className="admin-empty-state">
              <IndianRupee className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-sm text-muted-foreground font-body">No fee structure defined for {selectedYear}</p>
            </div>
          ) : (
            <>
              <div className="admin-card-elevated overflow-hidden">
                <table className="w-full text-sm font-body">
                  <thead className="admin-table-header">
                    <tr>{["Class", "Fee Type", "Amount (₹)", "Route", "Actions"].map((h) => (
                      <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
                    ))}</tr>
                  </thead>
                  <tbody>
                    {feeStructures.map((f) => (
                      <tr key={f.id} className="border-b border-border/15 hover:bg-primary/[0.03]">
                        <td className="px-4 py-2.5 font-medium text-foreground">{f.class}</td>
                        <td className="px-4 py-2.5 text-muted-foreground">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                            f.fee_type === "Transport" ? "bg-accent/10 text-accent" : "bg-primary/10 text-primary"
                          }`}>{f.fee_type}</span>
                        </td>
                        <td className="px-4 py-2.5">
                          {editingFeeId === f.id ? (
                            <div className="flex items-center gap-2">
                              <Input type="number" value={editAmount || ""} onChange={(e) => setEditAmount(parseFloat(e.target.value) || 0)}
                                className="admin-input h-8 w-24 text-sm" autoFocus />
                              <Button size="icon" className="h-7 w-7 bg-secondary text-secondary-foreground" onClick={() => handleUpdateAmount(f.id)}>
                                <Check className="h-3.5 w-3.5" />
                              </Button>
                              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => setEditingFeeId(null)}>
                                <X className="h-3.5 w-3.5" />
                              </Button>
                            </div>
                          ) : (
                            <span className="text-secondary font-semibold cursor-pointer hover:underline"
                              onClick={() => { setEditingFeeId(f.id); setEditAmount(Number(f.amount)); }}>
                              ₹{Number(f.amount).toLocaleString("en-IN")}
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-2.5 text-muted-foreground">{f.route_name || "—"}</td>
                        <td className="px-4 py-2.5">
                          <div className="flex gap-1">
                            <Button variant="ghost" size="icon" onClick={() => { setEditingFeeId(f.id); setEditAmount(Number(f.amount)); }}
                              className="h-7 w-7 text-muted-foreground hover:text-primary"><Edit2 className="h-3.5 w-3.5" /></Button>
                            <Button variant="ghost" size="icon" onClick={() => handleDeleteStructure(f.id)}
                              className="h-7 w-7 text-destructive"><Trash2 className="h-3.5 w-3.5" /></Button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {/* Total summary row */}
              <div className="mt-3 admin-card p-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calculator className="h-4 w-4 text-primary" />
                  <span className="font-body text-sm font-medium text-foreground">
                    Total Fee {selectedClass !== "All" ? `for ${selectedClass} Class` : "(All mandatory)"}:
                  </span>
                </div>
                <span className="text-xl font-bold text-primary font-display">₹{totalStructureAmount.toLocaleString("en-IN")}</span>
              </div>
            </>
          )}
        </div>
      )}

      {/* Student Dues Tab — Class Cards */}
      {tab === "student-dues" && (
        <StudentDuesCards
          students={students}
          feeStructures={feeStructures}
          payments={payments}
          selectedYear={selectedYear}
          onQuickPay={(s) => {
            setPayForm({
              student_admission_no: s.admission_no,
              student_name: s.full_name,
              class: s.class,
              fee_type: "Tuition",
              amount_paid: 0,
              payment_mode: "cash",
              payment_date: new Date().toISOString().split("T")[0],
              remarks: "",
              payment_month: months[new Date().getMonth()],
            });
            setShowPayForm(true);
            setTab("payment");
          }}
        />
      )}

      {/* Record Payment Tab */}
      {tab === "payment" && (
        <div>
          <div className="flex justify-end mb-4">
            <Button onClick={() => setShowPayForm(true)} className="admin-btn-primary gap-2"><Receipt className="h-4 w-4" /> Record Payment</Button>
          </div>
          <AnimatePresence>
            {showPayForm && (
              <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }} className="admin-form space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-semibold text-foreground">Record Payment</h3>
                  <Button variant="ghost" size="icon" onClick={() => setShowPayForm(false)}><X className="h-4 w-4" /></Button>
                </div>
                <div>
                  <Label className="admin-label">Search Student *</Label>
                  <div className="relative mt-1.5">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input value={searchAdm} onChange={(e) => setSearchAdm(e.target.value)} placeholder="Type admission no or name..." className="admin-input pl-9" />
                  </div>
                  {searchAdm && filteredStudents.length > 0 && (
                    <div className="mt-1 border border-border/30 rounded-lg bg-card max-h-40 overflow-auto">
                      {filteredStudents.map((s) => (
                        <button key={s.admission_no} onClick={() => {
                          setPayForm({ ...payForm, student_admission_no: s.admission_no, student_name: s.full_name, class: s.class || "" });
                          setSearchAdm("");
                        }} className="w-full text-left px-4 py-2 text-sm hover:bg-muted/30 font-body">
                          <span className="font-mono text-xs text-primary">{s.admission_no}</span> — {s.full_name} ({s.class})
                        </button>
                      ))}
                    </div>
                  )}
                  {payForm.student_name && selectedStudentForPay && (
                    <motion.div initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }}
                      className="mt-3 rounded-xl border border-border/30 bg-gradient-to-br from-primary/5 to-accent/5 p-4 space-y-3">
                      {/* Student Info Header */}
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-display text-lg font-bold text-foreground">{selectedStudentForPay.full_name}</p>
                          <p className="font-mono text-xs text-primary">{selectedStudentForPay.admission_no} • {selectedStudentForPay.class} Class</p>
                        </div>
                        <span className={`text-xs px-2.5 py-1 rounded-full font-semibold ${
                          selectedStudentDue <= 0 ? "bg-secondary/15 text-secondary" : "bg-destructive/15 text-destructive"
                        }`}>
                          {selectedStudentDue <= 0 ? "✓ Paid" : `Due: ₹${selectedStudentDue.toLocaleString("en-IN")}`}
                        </span>
                      </div>

                      {/* Parent Details */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                        <div className="bg-card/60 rounded-lg p-2.5 border border-border/15">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Father's Name</p>
                          <p className="text-sm font-medium text-foreground mt-0.5">{selectedStudentForPay.father_name || "—"}</p>
                        </div>
                        <div className="bg-card/60 rounded-lg p-2.5 border border-border/15">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Mother's Name</p>
                          <p className="text-sm font-medium text-foreground mt-0.5">{selectedStudentForPay.mother_name || "—"}</p>
                        </div>
                        <div className="bg-card/60 rounded-lg p-2.5 border border-border/15">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground font-semibold">Phone</p>
                          <p className="text-sm font-medium text-foreground mt-0.5">{selectedStudentForPay.phone || "—"}</p>
                        </div>
                      </div>

                      {/* Fee Breakdown */}
                      {selectedStudentFees.length > 0 && (
                        <div className="rounded-lg bg-card/60 border border-border/15 p-3">
                          <div className="flex items-center gap-2 mb-2">
                            <Calculator className="h-3.5 w-3.5 text-primary" />
                            <span className="font-body text-xs font-semibold text-foreground uppercase tracking-wider">Fee Breakdown</span>
                          </div>
                          <div className="space-y-1">
                            {selectedStudentFees.map((f: any) => (
                              <div key={f.id} className="flex justify-between text-sm font-body">
                                <span className="text-muted-foreground">{f.fee_type} {f.route_name ? `(${f.route_name})` : ""}</span>
                                <span className="text-foreground font-medium">₹{Number(f.amount).toLocaleString("en-IN")}</span>
                              </div>
                            ))}
                          </div>
                          <div className="border-t border-border/30 pt-2 mt-2 space-y-1">
                            <div className="flex justify-between text-sm font-body">
                              <span className="font-semibold text-foreground">Total Fee</span>
                              <span className="font-bold text-primary">₹{selectedStudentTotalFee.toLocaleString("en-IN")}</span>
                            </div>
                            <div className="flex justify-between text-sm font-body">
                              <span className="text-secondary font-medium">Already Paid</span>
                              <span className="text-secondary font-semibold">₹{selectedStudentPaid.toLocaleString("en-IN")}</span>
                            </div>
                            <div className="flex justify-between text-sm font-body">
                              <span className={`font-semibold ${selectedStudentDue > 0 ? "text-destructive" : "text-secondary"}`}>Remaining Due</span>
                              <span className={`font-bold text-lg ${selectedStudentDue > 0 ? "text-destructive" : "text-secondary"}`}>
                                ₹{selectedStudentDue.toLocaleString("en-IN")}
                              </span>
                            </div>
                          </div>
                          {/* Quick fill buttons */}
                          {selectedStudentDue > 0 && (
                            <div className="mt-3 flex gap-2 flex-wrap">
                              <Button variant="outline" size="sm" className="text-xs h-7"
                                onClick={() => setPayForm({ ...payForm, amount_paid: selectedStudentDue })}>
                                Pay Full Due (₹{selectedStudentDue.toLocaleString("en-IN")})
                              </Button>
                              {selectedStudentFees.filter((f: any) => !f.is_optional).map((f: any) => (
                                <Button key={f.id} variant="outline" size="sm" className="text-xs h-7"
                                  onClick={() => setPayForm({ ...payForm, fee_type: f.fee_type, amount_paid: Number(f.amount) })}>
                                  {f.fee_type} (₹{Number(f.amount).toLocaleString("en-IN")})
                                </Button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </motion.div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <Label className="admin-label">Fee Type *</Label>
                    <Select value={payForm.fee_type} onValueChange={(v) => setPayForm({ ...payForm, fee_type: v })}>
                      <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-card">{feeTypes.map((f) => <SelectItem key={f} value={f}>{f}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="admin-label">Amount (₹) *</Label>
                    <Input type="number" value={payForm.amount_paid || ""} onChange={(e) => setPayForm({ ...payForm, amount_paid: parseFloat(e.target.value) || 0 })} className="admin-input mt-1.5" />
                  </div>
                  <div>
                    <Label className="admin-label">Payment Mode</Label>
                    <Select value={payForm.payment_mode} onValueChange={(v) => setPayForm({ ...payForm, payment_mode: v })}>
                      <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-card">{paymentModes.map((m) => <SelectItem key={m} value={m}>{m.charAt(0).toUpperCase() + m.slice(1)}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div>
                    <Label className="admin-label">Payment Month *</Label>
                    <Select value={payForm.payment_month} onValueChange={(v) => setPayForm({ ...payForm, payment_month: v })}>
                      <SelectTrigger className="admin-select-trigger mt-1.5"><SelectValue /></SelectTrigger>
                      <SelectContent className="bg-card">{months.map((m) => <SelectItem key={m} value={m}>{m}</SelectItem>)}</SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="admin-label">Payment Date</Label>
                    <Input type="date" value={payForm.payment_date} onChange={(e) => setPayForm({ ...payForm, payment_date: e.target.value })} className="admin-input mt-1.5" />
                  </div>
                  <div>
                    <Label className="admin-label">Remarks</Label>
                    <Input value={payForm.remarks} onChange={(e) => setPayForm({ ...payForm, remarks: e.target.value })} placeholder="Optional notes" className="admin-input mt-1.5" />
                  </div>
                </div>
                <Button onClick={handleRecordPayment} className="admin-btn-primary">Record Payment</Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Payment History Tab */}
      {tab === "receipts" && (
        <div>
          {payments.length === 0 ? (
            <div className="admin-empty-state">
              <Receipt className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
              <p className="text-sm text-muted-foreground font-body">No payments recorded for {selectedYear}</p>
            </div>
          ) : (
            <div className="admin-card-elevated overflow-hidden">
              <table className="w-full text-sm font-body">
                <thead className="admin-table-header">
                  <tr>{["Receipt #", "Student", "Adm No", "Class", "Fee Type", "Month", "Amount", "Mode", "Date", "Actions"].map((h) => (
                     <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
                   ))}</tr>
                </thead>
                <tbody>
                  {payments.map((p) => (
                    <tr key={p.id} className="border-b border-border/15 hover:bg-primary/[0.03]">
                      <td className="px-4 py-2.5 font-mono text-xs text-primary">{p.receipt_number}</td>
                      <td className="px-4 py-2.5 font-medium text-foreground">{p.student_name}</td>
                      <td className="px-4 py-2.5 text-muted-foreground text-xs">{p.student_admission_no}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{p.class}</td>
                      <td className="px-4 py-2.5 text-muted-foreground">{p.fee_type}</td>
                      <td className="px-4 py-2.5">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-accent/10 text-accent font-semibold">{p.payment_month || "—"}</span>
                      </td>
                      <td className="px-4 py-2.5 text-secondary font-semibold">₹{Number(p.amount_paid).toLocaleString("en-IN")}</td>
                      <td className="px-4 py-2.5 text-muted-foreground capitalize">{p.payment_mode}</td>
                      <td className="px-4 py-2.5 text-muted-foreground text-xs">{new Date(p.payment_date).toLocaleDateString("en-IN")}</td>
                      <td className="px-4 py-2.5">
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 px-2" onClick={() => {
                            const studentInfo = students.find((s) => s.admission_no === p.student_admission_no);
                            generateFeeReceiptPDF(studentInfo || { full_name: p.student_name, admission_no: p.student_admission_no }, p);
                          }}>
                            <Download className="h-3 w-3" /> PDF
                          </Button>
                          <Button variant="ghost" size="sm" className="h-7 text-xs gap-1 px-2" onClick={() => {
                            const studentInfo = students.find((s) => s.admission_no === p.student_admission_no);
                            generateFeeReceiptPDF(studentInfo || { full_name: p.student_name, admission_no: p.student_admission_no }, p, true);
                          }}>
                            <Printer className="h-3 w-3" /> Print
                          </Button>
                        </div>
                      </td>
                     </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// Class-wise card layout for Student Dues
const StudentDuesCards = ({
  students, feeStructures, payments, selectedYear, onQuickPay,
}: {
  students: any[]; feeStructures: any[]; payments: any[]; selectedYear: string;
  onQuickPay: (s: any) => void;
}) => {
  const [expandedClass, setExpandedClass] = useState<string | null>(null);

  const classData = classes.map((cls) => {
    const classStudents = students.filter((s) => s.class === cls);
    const classFeeItems = feeStructures.filter((f) => f.class === cls && !f.is_optional);
    const feePerStudent = classFeeItems.reduce((sum, f) => sum + Number(f.amount), 0);

    const studentDues = classStudents.map((s) => {
      const studentPayments = payments.filter((p) => p.student_admission_no === s.admission_no);
      const totalPaid = studentPayments.reduce((sum, p) => sum + Number(p.amount_paid), 0);
      return { ...s, totalFee: feePerStudent, totalPaid, due: feePerStudent - totalPaid };
    });

    const totalExpected = feePerStudent * classStudents.length;
    const totalCollected = studentDues.reduce((s, d) => s + d.totalPaid, 0);
    const totalPending = studentDues.reduce((s, d) => s + Math.max(0, d.due), 0);
    const paidCount = studentDues.filter((d) => d.due <= 0).length;

    return { cls, studentCount: classStudents.length, feePerStudent, totalExpected, totalCollected, totalPending, paidCount, studentDues };
  });

  return (
    <div className="space-y-3">
      {classData.map((cd) => {
        const isExpanded = expandedClass === cd.cls;
        const progress = cd.totalExpected > 0 ? Math.round((cd.totalCollected / cd.totalExpected) * 100) : 0;

        return (
          <motion.div key={cd.cls} layout className="admin-card overflow-hidden">
            {/* Card Header — always visible */}
            <button
              onClick={() => setExpandedClass(isExpanded ? null : cd.cls)}
              className="w-full text-left p-4 sm:p-5 flex items-center gap-4 hover:bg-primary/[0.02] transition-colors"
            >
              {/* Class badge */}
              <div className="flex-shrink-0 w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-gradient-to-br from-primary/15 to-primary/5 border border-primary/10 flex items-center justify-center">
                <span className="font-display text-sm sm:text-base font-bold text-primary">{cd.cls}</span>
              </div>

              {/* Stats */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="font-display font-bold text-foreground text-sm sm:text-base">{cd.cls} Class</p>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-body text-muted-foreground">{cd.studentCount} students</span>
                    {isExpanded ? <ChevronUp className="h-4 w-4 text-muted-foreground" /> : <ChevronDown className="h-4 w-4 text-muted-foreground" />}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2 rounded-full bg-muted/40 mb-2">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      progress >= 80 ? "bg-secondary" : progress >= 40 ? "bg-accent" : "bg-destructive/70"
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="flex items-center gap-3 sm:gap-6 flex-wrap text-xs font-body">
                  <span className="text-muted-foreground">Fee/Student: <span className="font-semibold text-foreground">₹{cd.feePerStudent.toLocaleString("en-IN")}</span></span>
                  <span className="text-secondary font-semibold">Collected: ₹{cd.totalCollected.toLocaleString("en-IN")}</span>
                  <span className={`font-semibold ${cd.totalPending > 0 ? "text-destructive" : "text-secondary"}`}>
                    Pending: ₹{cd.totalPending.toLocaleString("en-IN")}
                  </span>
                  <span className="text-muted-foreground">{cd.paidCount}/{cd.studentCount} paid</span>
                </div>
              </div>
            </button>

            {/* Expanded content */}
            <AnimatePresence>
              {isExpanded && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-border/20">
                    {/* Summary strip */}
                    <div className="px-5 py-3 bg-muted/15 flex flex-wrap gap-5 text-sm font-body">
                      <div>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Expected</p>
                        <p className="font-bold text-foreground font-display">₹{cd.totalExpected.toLocaleString("en-IN")}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Collected</p>
                        <p className="font-bold text-secondary font-display">₹{cd.totalCollected.toLocaleString("en-IN")}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Total Pending</p>
                        <p className="font-bold text-destructive font-display">₹{cd.totalPending.toLocaleString("en-IN")}</p>
                      </div>
                      <div>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-wider">Collection Rate</p>
                        <p className="font-bold text-foreground font-display">{progress}%</p>
                      </div>
                    </div>

                    {/* Student list */}
                    {cd.studentDues.length === 0 ? (
                      <div className="p-8 text-center">
                        <p className="text-sm text-muted-foreground font-body">No students registered in {cd.cls} class</p>
                      </div>
                    ) : (
                      <div className="overflow-x-auto">
                        <table className="w-full text-sm font-body">
                          <thead>
                            <tr className="border-b border-border/20 bg-muted/10">
                              {["Adm No", "Student Name", "Total Fee", "Paid", "Due", "Status", ""].map((h) => (
                                <th key={h} className="text-left px-4 py-2.5 text-muted-foreground font-semibold text-[10px] uppercase tracking-wider">{h}</th>
                              ))}
                            </tr>
                          </thead>
                          <tbody>
                            {cd.studentDues.map((s) => (
                              <tr key={s.admission_no} className="border-b border-border/10 hover:bg-primary/[0.02]">
                                <td className="px-4 py-2 font-mono text-xs text-primary font-semibold">{s.admission_no}</td>
                                <td className="px-4 py-2 font-medium text-foreground">{s.full_name}</td>
                                <td className="px-4 py-2 text-foreground">₹{s.totalFee.toLocaleString("en-IN")}</td>
                                <td className="px-4 py-2 text-secondary font-semibold">₹{s.totalPaid.toLocaleString("en-IN")}</td>
                                <td className={`px-4 py-2 font-bold ${s.due > 0 ? "text-destructive" : "text-secondary"}`}>
                                  ₹{s.due.toLocaleString("en-IN")}
                                </td>
                                <td className="px-4 py-2">
                                  <span className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                                    s.due <= 0 ? "bg-secondary/10 text-secondary" : s.due < s.totalFee * 0.5 ? "bg-accent/10 text-accent" : "bg-destructive/10 text-destructive"
                                  }`}>
                                    {s.due <= 0 ? "Paid" : s.due < s.totalFee * 0.5 ? "Partial" : "Pending"}
                                  </span>
                                </td>
                                <td className="px-4 py-2">
                                  {s.due > 0 && (
                                    <Button variant="outline" size="sm" className="h-6 text-[10px] gap-1 px-2"
                                      onClick={() => onQuickPay(s)}>
                                      <Receipt className="h-3 w-3" /> Pay
                                    </Button>
                                  )}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        );
      })}
    </div>
  );
};

export default FullFeeManager;
