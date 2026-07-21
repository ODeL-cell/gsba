import * as XLSX from "xlsx";
import { StandardizedRow, KPISummary, RankingItem } from "../types";

export function exportToExcel(
  masterDataset: StandardizedRow[],
  kpis: KPISummary,
  schools: RankingItem[],
  departments: RankingItem[]
) {
  // Create workbook
  const wb = XLSX.utils.book_new();

  // Sheet 1: Consolidated Master Dataset
  const masterRows = masterDataset.map((row) => ({
    Semester: row.semester.replace("_", " "),
    School: row.school,
    Department: row.department,
    Programme: row.programme,
    "Unit Code/Name": row.unit,
    Lecturer: row.lecturer || "Not Assigned",
    "Students Enrolled": row.students,
    "Sessions Scheduled": row.scheduled,
    "Sessions Conducted": row.conducted,
    "Sessions Uploaded": row.uploaded,
    "Attendance Rate (%)": Math.round(row.attendance * 100),
    "Virtual Class Link": row.virtualLink || "None",
    "Attendance Status": row.attendanceComplete,
  }));
  const wsMaster = XLSX.utils.json_to_sheet(masterRows);
  XLSX.utils.book_append_sheet(wb, wsMaster, "Master Consolidated Data");

  // Sheet 2: KPI & Compliance Summaries
  const kpiRows = [
    { Indicator: "Total Schools", Value: kpis.totalSchools },
    { Indicator: "Total Departments", Value: kpis.totalDepartments },
    { Indicator: "Total Programmes", Value: kpis.totalProgrammes },
    { Indicator: "Total Units", Value: kpis.totalUnits },
    { Indicator: "Total Lecturers Assigned", Value: kpis.totalLecturers },
    { Indicator: "Total Students Enrolled", Value: kpis.totalStudents },
    { Indicator: "Total Sessions Scheduled", Value: kpis.totalScheduled },
    { Indicator: "Total Sessions Conducted", Value: kpis.totalConducted },
    { Indicator: "Total Sessions Uploaded", Value: kpis.totalUploaded },
    { Indicator: "Recording Upload Compliance (%)", Value: `${Math.round(kpis.uploadCompliance)}%` },
    { Indicator: "Outstanding Video Uploads", Value: kpis.outstandingUploads },
    { Indicator: "Average Student Attendance (%)", Value: `${Math.round(kpis.avgAttendance)}%` },
    { Indicator: "Virtual Link Compliance (%)", Value: `${Math.round(kpis.virtualLinkCompliance)}%` },
    { Indicator: "Attendance Completion Rate (%)", Value: `${Math.round(kpis.attendanceCompletionRate)}%` },
  ];
  const wsKpis = XLSX.utils.json_to_sheet(kpiRows);
  XLSX.utils.book_append_sheet(wb, wsKpis, "Institutional KPIs");

  // Sheet 3: School Performance Leaderboard
  const schoolRows = schools.map((s, idx) => ({
    Rank: idx + 1,
    School: s.name,
    "Active Units": s.unitsCount,
    "Students Enrolled": s.studentsEnrolled,
    "Average Attendance (%)": Math.round(s.attendanceRate),
    "Recording Uploads (%)": Math.round(s.uploadCompliance),
    "Virtual Link Readiness (%)": Math.round(s.virtualLinkCompliance),
    "Weighted Performance Score": Math.round(s.score),
  }));
  const wsSchools = XLSX.utils.json_to_sheet(schoolRows);
  XLSX.utils.book_append_sheet(wb, wsSchools, "School Rankings");

  // Write and Save
  XLSX.writeFile(wb, "Automated_Business_Analytics_Workbook.xlsx");
}
