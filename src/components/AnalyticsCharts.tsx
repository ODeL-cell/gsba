import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  AreaChart,
  Area,
} from "recharts";
import { RankingItem, SemesterTrend } from "../types";

interface AnalyticsChartsProps {
  schools: RankingItem[];
  departments: RankingItem[];
  trends: SemesterTrend[];
  theme?: "dark" | "light" | "high-contrast";
}

export default function AnalyticsCharts({ schools, departments, trends, theme = "dark" }: AnalyticsChartsProps) {
  // Theme-specific colors
  const isLight = theme === "light";
  const isHC = theme === "high-contrast";

  const gridColor = isLight ? "#E4E4E7" : isHC ? "#FFFFFF" : "#27272A";
  const textColor = isLight ? "#52525B" : isHC ? "#FFFFFF" : "#71717a";
  const accentColor = isLight ? "#A36A00" : isHC ? "#FFFF00" : "#D4B07B";
  const secondaryColor = isLight ? "#71717A" : isHC ? "#FFFFFF" : "#A1A1AA";
  const tooltipBg = isLight ? "#FFFFFF" : isHC ? "#000000" : "#161618";
  const tooltipBorder = isLight ? "#D4D4D8" : isHC ? "#FFFFFF" : "#27272A";
  const tooltipText = isLight ? "#18181B" : isHC ? "#FFFFFF" : "#E4E4E7";
  const cursorFill = isLight ? "#F4F4F5" : isHC ? "#555555" : "#27272A";

  // Sort schools for visualizations
  const schoolEnrollmentData = [...schools]
    .map((s) => ({
      name: s.name.replace("School of ", "So"),
      students: s.studentsEnrolled,
      attendance: parseFloat(s.attendanceRate.toFixed(1)),
    }))
    .sort((a, b) => b.students - a.students);

  const deptComplianceData = [...departments]
    .slice(0, 8) // Top 8 depts
    .map((d) => ({
      name: d.name.length > 20 ? d.name.substring(0, 18) + "..." : d.name,
      compliance: parseFloat(d.uploadCompliance.toFixed(1)),
      attendance: parseFloat(d.attendanceRate.toFixed(1)),
    }));

  const trendData = trends.map((t) => ({
    semester: t.semester.replace("_", " "),
    "Upload Compliance (%)": parseFloat(t.uploadCompliance.toFixed(1)),
    "Attendance Rate (%)": parseFloat(t.attendanceRate.toFixed(1)),
    "Students Enrolled": t.students,
  }));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Chart 1: Student Enrollment by School */}
      <div id="chart-enrollment" className="bg-[#161618] p-5 rounded border border-[#27272A]">
        <h4 className="text-sm font-light font-serif text-[#E4E4E7] tracking-wider mb-4 uppercase">
          Student Enrollment by School
        </h4>
        <div className="h-72 w-full font-mono text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={schoolEnrollmentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis dataKey="name" stroke={textColor} fontSize={11} tickLine={false} />
              <YAxis stroke={textColor} fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{ background: tooltipBg, border: `1px solid ${tooltipBorder}`, borderRadius: "4px", color: tooltipText }}
                cursor={{ fill: cursorFill }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Bar dataKey="students" name="Students Enrolled" fill={accentColor} radius={[2, 2, 0, 0]} barSize={36} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 2: Attendance Rate by School */}
      <div id="chart-attendance" className="bg-[#161618] p-5 rounded border border-[#27272A]">
        <h4 className="text-sm font-light font-serif text-[#E4E4E7] tracking-wider mb-4 uppercase">
          Attendance Rate by School (%)
        </h4>
        <div className="h-72 w-full font-mono text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={schoolEnrollmentData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorAtt" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor={accentColor} stopOpacity={0.2} />
                  <stop offset="95%" stopColor={accentColor} stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis dataKey="name" stroke={textColor} fontSize={11} tickLine={false} />
              <YAxis domain={[0, 100]} stroke={textColor} fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{ background: tooltipBg, border: `1px solid ${tooltipBorder}`, borderRadius: "4px", color: tooltipText }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Area
                type="monotone"
                dataKey="attendance"
                name="Attendance Rate"
                stroke={accentColor}
                fillOpacity={1}
                fill="url(#colorAtt)"
                strokeWidth={2}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 3: Upload Compliance by Department */}
      <div id="chart-compliance" className="bg-[#161618] p-5 rounded border border-[#27272A]">
        <h4 className="text-sm font-light font-serif text-[#E4E4E7] tracking-wider mb-4 uppercase">
          Top Departments Upload Compliance & Attendance
        </h4>
        <div className="h-72 w-full font-mono text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={deptComplianceData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis dataKey="name" stroke={textColor} fontSize={10} tickLine={false} />
              <YAxis domain={[0, 100]} stroke={textColor} fontSize={10} tickLine={false} />
              <Tooltip
                contentStyle={{ background: tooltipBg, border: `1px solid ${tooltipBorder}`, borderRadius: "4px", color: tooltipText }}
                cursor={{ fill: cursorFill }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Bar dataKey="compliance" name="Upload Compliance (%)" fill={accentColor} radius={[2, 2, 0, 0]} barSize={20} />
              <Bar dataKey="attendance" name="Attendance Rate (%)" fill={secondaryColor} radius={[2, 2, 0, 0]} barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Chart 4: Semester Performance Trends */}
      <div id="chart-trends" className="bg-[#161618] p-5 rounded border border-[#27272A]">
        <h4 className="text-sm font-light font-serif text-[#E4E4E7] tracking-wider mb-4 uppercase">
          Semester Performance Trends (%)
        </h4>
        <div className="h-72 w-full font-mono text-xs">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke={gridColor} />
              <XAxis dataKey="semester" stroke={textColor} fontSize={11} tickLine={false} />
              <YAxis domain={[50, 100]} stroke={textColor} fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{ background: tooltipBg, border: `1px solid ${tooltipBorder}`, borderRadius: "4px", color: tooltipText }}
              />
              <Legend verticalAlign="top" height={36} iconType="circle" />
              <Line
                type="monotone"
                dataKey="Upload Compliance (%)"
                stroke={accentColor}
                strokeWidth={2.5}
                activeDot={{ r: 6 }}
              />
              <Line
                type="monotone"
                dataKey="Attendance Rate (%)"
                stroke={secondaryColor}
                strokeWidth={2.5}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
