import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

// Initialize Gemini SDK with custom User-Agent as requested in the guide
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      "User-Agent": "aistudio-build",
    },
  },
});

interface StandardizedRow {
  school: string;
  department: string;
  programme: string;
  unit: string;
  lecturer: string;
  students: number;
  scheduled: number;
  conducted: number;
  uploaded: number;
  attendance: number;
  virtualLink: string;
  attendanceComplete: string;
  semester: string;
  raw?: any;
}

// Highly detailed sample data representing University Institutional Monitoring
const SAMPLE_SHEETS: { [sheetName: string]: any[][] } = {
  "2025_Semester1": [
    [
      "School Name",
      "Department Name",
      "Programme Title",
      "Unit Code & Name",
      "Lecturer Name",
      "Students Enrolled",
      "Sessions Scheduled",
      "Sessions Conducted",
      "Sessions Uploaded",
      "Attendance Rate",
      "Virtual Class Link",
      "Attendance Completion Status",
    ],
    [
      "School of Computing",
      "Information Technology",
      "BSc in Information Technology",
      "SIT 311: Database Systems II",
      "Dr. Jane Smith",
      "120",
      "14",
      "14",
      "14",
      "0.88",
      "https://meet.google.com/abc-defg-hij",
      "Complete",
    ],
    [
      "School of Computing",
      "Computer Science",
      "BSc in Computer Science",
      "SCS 312: Artificial Intelligence",
      "Prof. Alan Brown",
      "85",
      "14",
      "12",
      "10",
      "0.72",
      "https://zoom.us/j/12345",
      "Incomplete",
    ],
    [
      "School of Engineering",
      "Electrical Engineering",
      "BEng in Electrical Engineering",
      "SEE 313: Circuit Analysis II",
      "Dr. Emily Taylor",
      "45",
      "14",
      "13",
      "11",
      "0.91",
      "",
      "Complete",
    ],
    [
      "School of Business",
      "Business Administration",
      "MBA",
      "SBA 314: Strategic Management",
      "Mr. David Wilson",
      "110",
      "14",
      "14",
      "14",
      "0.82",
      "https://meet.google.com/xyz-uvw-rst",
      "Complete",
    ],
    [
      "School of Science",
      "Mathematics",
      "BSc in Actuarial Science",
      "SMA 315: Probability Theory",
      "Prof. Sarah Jenkins",
      "65",
      "14",
      "14",
      "13",
      "0.85",
      "https://meet.google.com/sci-math-prob",
      "Complete",
    ],
    [
      "School of Science",
      "Physics",
      "BSc in Physics",
      "SPH 316: Quantum Mechanics I",
      "", // Missing lecturer to trigger risk
      "30",
      "14",
      "10",
      "8",
      "0.78",
      "",
      "Complete",
    ],
    [
      "School of Business",
      "Accounting & Finance",
      "BCom in Finance",
      "SAF 317: Corporate Finance",
      "Dr. James Carter",
      "150",
      "14",
      "14",
      "12",
      "0.65",
      "https://zoom.us/j/corporate-fin",
      "Incomplete",
    ],
  ],
  "2025_Semester2": [
    [
      "School Name",
      "Department Name",
      "Programme Title",
      "Unit Code & Name",
      "Lecturer Name",
      "Students Enrolled",
      "Sessions Scheduled",
      "Sessions Conducted",
      "Sessions Uploaded",
      "Attendance Rate",
      "Virtual Class Link",
      "Attendance Completion Status",
    ],
    [
      "School of Computing",
      "Information Technology",
      "BSc in Information Technology",
      "SIT 321: Web Development II",
      "Dr. Jane Smith",
      "125",
      "14",
      "14",
      "14",
      "0.91",
      "https://meet.google.com/abc-web-dev",
      "Complete",
    ],
    [
      "School of Computing",
      "Computer Science",
      "BSc in Computer Science",
      "SCS 322: Distributed Systems",
      "Prof. Alan Brown",
      "90",
      "14",
      "13",
      "12",
      "0.78",
      "https://zoom.us/j/dist-systems",
      "Complete",
    ],
    [
      "School of Engineering",
      "Electrical Engineering",
      "BEng in Electrical Engineering",
      "SEE 323: Digital Signal Processing",
      "Dr. Emily Taylor",
      "48",
      "14",
      "14",
      "14",
      "0.93",
      "https://meet.google.com/eng-dsp-2",
      "Complete",
    ],
    [
      "School of Business",
      "Business Administration",
      "MBA",
      "SBA 324: Leadership & Ethics",
      "Mr. David Wilson",
      "115",
      "14",
      "14",
      "14",
      "0.86",
      "https://meet.google.com/xyz-leadership",
      "Complete",
    ],
    [
      "School of Science",
      "Mathematics",
      "BSc in Actuarial Science",
      "SMA 325: Financial Mathematics",
      "Prof. Sarah Jenkins",
      "70",
      "14",
      "14",
      "14",
      "0.89",
      "https://meet.google.com/sci-fin-math",
      "Complete",
    ],
    [
      "School of Science",
      "Physics",
      "BSc in Physics",
      "SPH 326: Solid State Physics",
      "Dr. Michael Green",
      "32",
      "14",
      "11",
      "9",
      "0.81",
      "",
      "Complete",
    ],
    [
      "School of Business",
      "Accounting & Finance",
      "BCom in Finance",
      "SAF 327: Investment Analysis",
      "Dr. James Carter",
      "155",
      "14",
      "14",
      "14",
      "0.75",
      "https://zoom.us/j/invest-anal",
      "Complete",
    ],
  ],
  "2026_Semester1": [
    [
      "School Name",
      "Department Name",
      "Programme Title",
      "Unit Code & Name",
      "Lecturer Name",
      "Students Enrolled",
      "Sessions Scheduled",
      "Sessions Conducted",
      "Sessions Uploaded",
      "Attendance Rate",
      "Virtual Class Link",
      "Attendance Completion Status",
    ],
    [
      "School of Computing",
      "Information Technology",
      "BSc in Information Technology",
      "SIT 411: Cloud Computing",
      "Dr. Jane Smith",
      "135",
      "14",
      "14",
      "14",
      "0.94",
      "https://meet.google.com/abc-cloud",
      "Complete",
    ],
    [
      "School of Computing",
      "Computer Science",
      "BSc in Computer Science",
      "SCS 412: Machine Learning",
      "Prof. Alan Brown",
      "98",
      "14",
      "14",
      "14",
      "0.84",
      "https://zoom.us/j/cs-ml",
      "Complete",
    ],
    [
      "School of Engineering",
      "Electrical Engineering",
      "BEng in Electrical Engineering",
      "SEE 413: Power Systems II",
      "Dr. Emily Taylor",
      "52",
      "14",
      "14",
      "14",
      "0.95",
      "https://meet.google.com/eng-power",
      "Complete",
    ],
    [
      "School of Business",
      "Business Administration",
      "MBA",
      "SBA 414: International Business",
      "Mr. David Wilson",
      "120",
      "14",
      "14",
      "14",
      "0.90",
      "https://meet.google.com/xyz-intl-bus",
      "Complete",
    ],
    [
      "School of Science",
      "Mathematics",
      "BSc in Actuarial Science",
      "SMA 415: Survival Models",
      "Prof. Sarah Jenkins",
      "75",
      "14",
      "14",
      "14",
      "0.91",
      "https://meet.google.com/sci-survival",
      "Complete",
    ],
    [
      "School of Science",
      "Physics",
      "BSc in Physics",
      "SPH 416: Electrodynamics",
      "Dr. Michael Green",
      "35",
      "14",
      "13",
      "12",
      "0.85",
      "https://meet.google.com/phys-electro",
      "Complete",
    ],
    [
      "School of Business",
      "Accounting & Finance",
      "BCom in Finance",
      "SAF 417: Financial Modeling",
      "Dr. James Carter",
      "162",
      "14",
      "14",
      "13",
      "0.82",
      "https://zoom.us/j/fin-model",
      "Complete",
    ],
  ],
};

// Dynamic columns standardization
function standardizeRows(sheetName: string, rows: any[][]): StandardizedRow[] {
  if (!rows || rows.length <= 1) return [];

  const headers = rows[0].map((h) => String(h).trim().toLowerCase());

  // Match column indices based on keyword matching (standardizing inconsistent layouts)
  const getIndex = (keywords: RegExp[]) => {
    return headers.findIndex((h) => keywords.some((kw) => kw.test(h)));
  };

  const schoolIdx = getIndex([/school/i, /faculty/i, /college/i, /inst/i]);
  const deptIdx = getIndex([/dept/i, /department/i]);
  const progIdx = getIndex([/prog/i, /programme/i, /program/i]);
  const unitIdx = getIndex([/unit/i, /subject/i, /course/i, /code/i]);
  const lectIdx = getIndex([/lecturer/i, /instructor/i, /teacher/i, /staff/i, /name/i]);
  const studIdx = getIndex([/student/i, /enrol/i, /size/i, /count/i]);
  const schedIdx = getIndex([/sched/i, /plan/i, /planned/i, /scheduled/i]);
  const condIdx = getIndex([/cond/i, /conducted/i, /held/i]);
  const uploadIdx = getIndex([/upload/i, /uploaded/i, /record/i]);
  const attIdx = getIndex([/att/i, /attendance/i, /present/i]);
  const linkIdx = getIndex([/link/i, /virtual/i, /url/i, /zoom/i, /meet/i]);
  const compIdx = getIndex([/complete/i, /status/i, /attendance record/i, /register/i]);

  const result: StandardizedRow[] = [];

  for (let i = 1; i < rows.length; i++) {
    const r = rows[i];
    // Filter completely empty rows
    if (!r || r.every((cell) => cell === null || cell === undefined || String(cell).trim() === "")) {
      continue;
    }

    const school = schoolIdx !== -1 && r[schoolIdx] !== undefined ? String(r[schoolIdx]).trim() : "Unknown School";
    const department = deptIdx !== -1 && r[deptIdx] !== undefined ? String(r[deptIdx]).trim() : "Unknown Department";
    const programme = progIdx !== -1 && r[progIdx] !== undefined ? String(r[progIdx]).trim() : "Unknown Programme";
    const unit = unitIdx !== -1 && r[unitIdx] !== undefined ? String(r[unitIdx]).trim() : "Unknown Unit";
    const lecturer = lectIdx !== -1 && r[lectIdx] !== undefined ? String(r[lectIdx]).trim() : "";
    
    // Parse numeric/float values safely
    const parseNum = (val: any, def: number) => {
      if (val === undefined || val === null || String(val).trim() === "") return def;
      const num = Number(String(val).replace(/[^\d.-]/g, ""));
      return isNaN(num) ? def : num;
    };

    const students = studIdx !== -1 ? parseNum(r[studIdx], 0) : 0;
    const scheduled = schedIdx !== -1 ? parseNum(r[schedIdx], 0) : 14; // Default standard scheduled
    const conducted = condIdx !== -1 ? parseNum(r[condIdx], 0) : 0;
    const uploaded = uploadIdx !== -1 ? parseNum(r[uploadIdx], 0) : 0;
    
    // Attendance rate parsing (percentages e.g. "85%" or decimals "0.85")
    let attendance = 0;
    if (attIdx !== -1 && r[attIdx] !== undefined && String(r[attIdx]).trim() !== "") {
      const rawAtt = String(r[attIdx]).trim();
      if (rawAtt.includes("%")) {
        attendance = parseNum(rawAtt, 0) / 100;
      } else {
        attendance = parseNum(rawAtt, 0);
        if (attendance > 1 && attendance <= 100) attendance = attendance / 100;
      }
    }

    const virtualLink = linkIdx !== -1 && r[linkIdx] !== undefined ? String(r[linkIdx]).trim() : "";
    const attendanceComplete = compIdx !== -1 && r[compIdx] !== undefined ? String(r[compIdx]).trim() : "Unknown";

    result.push({
      school,
      department,
      programme,
      unit,
      lecturer,
      students,
      scheduled,
      conducted,
      uploaded,
      attendance,
      virtualLink,
      attendanceComplete,
      semester: sheetName,
      raw: r,
    });
  }

  return result;
}

// Calculate institutional analytics metrics
function analyzeData(allData: StandardizedRow[]) {
  if (!allData || allData.length === 0) {
    return {
      kpis: {
        totalSchools: 0,
        totalDepartments: 0,
        totalProgrammes: 0,
        totalUnits: 0,
        totalLecturers: 0,
        totalStudents: 0,
        totalScheduled: 0,
        totalConducted: 0,
        totalUploaded: 0,
        uploadCompliance: 0,
        outstandingUploads: 0,
        avgAttendance: 0,
        virtualLinkCompliance: 0,
        attendanceCompletionRate: 0,
      },
      rankings: { schools: [], depts: [], progs: [], lecturers: [], units: [] },
      trends: [],
      risks: [],
    };
  }

  // Unique sets for counting
  const schoolsSet = new Set<string>();
  const deptsSet = new Set<string>();
  const progsSet = new Set<string>();
  const unitsSet = new Set<string>();
  const lecturersSet = new Set<string>();

  let totalScheduled = 0;
  let totalConducted = 0;
  let totalUploaded = 0;
  let attendanceCompleteCount = 0;

  // Track unique record signatures to detect duplicates
  const seenSignatures = new Set<string>();

  // Risk Audit Lists
  const risks: any[] = [];

  // Per-unit accumulators: keyed by "semester|unit" so each unit offering is counted once.
  // Students enrolled, virtual link presence, and attendance rate are properties of a
  // unit — they must not be double-counted across multiple rows for the same unit.
  const unitMap = new Map<string, { students: number; hasLink: boolean; attendance: number; hasAttendance: boolean }>();

  allData.forEach((row) => {
    schoolsSet.add(row.school);
    deptsSet.add(row.department);
    progsSet.add(row.programme);
    unitsSet.add(row.unit);
    if (row.lecturer) lecturersSet.add(row.lecturer);

    totalScheduled += row.scheduled;
    totalConducted += row.conducted;
    totalUploaded += row.uploaded;

    // Duplicate detection — same unit+lecturer in the same semester
    const sig = `${row.semester}|${row.school}|${row.department}|${row.unit}|${row.lecturer}`;
    if (seenSignatures.has(sig)) {
      risks.push({
        type: "Duplicate Entry",
        severity: "Low",
        item: `${row.unit} in ${row.semester}`,
        description: `Duplicate entry found for unit "${row.unit}" under department "${row.department}".`,
        school: row.school,
        semester: row.semester,
      });
    } else {
      seenSignatures.add(sig);
    }

    // Accumulate per-unit metrics (semester|unit is the unique key for one offering)
    const unitKey = `${row.semester}|${row.unit}`;
    if (!unitMap.has(unitKey)) {
      unitMap.set(unitKey, {
        students: row.students,
        hasLink: !!(row.virtualLink && row.virtualLink.startsWith("http")),
        attendance: row.attendance,
        hasAttendance: row.attendance > 0,
      });
    } else {
      // If the same unit appears more than once in a semester (e.g. multiple lecturer rows),
      // keep the highest student count and prefer a row that has a link / attendance value.
      const existing = unitMap.get(unitKey)!;
      if (row.students > existing.students) existing.students = row.students;
      if (!existing.hasLink && row.virtualLink && row.virtualLink.startsWith("http")) existing.hasLink = true;
      if (!existing.hasAttendance && row.attendance > 0) {
        existing.attendance = row.attendance;
        existing.hasAttendance = true;
      }
    }

    // Risk: missing virtual link
    if (!row.virtualLink || !row.virtualLink.startsWith("http")) {
      risks.push({
        type: "Missing Virtual Link",
        severity: "Medium",
        item: row.unit,
        description: `No active virtual class url configured for unit "${row.unit}".`,
        school: row.school,
        semester: row.semester,
      });
    }

    // Attendance registry status
    if (String(row.attendanceComplete).toLowerCase() === "complete" || String(row.attendanceComplete).toLowerCase() === "yes") {
      attendanceCompleteCount++;
    } else {
      risks.push({
        type: "Incomplete Attendance Record",
        severity: "Medium",
        item: row.unit,
        description: `Attendance registry incomplete or missing for unit "${row.unit}".`,
        school: row.school,
        semester: row.semester,
      });
    }

    // Outstanding uploads (Conducted but not uploaded)
    const outstanding = Math.max(0, row.conducted - row.uploaded);
    if (outstanding > 0) {
      risks.push({
        type: "Outstanding Session Upload",
        severity: "High",
        item: row.unit,
        description: `${outstanding} conducted lectures have outstanding media uploads for unit "${row.unit}".`,
        school: row.school,
        semester: row.semester,
      });
    }

    // Missing lecturer check
    if (!row.lecturer) {
      risks.push({
        type: "Missing Lecturer Information",
        severity: "High",
        item: row.unit,
        description: `No lecturer assigned or recorded for active unit "${row.unit}".`,
        school: row.school,
        semester: row.semester,
      });
    }

    // Missing students count check
    if (row.students === 0) {
      risks.push({
        type: "Zero Students Enrolled",
        severity: "Medium",
        item: row.unit,
        description: `Zero students recorded or enrolled in active unit "${row.unit}".`,
        school: row.school,
        semester: row.semester,
      });
    }
  });

  // Derive KPI totals from the deduplicated per-unit map
  const unitEntries = Array.from(unitMap.values());
  const totalStudents = unitEntries.reduce((sum, u) => sum + u.students, 0);
  const virtualLinkCount = unitEntries.filter(u => u.hasLink).length;
  const attendanceEntries = unitEntries.filter(u => u.hasAttendance);
  const attendanceSum = attendanceEntries.reduce((sum, u) => sum + u.attendance, 0);
  const attendanceCount = attendanceEntries.length;

  const uploadCompliance = totalConducted > 0 ? (totalUploaded / totalConducted) * 100 : 0;
  const outstandingUploads = Math.max(0, totalConducted - totalUploaded);
  const avgAttendance = attendanceCount > 0 ? (attendanceSum / attendanceCount) * 100 : 0;
  const virtualLinkCompliance = unitMap.size > 0 ? (virtualLinkCount / unitMap.size) * 100 : 0;
  const attendanceCompletionRate = allData.length > 0 ? (attendanceCompleteCount / allData.length) * 100 : 0;

  // Rankings construction
  const mapRankings = (groupByKey: keyof StandardizedRow) => {
    const groups: { [key: string]: { units: number; students: number; scheduled: number; conducted: number; uploaded: number; attSum: number; attCount: number; virtualLink: number; attendanceComp: number } } = {};
    allData.forEach((row) => {
      const val = String(row[groupByKey] || "Unknown");
      if (!groups[val]) {
        groups[val] = { units: 0, students: 0, scheduled: 0, conducted: 0, uploaded: 0, attSum: 0, attCount: 0, virtualLink: 0, attendanceComp: 0 };
      }
      groups[val].units++;
      groups[val].students += row.students;
      groups[val].scheduled += row.scheduled;
      groups[val].conducted += row.conducted;
      groups[val].uploaded += row.uploaded;
      if (row.attendance > 0) {
        groups[val].attSum += row.attendance;
        groups[val].attCount++;
      }
      if (row.virtualLink && row.virtualLink.startsWith("http")) groups[val].virtualLink++;
      if (String(row.attendanceComplete).toLowerCase() === "complete" || String(row.attendanceComplete).toLowerCase() === "yes") groups[val].attendanceComp++;
    });

    return Object.keys(groups).map((key) => {
      const g = groups[key];
      const compliance = g.conducted > 0 ? (g.uploaded / g.conducted) * 100 : 0;
      const attRate = g.attCount > 0 ? (g.attSum / g.attCount) * 100 : 0;
      const linkCompliance = (g.virtualLink / g.units) * 100;
      const attCompletion = (g.attendanceComp / g.units) * 100;
      // Overal composite score for ranking (equal weights: attendance, session compliance, link compliance)
      const score = (attRate + compliance + linkCompliance) / 3;

      return {
        name: key,
        unitsCount: g.units,
        studentsEnrolled: g.students,
        scheduled: g.scheduled,
        conducted: g.conducted,
        uploaded: g.uploaded,
        attendanceRate: attRate,
        uploadCompliance: compliance,
        virtualLinkCompliance: linkCompliance,
        attendanceCompletionRate: attCompletion,
        score,
      };
    }).sort((a, b) => b.score - a.score);
  };

  const schoolRankings = mapRankings("school");
  const deptRankings = mapRankings("department");
  const progRankings = mapRankings("programme");
  const lecturerRankings = mapRankings("lecturer").filter(r => r.name !== "");
  const unitRankings = mapRankings("unit");

  // Semester trends
  const semesters = Array.from(new Set(allData.map((d) => d.semester))).sort();
  const trends = semesters.map((sem) => {
    const semData = allData.filter((d) => d.semester === sem);
    const sScheduled = semData.reduce((acc, r) => acc + r.scheduled, 0);
    const sConducted = semData.reduce((acc, r) => acc + r.conducted, 0);
    const sUploaded = semData.reduce((acc, r) => acc + r.uploaded, 0);
    const sStudents = semData.reduce((acc, r) => acc + r.students, 0);
    const sAttData = semData.filter((r) => r.attendance > 0);
    const sAttRate = sAttData.length > 0 ? (sAttData.reduce((acc, r) => acc + r.attendance, 0) / sAttData.length) * 100 : 0;
    const sCompliance = sConducted > 0 ? (sUploaded / sConducted) * 100 : 0;

    return {
      semester: sem,
      students: sStudents,
      scheduled: sScheduled,
      conducted: sConducted,
      uploaded: sUploaded,
      attendanceRate: sAttRate,
      uploadCompliance: sCompliance,
    };
  });

  return {
    kpis: {
      totalSchools: schoolsSet.size,
      totalDepartments: deptsSet.size,
      totalProgrammes: progsSet.size,
      totalUnits: unitsSet.size,
      totalLecturers: lecturersSet.size,
      totalStudents: totalStudents,
      totalScheduled,
      totalConducted,
      totalUploaded,
      uploadCompliance,
      outstandingUploads,
      avgAttendance,
      virtualLinkCompliance,
      attendanceCompletionRate,
    },
    rankings: {
      schools: schoolRankings,
      departments: deptRankings,
      programmes: progRankings,
      lecturers: lecturerRankings,
      units: unitRankings,
    },
    trends,
    risks,
  };
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // API 1: Fetch and analyze Google Sheets data (supports both OAuth token and default sample)
  app.post("/api/sheets/fetch", async (req, res) => {
    const { spreadsheetUrl, accessToken } = req.body;
    let spreadsheetId = "1CKHos7NgX5K7-ILbrgdV3p9Sw7RuW4xj"; // default sheet from user prompt

    if (spreadsheetUrl) {
      const match = spreadsheetUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
      if (match) {
        spreadsheetId = match[1];
      } else {
        spreadsheetId = spreadsheetUrl;
      }
    }

    try {
      if (accessToken) {
        console.log(`Fetching spreadsheet metadata for ${spreadsheetId} using OAuth token...`);
        // Step A: Get sheets metadata
        const metaRes = await fetch(
          `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}`,
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
            },
          }
        );

        if (!metaRes.ok) {
          const errMsg = await metaRes.text();
          throw new Error(`Google API Metadata error: ${metaRes.status} - ${errMsg}`);
        }

        const metadata: any = await metaRes.json();
        const sheetTitles = metadata.sheets.map((s: any) => s.properties.title);
        console.log(`Found worksheets: ${sheetTitles.join(", ")}`);

        // Step B: Fetch each sheet's values
        let consolidatedData: StandardizedRow[] = [];
        const rawSheetsPayload: { [title: string]: any[][] } = {};

        for (const title of sheetTitles) {
          const valuesRes = await fetch(
            `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(title)}`,
            {
              headers: {
                Authorization: `Bearer ${accessToken}`,
              },
            }
          );

          if (valuesRes.ok) {
            const valData: any = await valuesRes.json();
            if (valData.values && valData.values.length > 0) {
              rawSheetsPayload[title] = valData.values;
              const stdRows = standardizeRows(title, valData.values);
              consolidatedData = consolidatedData.concat(stdRows);
            }
          }
        }

        const analysis = analyzeData(consolidatedData);
        return res.json({
          source: "Google Sheets API",
          spreadsheetName: metadata.properties.title || "Selected Workbook",
          worksheets: sheetTitles,
          analysis,
          masterDataset: consolidatedData,
          rawSheets: rawSheetsPayload,
        });
      } else {
        // No Access Token: Fallback to high-fidelity default university monitoring workbook
        console.log("No token provided. Serving high-fidelity default workbook analytics...");
        let consolidatedData: StandardizedRow[] = [];
        const sheetTitles = Object.keys(SAMPLE_SHEETS);
        
        sheetTitles.forEach((title) => {
          const stdRows = standardizeRows(title, SAMPLE_SHEETS[title]);
          consolidatedData = consolidatedData.concat(stdRows);
        });

        const analysis = analyzeData(consolidatedData);
        return res.json({
          source: "Demo High-Fidelity Dataset (Authentication Optional)",
          spreadsheetName: "Institutional Academic & Online Attendance Monitor",
          worksheets: sheetTitles,
          analysis,
          masterDataset: consolidatedData,
          rawSheets: SAMPLE_SHEETS,
        });
      }
    } catch (error: any) {
      console.error("Sheets fetch error:", error);
      return res.status(500).json({
        error: error.message || "An error occurred while connecting to Google Sheets.",
      });
    }
  });

  // API 2: AI Automated Executive Summary, Key Findings and Recommendations generator using @google/genai
  app.post("/api/reports/generate", async (req, res) => {
    const { kpis, rankings, trends, risks } = req.body;

    // Rich programmatic executive management report fallback
    const generateAnalyticalFallbackReport = (k: any, r: any, t: any[], rsk: any[]) => {
      const topSchoolsMarkdown = r.schools && r.schools.length > 0
        ? r.schools.slice(0, 3).map((s: any, idx: number) => `* **Rank #${idx + 1}: ${s.name}**
  * Composite Compliance Score: **${Math.round(s.score)}%**
  * Student Attendance Rate: **${s.attendanceRate.toFixed(1)}%**
  * Video Upload Compliance: **${s.uploadCompliance.toFixed(1)}%**
  * Virtual Classroom Link Rate: **${s.virtualLinkCompliance.toFixed(1)}%**`).join("\n\n")
        : "*No comparative school rankings available for the selected parameters.*";

      const trendsMarkdown = t && t.length > 0
        ? t.map((tr: any) => `* **${tr.semester.replace("_", " ")}**
  * Total Enrollment Size: **${(tr.students || 0).toLocaleString()} student-units**
  * Scheduled/Conducted Sessions: **${tr.scheduled} scheduled / ${tr.conducted} conducted**
  * Recording Upload Compliance: **${tr.uploadCompliance.toFixed(1)}%**
  * Student Attendance Rate: **${tr.attendanceRate.toFixed(1)}%**`).join("\n\n")
        : "*No chronological semester trend logs available in active worksheets.*";

      const outstandingRisks = rsk ? rsk.filter((ri: any) => ri.type === "Outstanding Session Upload") : [];
      const missingLecturerRisks = rsk ? rsk.filter((ri: any) => ri.type === "Missing Lecturer Information") : [];
      const missingLinkRisks = rsk ? rsk.filter((ri: any) => ri.type === "Missing Virtual Link") : [];
      const incompleteAttRisks = rsk ? rsk.filter((ri: any) => ri.type === "Incomplete Attendance Record") : [];
      const duplicateRisks = rsk ? rsk.filter((ri: any) => ri.type === "Duplicate Entry") : [];

      const risksMarkdown = `
* **Outstanding Session Uploads (${outstandingRisks.length} flagged):** ${
        outstandingRisks.length > 0
          ? outstandingRisks.slice(0, 3).map((ri: any) => `Unit \`${ri.item}\` under \`${ri.school}\` has sessions conducted but not uploaded to the student portal`).join("; ")
          : "No active lecture recording backlogs found."
      }.
* **Missing Lecturer Assignments (${missingLecturerRisks.length} flagged):** ${
        missingLecturerRisks.length > 0
          ? missingLecturerRisks.slice(0, 3).map((ri: any) => `Active unit \`${ri.item}\` has no lecturer assigned`).join("; ")
          : "All classes have registered faculty assigned."
      }.
* **Virtual Delivery Link Availability (${missingLinkRisks.length} flagged):** ${
        missingLinkRisks.length > 0
          ? missingLinkRisks.slice(0, 3).map((ri: any) => `Course \`${ri.item}\` in \`${ri.school}\` lacks an online class link`).join("; ")
          : "Full compliance for active online session links achieved."
      }.
* **Unfinalized Attendance Registries (${incompleteAttRisks.length} flagged):** ${
        incompleteAttRisks.length > 0
          ? incompleteAttRisks.slice(0, 3).map((ri: any) => `Registry unsubmitted for course \`${ri.item}\` in semester \`${ri.semester}\``).join("; ")
          : "All attendance registers have been successfully closed and submitted."
      }.
* **Duplicate Record Signatures (${duplicateRisks.length} flagged):** ${
        duplicateRisks.length > 0
          ? duplicateRisks.slice(0, 3).map((ri: any) => `Duplicate entry pattern identified for unit \`${ri.item}\``).join("; ")
          : "Zero duplicate worksheet rows detected in raw ingestion logs."
      }.
`;

      return `## INSTITUTIONAL ACADEMIC OPERATIONS & COMPLIANCE REPORT
*Generated via Enterprise Analytics Heuristics Engine*

### 1. Executive Summary
This executive audit report provides a formal, data-driven diagnostic of academic operations, digital compliance, and student engagement patterns across all active worksheets. 

Analyzing the active institutional ledger reveals a footprint encompassing **${k.totalSchools} Academic Schools**, **${k.totalDepartments} Departments**, and **${k.totalProgrammes} Active Programmes**, serving a total enrolled student base of **${(k.totalStudents || 0).toLocaleString()}** across **${k.totalUnits} registered units**.

The institution currently exhibits a consolidated session upload compliance rate of **${k.uploadCompliance.toFixed(1)}%**, with **${k.totalUploaded} of ${k.totalConducted} conducted lectures** successfully recorded and uploaded to the digital archives. This leaves a critical gap of **${k.outstandingUploads} sessions** with outstanding media uploads. Student classroom engagement, measured via attendance register tracking, averages **${k.avgAttendance.toFixed(1)}%**. 

While specific high-performing divisions demonstrate exceptional adherence to institutional standards, systemic gaps in virtual class readiness (**${k.virtualLinkCompliance.toFixed(1)}%** link configuration rate) and attendance tracking completion (**${k.attendanceCompletionRate.toFixed(1)}%**) present measurable risk to operational transparency and educational audit trails.

---

### 2. Key Findings & Divisional Benchmarks
A comparative assessment of metrics across academic divisions highlights a clear divergence in operational discipline:

${topSchoolsMarkdown}

* **Core Operational Insights:**
  1. **Aesthetic Compliance Corridors:** Top divisions are reinforcing a strict "record-and-archive" routine, achieving near-perfect compliance in session logs.
  2. **Link Coverage Gap:** Across all divisions, **${(100 - k.virtualLinkCompliance).toFixed(1)}%** of active courses fail to supply a designated virtual class link, creating immediate accessibility hurdles for remote student participation.
  3. **Tracking Registry Friction:** The consolidated attendance registry submission completion rate stands at **${k.attendanceCompletionRate.toFixed(1)}%**, meaning **${(100 - k.attendanceCompletionRate).toFixed(1)}%** of class sessions lack finalized digital rosters.

---

### 3. Detailed Performance Analysis & Chronological Trends
The semester-to-semester trajectories indicate how student enrollment densities and faculty behaviors are evolving:

${trendsMarkdown}

* **Operational Friction Points:**
  The gap between sessions conducted and recorded media uploaded suggests systemic friction. This backlog is highly concentrated in specific semesters, reflecting either resource limitations or faculty technical overhead during high-density academic weeks. Student attendance has remained stable around **${k.avgAttendance.toFixed(1)}%**, indicating healthy baseline engagement, though it remains highly dependent on the consistent availability of virtual delivery platforms.

---

### 4. Comprehensive Operational Risk Assessment & Audit Flags
A rigorous quality audit of the institutional log records has identified several critical operational anomalies and compliance gaps. A total of **${rsk ? rsk.length : 0} quality alerts** were flagged:

${risksMarkdown}

* **Risk Severity Breakdown:**
  * **Critical Priority:** Resolve the **${k.outstandingUploads} outstanding lecture recording uploads** immediately. These represent a significant gap in the student learning repository.
  * **High Priority:** Enforce assignment for the **${missingLecturerRisks.length} units** missing lecturer attributions to secure class delivery.
  * **Medium Priority:** Establish active online meeting URLs for the **${missingLinkRisks.length} units** currently lacking virtual portals.

---

### 5. Actionable, Data-Driven Recommendations
To mitigate these operational risks and elevate institutional digital compliance, the following structured interventions are proposed:

1. **Automate Recording Workflows:** Establish direct API integration between virtual classroom platforms (Google Meet/Zoom) and the institutional learning management system to automate lecture archiving, immediately resolving the manual backlog of **${k.outstandingUploads} sessions**.
2. **Mandatory Portal Link Validation:** Enforce a hard validation rule in the course registration database that prevents any unit from going live until an active, verified virtual class URL is registered.
3. **Faculty Compliance Notification Loops:** Deploy automated weekly digests to department heads and faculty members identifying missing session recordings or unsubmitted attendance registers.
4. **Student Engagement Alerts:** Implement a proactive, real-time alert system to flag courses where student attendance averages drop below the 70% institutional benchmark.
5. **Spreadsheet Ingestion Rules:** Restrict master spreadsheets to standardized entry formats to eliminate duplicate records and invalid blank entries.

---

### 6. Conclusion & Continuous Improvement Roadmap
The institution possesses a solid digital teaching foundation, but transitioning from a reactive monitoring posture to a proactive, automated quality-assurance framework is essential. By standardizing registry compliance, bridging the **${k.outstandingUploads} session backlog**, and automating virtual class setups, the university will secure superior academic continuity, robust data integrity, and complete compliance with national academic standards.`;
    };

    try {
      const prompt = `
You are a senior institutional consultant and business intelligence lead. Generate a comprehensive executive management report based on the following actual university academic and compliance metrics.

KPI SUMMARY:
- Total Schools: ${kpis.totalSchools}
- Total Departments: ${kpis.totalDepartments}
- Total Programmes: ${kpis.totalProgrammes}
- Total Units: ${kpis.totalUnits}
- Total Lecturers: ${kpis.totalLecturers}
- Students Enrolled: ${kpis.totalStudents}
- Session Upload Compliance: ${kpis.uploadCompliance.toFixed(1)}%
- Total Sessions Scheduled: ${kpis.totalScheduled}
- Total Sessions Conducted: ${kpis.totalConducted}
- Total Sessions Uploaded: ${kpis.totalUploaded}
- Outstanding Lecture Recording Uploads: ${kpis.outstandingUploads}
- Average Student Attendance Rate: ${kpis.avgAttendance.toFixed(1)}%
- Virtual Link Availability: ${kpis.virtualLinkCompliance.toFixed(1)}%
- Attendance Record Completion: ${kpis.attendanceCompletionRate.toFixed(1)}%

TOP PERFORMING SCHOOLS (Ranked by attendance, upload compliance, virtual link availability):
${JSON.stringify(rankings.schools?.slice(0, 3), null, 2)}

KEY OPERATIONAL RISKS & DATA QUALITY AUDIT FLAGS:
${JSON.stringify(risks?.slice(0, 10), null, 2)}

SEMESTER-TO-SEMESTER TRENDS:
${JSON.stringify(trends, null, 2)}

Generate a highly professional, comprehensive management report with the following specific sections. Format the response using clean, beautiful Markdown suitable for exporting. Write in a formal, expert, highly analytical, and constructive tone. Do not use generic filler text or placeholder sentences.

SECTIONS TO INCLUDE:
1. Executive Summary: High-level tactical summary of university performance, student trends, and major observations.
2. Key Findings: Highlight high-performing schools, lecturer performance, attendance patterns, and compliance rates.
3. Detailed Performance Analysis: Analyze student engagement, scheduled/conducted/uploaded sessions compliance, and virtual link availability supported by the metrics provided.
4. Comprehensive Risk Assessment: Highlight missing virtual class links, incomplete attendance registries, pending recording uploads, and potential operational bottlenecks.
5. Actionable, Data-Driven Recommendations: At least 4-5 strategic, highly specific, and practical recommendations to drive digital compliance, attendance rates, and operational efficiency.
6. Conclusion: A clear summary of priority areas for continuous institutional improvement.
`;

      let reportText = "";
      let usedModel = "";

      const modelsToTry = [
        "gemini-2.5-flash",
        "gemini-2.5-pro",
        "gemini-3.5-flash",
        "gemini-3.1-pro-preview",
        "gemini-3.1-flash-lite"
      ];

      for (const modelName of modelsToTry) {
        try {
          console.log(`Attempting report generation with model: ${modelName}...`);
          const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
          });
          if (response && response.text) {
            reportText = response.text;
            usedModel = modelName;
            console.log(`Successfully generated report using model ${modelName}`);
            break;
          }
        } catch (apiError: any) {
          console.log(`[Diagnostic Info] Model ${modelName} fallback check:`, apiError.message || apiError);
        }
      }

      if (!reportText) {
        console.log("All Gemini models failed or were denied. Falling back to high-fidelity analytical heuristic engine...");
        reportText = generateAnalyticalFallbackReport(kpis, rankings, trends, risks);
        usedModel = "Heuristics Engine (Local Fallback)";
      }

      return res.json({ report: reportText, modelUsed: usedModel });
    } catch (error: any) {
      console.log("Critical report generation endpoint handled, returning heuristic fallback directly:", error.message || error);
      try {
        const reportText = generateAnalyticalFallbackReport(kpis, rankings, trends, risks);
        return res.json({ report: reportText, modelUsed: "Heuristics Engine (Immediate Fallback)" });
      } catch (fallbackError: any) {
        return res.status(500).json({
          error: "An error occurred while generating report: " + (error.message || error),
        });
      }
    }
  });

  // Vite dev server integration or static production folder serving
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
