export interface StandardizedRow {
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
}

export interface KPISummary {
  totalSchools: number;
  totalDepartments: number;
  totalProgrammes: number;
  totalUnits: number;
  totalLecturers: number;
  totalStudents: number;
  totalScheduled: number;
  totalConducted: number;
  totalUploaded: number;
  uploadCompliance: number;
  outstandingUploads: number;
  avgAttendance: number;
  virtualLinkCompliance: number;
  attendanceCompletionRate: number;
}

export interface RankingItem {
  name: string;
  unitsCount: number;
  studentsEnrolled: number;
  scheduled: number;
  conducted: number;
  uploaded: number;
  attendanceRate: number;
  uploadCompliance: number;
  virtualLinkCompliance: number;
  attendanceCompletionRate: number;
  score: number;
}

export interface SemesterTrend {
  semester: string;
  students: number;
  scheduled: number;
  conducted: number;
  uploaded: number;
  attendanceRate: number;
  uploadCompliance: number;
}

export interface RiskItem {
  type: string;
  severity: "High" | "Medium" | "Low";
  item: string;
  description: string;
  school: string;
  semester: string;
}

export interface AnalysisPayload {
  kpis: KPISummary;
  rankings: {
    schools: RankingItem[];
    departments: RankingItem[];
    programmes: RankingItem[];
    lecturers: RankingItem[];
    units: RankingItem[];
  };
  trends: SemesterTrend[];
  risks: RiskItem[];
}

export interface SheetsResponse {
  source: string;
  spreadsheetName: string;
  worksheets: string[];
  analysis: AnalysisPayload;
  masterDataset: StandardizedRow[];
  rawSheets: { [title: string]: any[][] };
}
