import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { BarChart3, Users, IndianRupee, GraduationCap, ClipboardCheck } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { motion } from "framer-motion";

const classes = ["Nursery", "LKG", "UKG", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th", "10th"];
const academicYears = Array.from({ length: 16 }, (_, i) => `${2020 + i}-${String(21 + i).padStart(2, "0")}`);

type ReportTab = "attendance" | "fee" | "dues" | "exam";

const ReportsManager = () => {
  const [tab, setTab] = useState<ReportTab>("attendance");
  const [selectedClass, setSelectedClass] = useState("All");
  const [selectedYear, setSelectedYear] = useState("2024-25");

  const tabs: { id: ReportTab; label: string; icon: React.ReactNode }[] = [
    { id: "attendance", label: "Attendance", icon: <ClipboardCheck className="h-4 w-4" /> },
    { id: "fee", label: "Fee Collection", icon: <IndianRupee className="h-4 w-4" /> },
    { id: "dues", label: "Due Students", icon: <Users className="h-4 w-4" /> },
    { id: "exam", label: "Exam Performance", icon: <GraduationCap className="h-4 w-4" /> },
  ];

  return (
    <div>
      <div className="admin-page-header">
        <h1 className="font-display text-2xl font-bold text-foreground">Reports & Analytics</h1>
        <p className="text-sm text-muted-foreground font-body">View class-wise reports and statistics</p>
      </div>

      <div className="flex gap-2 mb-6 bg-muted/30 p-1 rounded-xl w-fit flex-wrap">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === t.id ? "bg-primary text-primary-foreground shadow-sm" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
            }`}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div className="flex gap-3 mb-6 flex-wrap">
        <Select value={selectedClass} onValueChange={setSelectedClass}>
          <SelectTrigger className="admin-select-trigger w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent className="bg-card">
            <SelectItem value="All">All Classes</SelectItem>
            {classes.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
          </SelectContent>
        </Select>
        <Select value={selectedYear} onValueChange={setSelectedYear}>
          <SelectTrigger className="admin-select-trigger w-[140px]"><SelectValue /></SelectTrigger>
          <SelectContent className="bg-card">{academicYears.map((y) => <SelectItem key={y} value={y}>{y}</SelectItem>)}</SelectContent>
        </Select>
      </div>

      {tab === "attendance" && <AttendanceReport selectedClass={selectedClass} />}
      {tab === "fee" && <FeeCollectionReport selectedClass={selectedClass} selectedYear={selectedYear} />}
      {tab === "dues" && <DueStudentsReport selectedClass={selectedClass} selectedYear={selectedYear} />}
      {tab === "exam" && <ExamPerformanceReport selectedClass={selectedClass} selectedYear={selectedYear} />}
    </div>
  );
};

const AttendanceReport = ({ selectedClass }: { selectedClass: string }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      let q = supabase.from("attendance").select("*");
      if (selectedClass !== "All") q = q.eq("class", selectedClass);
      const { data: records } = await q;
      
      // Group by student
      const grouped: Record<string, { name: string; class: string; present: number; absent: number; leave: number; total: number }> = {};
      (records || []).forEach((r: any) => {
        const key = r.student_admission_no || r.student_name;
        if (!grouped[key]) grouped[key] = { name: r.student_name, class: r.class, present: 0, absent: 0, leave: 0, total: 0 };
        grouped[key][r.status as "present" | "absent" | "leave"]++;
        grouped[key].total++;
      });
      setData(Object.values(grouped));
      setLoading(false);
    };
    fetch();
  }, [selectedClass]);

  if (loading) return <p className="text-muted-foreground font-body text-center py-12">Loading...</p>;
  if (data.length === 0) return <EmptyReport icon={<ClipboardCheck />} text="No attendance records found" />;

  return (
    <div className="admin-card-elevated overflow-hidden">
      <table className="w-full text-sm font-body">
        <thead className="admin-table-header">
          <tr>{["Student", "Class", "Present", "Absent", "Leave", "Total", "Attendance %"].map((h) => (
            <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
          ))}</tr>
        </thead>
        <tbody>
          {data.map((r, i) => (
            <tr key={i} className="border-b border-border/15 hover:bg-primary/[0.03]">
              <td className="px-4 py-2.5 font-medium text-foreground">{r.name}</td>
              <td className="px-4 py-2.5 text-muted-foreground">{r.class}</td>
              <td className="px-4 py-2.5 text-secondary font-semibold">{r.present}</td>
              <td className="px-4 py-2.5 text-destructive font-semibold">{r.absent}</td>
              <td className="px-4 py-2.5 text-accent font-semibold">{r.leave}</td>
              <td className="px-4 py-2.5 text-muted-foreground">{r.total}</td>
              <td className="px-4 py-2.5 font-semibold">{r.total > 0 ? Math.round((r.present / r.total) * 100) : 0}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const FeeCollectionReport = ({ selectedClass, selectedYear }: { selectedClass: string; selectedYear: string }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      let q = supabase.from("fee_payments").select("*").eq("academic_year", selectedYear);
      if (selectedClass !== "All") q = q.eq("class", selectedClass);
      const { data: payments } = await q;

      // Group by fee type
      const grouped: Record<string, { fee_type: string; total: number; count: number }> = {};
      (payments || []).forEach((p: any) => {
        if (!grouped[p.fee_type]) grouped[p.fee_type] = { fee_type: p.fee_type, total: 0, count: 0 };
        grouped[p.fee_type].total += Number(p.amount_paid);
        grouped[p.fee_type].count++;
      });
      setData(Object.values(grouped));
      setLoading(false);
    };
    fetch();
  }, [selectedClass, selectedYear]);

  if (loading) return <p className="text-muted-foreground font-body text-center py-12">Loading...</p>;
  if (data.length === 0) return <EmptyReport icon={<IndianRupee />} text="No fee collection records found" />;

  const grandTotal = data.reduce((s, d) => s + d.total, 0);

  return (
    <div className="admin-card-elevated overflow-hidden">
      <table className="w-full text-sm font-body">
        <thead className="admin-table-header">
          <tr>{["Fee Type", "Payments", "Total Collected"].map((h) => (
            <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
          ))}</tr>
        </thead>
        <tbody>
          {data.map((r, i) => (
            <tr key={i} className="border-b border-border/15 hover:bg-primary/[0.03]">
              <td className="px-4 py-2.5 font-medium text-foreground">{r.fee_type}</td>
              <td className="px-4 py-2.5 text-muted-foreground">{r.count}</td>
              <td className="px-4 py-2.5 text-secondary font-semibold">₹{r.total.toLocaleString("en-IN")}</td>
            </tr>
          ))}
          <tr className="bg-muted/20">
            <td className="px-4 py-3 font-bold text-foreground" colSpan={2}>Grand Total</td>
            <td className="px-4 py-3 text-primary font-bold text-lg">₹{grandTotal.toLocaleString("en-IN")}</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
};

const DueStudentsReport = ({ selectedClass, selectedYear }: { selectedClass: string; selectedYear: string }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      // Get students
      let sq = supabase.from("students").select("admission_no, full_name, class, academic_year");
      if (selectedClass !== "All") sq = sq.eq("class", selectedClass);
      const { data: students } = await sq;

      // Get fee structure
      let fq = supabase.from("fee_structure").select("*").eq("academic_year", selectedYear);
      if (selectedClass !== "All") fq = fq.eq("class", selectedClass);
      const { data: fees } = await fq;

      // Get payments
      let pq = supabase.from("fee_payments").select("*").eq("academic_year", selectedYear);
      if (selectedClass !== "All") pq = pq.eq("class", selectedClass);
      const { data: payments } = await pq;

      const result: any[] = [];
      (students || []).forEach((s: any) => {
        const studentFees = (fees || []).filter((f: any) => f.class === s.class && !f.is_optional);
        const totalFee = studentFees.reduce((sum: number, f: any) => sum + Number(f.amount), 0);
        const studentPayments = (payments || []).filter((p: any) => p.student_admission_no === s.admission_no);
        const totalPaid = studentPayments.reduce((sum: number, p: any) => sum + Number(p.amount_paid), 0);
        const due = totalFee - totalPaid;
        if (due > 0) {
          result.push({ name: s.full_name, admission_no: s.admission_no, class: s.class, totalFee, totalPaid, due });
        }
      });
      setData(result);
      setLoading(false);
    };
    fetch();
  }, [selectedClass, selectedYear]);

  if (loading) return <p className="text-muted-foreground font-body text-center py-12">Loading...</p>;
  if (data.length === 0) return <EmptyReport icon={<Users />} text="No students with pending dues" />;

  return (
    <div className="admin-card-elevated overflow-hidden">
      <table className="w-full text-sm font-body">
        <thead className="admin-table-header">
          <tr>{["Student", "Adm No", "Class", "Total Fee", "Paid", "Due"].map((h) => (
            <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
          ))}</tr>
        </thead>
        <tbody>
          {data.map((r, i) => (
            <tr key={i} className="border-b border-border/15 hover:bg-primary/[0.03]">
              <td className="px-4 py-2.5 font-medium text-foreground">{r.name}</td>
              <td className="px-4 py-2.5 font-mono text-xs text-primary">{r.admission_no}</td>
              <td className="px-4 py-2.5 text-muted-foreground">{r.class}</td>
              <td className="px-4 py-2.5 text-muted-foreground">₹{r.totalFee.toLocaleString("en-IN")}</td>
              <td className="px-4 py-2.5 text-secondary">₹{r.totalPaid.toLocaleString("en-IN")}</td>
              <td className="px-4 py-2.5 text-destructive font-bold">₹{r.due.toLocaleString("en-IN")}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

const ExamPerformanceReport = ({ selectedClass, selectedYear }: { selectedClass: string; selectedYear: string }) => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetch = async () => {
      setLoading(true);
      let q = supabase.from("student_results").select("*").eq("session", selectedYear);
      if (selectedClass !== "All") q = q.eq("class", selectedClass);
      const { data: results } = await q;
      setData(results || []);
      setLoading(false);
    };
    fetch();
  }, [selectedClass, selectedYear]);

  if (loading) return <p className="text-muted-foreground font-body text-center py-12">Loading...</p>;
  if (data.length === 0) return <EmptyReport icon={<GraduationCap />} text="No exam results found" />;

  const avgPercentage = data.length > 0 ? Math.round(data.reduce((s, d) => s + (Number(d.percentage) || 0), 0) / data.length) : 0;
  const passCount = data.filter((d) => d.grade !== "Fail").length;

  return (
    <div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
        {[
          { label: "Students", value: data.length, color: "primary" },
          { label: "Avg %", value: `${avgPercentage}%`, color: "secondary" },
          { label: "Pass Rate", value: `${data.length > 0 ? Math.round((passCount / data.length) * 100) : 0}%`, color: "accent" },
        ].map((s) => (
          <div key={s.label} className={`admin-card p-4 border-l-4 border-${s.color}`}>
            <p className="text-2xl font-bold text-foreground font-display">{s.value}</p>
            <p className="text-sm text-muted-foreground font-body">{s.label}</p>
          </div>
        ))}
      </div>
      <div className="admin-card-elevated overflow-hidden">
        <table className="w-full text-sm font-body">
          <thead className="admin-table-header">
            <tr>{["Student", "Class", "Total", "Obtained", "%", "Grade"].map((h) => (
              <th key={h} className="text-left px-4 py-3 text-muted-foreground font-semibold text-xs uppercase tracking-wider">{h}</th>
            ))}</tr>
          </thead>
          <tbody>
            {data.map((r) => (
              <tr key={r.id} className="border-b border-border/15 hover:bg-primary/[0.03]">
                <td className="px-4 py-2.5 font-medium text-foreground">{r.student_name}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{r.class}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{r.total_weightage}</td>
                <td className="px-4 py-2.5 text-muted-foreground">{r.total_obtained_marks}</td>
                <td className="px-4 py-2.5 font-semibold">{r.percentage}%</td>
                <td className="px-4 py-2.5">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${
                    r.grade === "Fail" ? "bg-destructive/10 text-destructive" : "bg-secondary/10 text-secondary"
                  }`}>{r.grade}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const EmptyReport = ({ icon, text }: { icon: React.ReactNode; text: string }) => (
  <div className="admin-empty-state">
    <div className="p-4 rounded-2xl bg-muted/30 w-fit mx-auto mb-4 [&>svg]:h-12 [&>svg]:w-12 [&>svg]:text-muted-foreground/30">
      {icon}
    </div>
    <p className="text-sm text-muted-foreground font-body">{text}</p>
  </div>
);

export default ReportsManager;
