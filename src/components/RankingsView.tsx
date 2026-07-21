import { useState } from "react";
import { Trophy, ArrowUpDown, ChevronRight, GraduationCap, Building2, BookOpen, Users, ListFilter } from "lucide-react";
import { RankingItem } from "../types";

interface RankingsViewProps {
  schools: RankingItem[];
  departments: RankingItem[];
  programmes: RankingItem[];
  lecturers: RankingItem[];
  units: RankingItem[];
}

export default function RankingsView({
  schools,
  departments,
  programmes,
  lecturers,
  units,
}: RankingsViewProps) {
  const [activeTab, setActiveTab] = useState<"schools" | "departments" | "programmes" | "lecturers" | "units">("schools");
  const [searchTerm, setSearchTerm] = useState("");
  const [sortField, setSortField] = useState<keyof RankingItem>("score");
  const [sortAsc, setSortAsc] = useState(false);

  const getRankingsArray = () => {
    switch (activeTab) {
      case "schools":
        return schools;
      case "departments":
        return departments;
      case "programmes":
        return programmes;
      case "lecturers":
        return lecturers;
      case "units":
        return units;
    }
  };

  const handleSort = (field: keyof RankingItem) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(false);
    }
  };

  const currentRankings = getRankingsArray();

  const filteredRankings = currentRankings
    .filter((item) => item.name.toLowerCase().includes(searchTerm.toLowerCase()))
    .sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];

      if (typeof aVal === "string") {
        return sortAsc
          ? (aVal as string).localeCompare(bVal as string)
          : (bVal as string).localeCompare(aVal as string);
      } else {
        return sortAsc
          ? (aVal as number) - (bVal as number)
          : (bVal as number) - (aVal as number);
      }
    });

  return (
    <div id="rankings" className="bg-[#161618] rounded border border-[#27272A] p-6 space-y-6">
      <div className="flex flex-col xl:flex-row xl:items-center xl:justify-between gap-4">
        <div>
          <h3 className="text-lg font-light font-serif text-[#E4E4E7] tracking-tight flex items-center gap-2">
            <Trophy className="w-5 h-5 text-[#D4B07B]" />
            Operational Performance & Compliance Rankings
          </h3>
          <p className="text-xs text-zinc-500 uppercase tracking-wider mt-1">
            Ranked by weighted composite score factoring attendance, upload compliance, and virtual URL readiness.
          </p>
        </div>

        {/* Tab selection */}
        <div className="flex flex-wrap gap-1 p-1 bg-[#0C0C0E]/60 border border-[#27272A] rounded max-w-max">
          <button
            onClick={() => { setActiveTab("schools"); setSearchTerm(""); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "schools"
                ? "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            Schools
          </button>
          <button
            onClick={() => { setActiveTab("departments"); setSearchTerm(""); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "departments"
                ? "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Building2 className="w-3.5 h-3.5" />
            Departments
          </button>
          <button
            onClick={() => { setActiveTab("programmes"); setSearchTerm(""); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "programmes"
                ? "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Programmes
          </button>
          <button
            onClick={() => { setActiveTab("lecturers"); setSearchTerm(""); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "lecturers"
                ? "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <Users className="w-3.5 h-3.5" />
            Lecturers
          </button>
          <button
            onClick={() => { setActiveTab("units"); setSearchTerm(""); }}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-all cursor-pointer ${
              activeTab === "units"
                ? "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20"
                : "text-zinc-500 hover:text-zinc-300"
            }`}
          >
            <ChevronRight className="w-3.5 h-3.5" />
            Units
          </button>
        </div>
      </div>

      {/* Filter and search */}
      <div className="relative">
        <ListFilter className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
        <input
          type="text"
          placeholder={`Search ${activeTab}...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-4 py-2 bg-[#0C0C0E] border border-[#27272A] rounded text-xs text-zinc-300 focus:outline-none focus:ring-1 focus:ring-[#D4B07B]/30 focus:border-[#D4B07B]"
        />
      </div>

      {/* Rankings Table */}
      <div className="overflow-x-auto rounded border border-[#27272A]">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-zinc-900/30 border-b border-[#27272A] text-xs font-bold text-zinc-400 select-none">
              <th className="p-4 w-12 text-center">Rank</th>
              <th className="p-4 cursor-pointer hover:bg-zinc-900/50" onClick={() => handleSort("name")}>
                Name <ArrowUpDown className="w-3 h-3 inline ml-1 opacity-60" />
              </th>
              <th className="p-4 cursor-pointer text-center hover:bg-zinc-900/50" onClick={() => handleSort("unitsCount")}>
                Active Units <ArrowUpDown className="w-3 h-3 inline ml-1 opacity-60" />
              </th>
              <th className="p-4 cursor-pointer text-center hover:bg-zinc-900/50" onClick={() => handleSort("studentsEnrolled")}>
                Enrolled <ArrowUpDown className="w-3 h-3 inline ml-1 opacity-60" />
              </th>
              <th className="p-4 cursor-pointer text-center hover:bg-zinc-900/50" onClick={() => handleSort("attendanceRate")}>
                Attendance (%) <ArrowUpDown className="w-3 h-3 inline ml-1 opacity-60" />
              </th>
              <th className="p-4 cursor-pointer text-center hover:bg-zinc-900/50" onClick={() => handleSort("uploadCompliance")}>
                Session Uploads (%) <ArrowUpDown className="w-3 h-3 inline ml-1 opacity-60" />
              </th>
              <th className="p-4 cursor-pointer text-center hover:bg-zinc-900/50" onClick={() => handleSort("score")}>
                Composite Score <ArrowUpDown className="w-3 h-3 inline ml-1 opacity-60" />
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#27272A]/50 text-xs">
            {filteredRankings.map((item, idx) => {
              const score = Math.round(item.score);
              let scoreColor = "bg-[#D4B07B]";
              if (score < 85) scoreColor = "bg-zinc-400";
              if (score < 70) scoreColor = "bg-red-900/80";

              return (
                <tr key={idx} className="hover:bg-zinc-900/20 transition-colors text-zinc-300">
                  <td className="p-4 text-center">
                    <span
                      className={`inline-flex items-center justify-center w-6 h-6 rounded-full text-[10px] font-bold ${
                        idx === 0
                          ? "bg-[#D4B07B]/15 text-[#D4B07B] border border-[#D4B07B]/30"
                          : idx === 1
                          ? "bg-zinc-800 text-zinc-300 border border-zinc-700"
                          : idx === 2
                          ? "bg-[#D4B07B]/5 text-amber-500/80 border border-[#D4B07B]/10"
                          : "text-zinc-500"
                      }`}
                    >
                      {idx + 1}
                    </span>
                  </td>
                  <td className="p-4 font-normal text-zinc-200">
                    {item.name}
                  </td>
                  <td className="p-4 text-center font-mono text-xs text-zinc-400">
                    {item.unitsCount}
                  </td>
                  <td className="p-4 text-center font-mono text-xs text-zinc-400">
                    {item.studentsEnrolled.toLocaleString()}
                  </td>
                  <td className="p-4 text-center font-mono text-xs text-zinc-400">
                    {item.attendanceRate.toFixed(1)}%
                  </td>
                  <td className="p-4 text-center font-mono text-xs text-zinc-400">
                    {item.uploadCompliance.toFixed(1)}%
                  </td>
                  <td className="p-4">
                    <div className="flex items-center justify-end sm:justify-start gap-2.5 max-w-[140px] ml-auto sm:ml-0">
                      <div className="w-full bg-[#0C0C0E] h-1.5 rounded overflow-hidden">
                        <div className={`h-full ${scoreColor} rounded`} style={{ width: `${score}%` }}></div>
                      </div>
                      <span className="text-[10px] font-bold font-mono text-[#D4B07B]">{score}</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
