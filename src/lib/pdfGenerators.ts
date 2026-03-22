import jsPDF from "jspdf";

// Helper to draw a bordered table
const drawTable = (doc: jsPDF, headers: string[], rows: string[][], startY: number, colWidths: number[], startX = 15) => {
  const rowHeight = 8;
  const w = doc.internal.pageSize.getWidth();

  // Header row
  doc.setFillColor(41, 65, 148);
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  let x = startX;
  headers.forEach((h, i) => {
    doc.rect(x, startY, colWidths[i], rowHeight, "F");
    doc.rect(x, startY, colWidths[i], rowHeight, "S");
    doc.text(h, x + colWidths[i] / 2, startY + 5.5, { align: "center" });
    x += colWidths[i];
  });

  // Data rows
  doc.setTextColor(30, 30, 30);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  rows.forEach((row, ri) => {
    const y = startY + rowHeight + ri * rowHeight;
    if (ri % 2 === 0) {
      doc.setFillColor(245, 247, 250);
    } else {
      doc.setFillColor(255, 255, 255);
    }
    let rx = startX;
    row.forEach((cell, ci) => {
      doc.rect(rx, y, colWidths[ci], rowHeight, "FD");
      doc.text(String(cell), rx + colWidths[ci] / 2, y + 5.5, { align: "center" });
      rx += colWidths[ci];
    });
  });

  return startY + rowHeight + rows.length * rowHeight;
};

// ─── Detailed Student Result PDF (subject-wise, all frontend calculated) ───
export const generateStudentResultPDF = (student: any, subjectResults: any[], session: string) => {
  const doc = new jsPDF();
  const w = doc.internal.pageSize.getWidth();

  // Header background
  doc.setFillColor(41, 65, 148);
  doc.rect(0, 0, w, 40, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("B.S Academy", w / 2, 18, { align: "center" });
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Jamunia Jagdishpur, W. Champaran, Bihar", w / 2, 26, { align: "center" });
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.text("STUDENT REPORT CARD", w / 2, 35, { align: "center" });

  // Student info section
  doc.setTextColor(30, 30, 30);
  let y = 50;
  doc.setDrawColor(41, 65, 148);
  doc.setLineWidth(0.5);
  doc.rect(15, y - 5, w - 30, 48, "S");

  doc.setFontSize(10);
  const infoLeft = [
    ["Student Name", student?.full_name || "—"],
    ["Admission No", student?.admission_no || "—"],
    ["Class", student?.class || "—"],
    ["Session", session],
  ];
  const infoRight = [
    ["Father's Name", student?.father_name || "—"],
    ["Mother's Name", student?.mother_name || "—"],
    ["DOB", student?.dob ? new Date(student.dob).toLocaleDateString("en-IN") : "—"],
    ["Phone", student?.phone || "—"],
  ];

  infoLeft.forEach(([label, value], i) => {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, 20, y + 4 + i * 10);
    doc.setFont("helvetica", "normal");
    doc.text(value, 60, y + 4 + i * 10);
  });
  infoRight.forEach(([label, value], i) => {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, w / 2 + 5, y + 4 + i * 10);
    doc.setFont("helvetica", "normal");
    doc.text(value, w / 2 + 45, y + 4 + i * 10);
  });

  y += 55;

  // Subject-wise results table
  const headers = ["S.No", "Subject", "Marks Obtained", "Total Marks", "Percentage", "Grade"];
  const colWidths = [15, 45, 30, 28, 28, 28];

  let totalObtained = 0;
  let totalMarks = 0;

  const rows = subjectResults.map((r: any, i: number) => {
    totalObtained += Number(r.marks_obtained);
    totalMarks += Number(r.total_marks);
    return [
      String(i + 1),
      r.subject,
      String(r.marks_obtained),
      String(r.total_marks),
      `${r.percentage}%`,
      r.grade || "—",
    ];
  });

  const endY = drawTable(doc, headers, rows, y, colWidths, (w - colWidths.reduce((a, b) => a + b, 0)) / 2);

  // Summary row
  const overallPercentage = totalMarks > 0 ? Math.round((totalObtained / totalMarks) * 100 * 100) / 100 : 0;
  const overallGrade = overallPercentage >= 90 ? "A+" : overallPercentage >= 80 ? "A" : overallPercentage >= 70 ? "B+" : overallPercentage >= 60 ? "B" : overallPercentage >= 50 ? "C" : overallPercentage >= 33 ? "D" : "Fail";
  const status = overallGrade === "Fail" ? "FAIL" : "PASS";

  let sy = endY + 10;
  doc.setFillColor(41, 65, 148);
  doc.rect(15, sy, w - 30, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");

  const summaryItems = [
    `Total: ${totalObtained}/${totalMarks}`,
    `Percentage: ${overallPercentage}%`,
    `Grade: ${overallGrade}`,
    `Status: ${status}`,
  ];
  const spacing = (w - 30) / summaryItems.length;
  summaryItems.forEach((item, i) => {
    doc.text(item, 15 + spacing * i + spacing / 2, sy + 12, { align: "center" });
  });

  // Status badge
  sy += 35;
  if (status === "PASS") {
    doc.setTextColor(34, 139, 34);
    doc.setFontSize(16);
    doc.text("✓ PASSED", w / 2, sy, { align: "center" });
  } else {
    doc.setTextColor(220, 20, 60);
    doc.setFontSize(16);
    doc.text("✗ FAILED", w / 2, sy, { align: "center" });
  }

  // Footer
  doc.setTextColor(120, 120, 120);
  doc.setFontSize(8);
  doc.setFont("helvetica", "italic");
  doc.text("This is a computer-generated document. No signature required.", w / 2, doc.internal.pageSize.getHeight() - 10, { align: "center" });

  doc.save(`ResultCard_${student?.admission_no}_${session}.pdf`);
};

// ─── Exam-based Report Card PDF ───
export const generateExamReportCardPDF = (student: any, exam: any, subjectResults: any[]) => {
  const doc = new jsPDF();
  const w = doc.internal.pageSize.getWidth();

  // Header
  doc.setFillColor(41, 65, 148);
  doc.rect(0, 0, w, 40, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(20);
  doc.setFont("helvetica", "bold");
  doc.text("B.S Academy", w / 2, 18, { align: "center" });
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Jamunia Jagdishpur, W. Champaran, Bihar", w / 2, 26, { align: "center" });
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text(exam.name.toUpperCase() + " — REPORT CARD", w / 2, 35, { align: "center" });

  // Student Info
  doc.setTextColor(30, 30, 30);
  let y = 50;
  doc.setDrawColor(41, 65, 148);
  doc.setLineWidth(0.5);
  doc.rect(15, y - 5, w - 30, 48, "S");

  doc.setFontSize(10);
  const infoLeft = [
    ["Student Name", student?.full_name || "—"],
    ["Admission No", student?.admission_no || "—"],
    ["Class", exam.class || student?.class || "—"],
    ["Academic Year", exam.academic_year || "—"],
  ];
  const infoRight = [
    ["Father's Name", student?.father_name || "—"],
    ["Mother's Name", student?.mother_name || "—"],
    ["DOB", student?.dob ? new Date(student.dob).toLocaleDateString("en-IN") : "—"],
    ["Phone", student?.phone || "—"],
  ];

  infoLeft.forEach(([label, value], i) => {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, 20, y + 4 + i * 10);
    doc.setFont("helvetica", "normal");
    doc.text(value, 60, y + 4 + i * 10);
  });
  infoRight.forEach(([label, value], i) => {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, w / 2 + 5, y + 4 + i * 10);
    doc.setFont("helvetica", "normal");
    doc.text(value, w / 2 + 45, y + 4 + i * 10);
  });

  y += 55;

  // Subject table
  const headers = ["S.No", "Subject", "Max Marks", "Passing", "Obtained", "Status"];
  const colWidths = [15, 42, 28, 28, 28, 28];

  let totalObtained = 0;
  let totalMax = 0;
  let anyFail = false;

  const rows = subjectResults.map((r: any, i: number) => {
    totalObtained += Number(r.marks_obtained);
    totalMax += Number(r.max_marks);
    const passed = Number(r.marks_obtained) >= Number(r.passing_marks);
    if (!passed) anyFail = true;
    return [
      String(i + 1),
      r.subject_name,
      String(r.max_marks),
      String(r.passing_marks),
      String(r.marks_obtained),
      passed ? "Pass" : "Fail",
    ];
  });

  const endY = drawTable(doc, headers, rows, y, colWidths, (w - colWidths.reduce((a, b) => a + b, 0)) / 2);

  // Summary
  const overallPct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 100 * 100) / 100 : 0;
  const overallGrade = overallPct >= 90 ? "A+" : overallPct >= 80 ? "A" : overallPct >= 70 ? "B+" : overallPct >= 60 ? "B" : overallPct >= 50 ? "C" : overallPct >= 33 ? "D" : "F";
  const status = anyFail || overallGrade === "F" ? "FAIL" : "PASS";

  let sy = endY + 10;
  doc.setFillColor(41, 65, 148);
  doc.rect(15, sy, w - 30, 28, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(11);
  doc.setFont("helvetica", "bold");
  const summaryItems = [`Total: ${totalObtained}/${totalMax}`, `Percentage: ${overallPct}%`, `Grade: ${overallGrade}`, `Status: ${status}`];
  const spacing = (w - 30) / summaryItems.length;
  summaryItems.forEach((item, i) => {
    doc.text(item, 15 + spacing * i + spacing / 2, sy + 12, { align: "center" });
  });

  sy += 38;
  if (status === "PASS") {
    doc.setTextColor(34, 139, 34);
    doc.setFontSize(16);
    doc.text("PASSED", w / 2, sy, { align: "center" });
  } else {
    doc.setTextColor(220, 20, 60);
    doc.setFontSize(16);
    doc.text("FAILED", w / 2, sy, { align: "center" });
  }

  // Signature lines
  const sigY = doc.internal.pageSize.getHeight() - 30;
  doc.setTextColor(80, 80, 80);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.line(20, sigY, 70, sigY);
  doc.text("Class Teacher", 45, sigY + 5, { align: "center" });
  doc.line(w - 70, sigY, w - 20, sigY);
  doc.text("Principal", w - 45, sigY + 5, { align: "center" });

  doc.setTextColor(120, 120, 120);
  doc.setFontSize(7);
  doc.setFont("helvetica", "italic");
  doc.text("This is a computer-generated document.", w / 2, doc.internal.pageSize.getHeight() - 8, { align: "center" });

  doc.save(`ReportCard_${student?.admission_no}_${exam.name.replace(/\s+/g, "_")}_${exam.academic_year}.pdf`);
};

export const generateReportCardPDF = (student: any, result: any) => {
  const doc = new jsPDF();
  const w = doc.internal.pageSize.getWidth();

  // Header
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("B.S Academy", w / 2, 20, { align: "center" });
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("Jamunia Jagdishpur, W. Champaran, Bihar", w / 2, 27, { align: "center" });

  doc.setLineWidth(0.5);
  doc.line(15, 32, w - 15, 32);

  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text("Report Card", w / 2, 42, { align: "center" });

  // Student Details
  const y = 55;
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  const details = [
    ["Student Name", student?.full_name || "—"],
    ["Admission No", student?.admission_no || "—"],
    ["Class", student?.class || "—"],
    ["Father's Name", student?.father_name || "—"],
    ["Session", result.session],
  ];
  details.forEach(([label, value], i) => {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, 20, y + i * 8);
    doc.setFont("helvetica", "normal");
    doc.text(value, 70, y + i * 8);
  });

  // Results table
  const tableY = y + details.length * 8 + 10;
  doc.setFont("helvetica", "bold");
  doc.text("Total Marks", 20, tableY);
  doc.text(String(result.total_weightage), 100, tableY);
  doc.text("Obtained Marks", 20, tableY + 8);
  doc.text(String(result.total_obtained_marks), 100, tableY + 8);
  doc.text("Percentage", 20, tableY + 16);
  doc.text(`${result.percentage}%`, 100, tableY + 16);
  doc.text("Grade", 20, tableY + 24);
  doc.text(result.grade || "—", 100, tableY + 24);
  doc.text("Status", 20, tableY + 32);
  doc.text(result.grade === "Fail" ? "FAIL" : "PASS", 100, tableY + 32);

  doc.line(15, tableY + 38, w - 15, tableY + 38);

  doc.setFontSize(8);
  doc.setFont("helvetica", "italic");
  doc.text("This is a computer-generated document.", w / 2, tableY + 46, { align: "center" });

  doc.save(`ReportCard_${student?.admission_no}_${result.session}.pdf`);
};

export const generateFeeReceiptPDF = (student: any, payment: any, printMode = false) => {
  const doc = new jsPDF();
  const w = doc.internal.pageSize.getWidth();

  // Header background
  doc.setFillColor(41, 65, 148);
  doc.rect(0, 0, w, 38, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(18);
  doc.setFont("helvetica", "bold");
  doc.text("B.S Academy", w / 2, 16, { align: "center" });
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text("Jamunia Jagdishpur, W. Champaran, Bihar", w / 2, 23, { align: "center" });
  doc.setFontSize(13);
  doc.setFont("helvetica", "bold");
  doc.text("FEE RECEIPT", w / 2, 33, { align: "center" });

  // Receipt info box
  doc.setTextColor(30, 30, 30);
  let y = 48;
  doc.setDrawColor(41, 65, 148);
  doc.setLineWidth(0.5);
  doc.rect(15, y - 5, w - 30, 58, "S");

  doc.setFontSize(10);
  const infoLeft = [
    ["Receipt No", payment.receipt_number],
    ["Student Name", student?.full_name || payment.student_name],
    ["Admission No", student?.admission_no || payment.student_admission_no],
    ["Class", payment.class],
  ];
  const infoRight = [
    ["Fee Type", payment.fee_type],
    ["Payment Month", payment.payment_month || "—"],
    ["Payment Mode", payment.payment_mode],
    ["Payment Date", new Date(payment.payment_date).toLocaleDateString("en-IN")],
  ];

  infoLeft.forEach(([label, value], i) => {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, 20, y + 4 + i * 11);
    doc.setFont("helvetica", "normal");
    doc.text(String(value), 60, y + 4 + i * 11);
  });
  infoRight.forEach(([label, value], i) => {
    doc.setFont("helvetica", "bold");
    doc.text(`${label}:`, w / 2 + 5, y + 4 + i * 11);
    doc.setFont("helvetica", "normal");
    doc.text(String(value), w / 2 + 45, y + 4 + i * 11);
  });

  // Amount box
  y += 68;
  doc.setFillColor(41, 65, 148);
  doc.rect(15, y, w - 30, 22, "F");
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.setFont("helvetica", "bold");
  doc.text(`Amount Paid: Rs. ${Number(payment.amount_paid).toLocaleString("en-IN")}/-`, w / 2, y + 14, { align: "center" });

  // Remarks
  if (payment.remarks) {
    y += 32;
    doc.setTextColor(80, 80, 80);
    doc.setFontSize(9);
    doc.setFont("helvetica", "italic");
    doc.text(`Remarks: ${payment.remarks}`, 20, y);
  }

  // Signature lines
  const sigY = doc.internal.pageSize.getHeight() - 35;
  doc.setTextColor(80, 80, 80);
  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.line(20, sigY, 70, sigY);
  doc.text("Accountant", 45, sigY + 5, { align: "center" });
  doc.line(w - 70, sigY, w - 20, sigY);
  doc.text("Principal", w - 45, sigY + 5, { align: "center" });

  // Footer
  doc.setTextColor(120, 120, 120);
  doc.setFontSize(7);
  doc.setFont("helvetica", "italic");
  doc.text("This is a computer-generated receipt. No signature required.", w / 2, doc.internal.pageSize.getHeight() - 10, { align: "center" });

  if (printMode) {
    doc.autoPrint();
    window.open(doc.output("bloburl"), "_blank");
  } else {
    doc.save(`Receipt_${payment.receipt_number}.pdf`);
  }
};
