import { useState } from "react";
import { AlertTriangle, Info, Search, Filter, ShieldAlert, CheckCircle, FileWarning } from "lucide-react";
import { RiskItem } from "../types";

interface RiskRegistryViewProps {
  risks: RiskItem[];
}

export default function RiskRegistryView({ risks }: RiskRegistryViewProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedSeverity, setSelectedSeverity] = useState<string>("all");
  const [selectedType, setSelectedType] = useState<string>("all");

  const riskTypes = Array.from(new Set(risks.map((r) => r.type)));

  const filteredRisks = risks.filter((r) => {
    const matchesSearch =
      r.item.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.school.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesSeverity = selectedSeverity === "all" || r.severity.toLowerCase() === selectedSeverity.toLowerCase();
    const matchesType = selectedType === "all" || r.type === selectedType;

    return matchesSearch && matchesSeverity && matchesType;
  });

  const highCount = risks.filter((r) => r.severity === "High").length;
  const mediumCount = risks.filter((r) => r.severity === "Medium").length;
  const lowCount = risks.filter((r) => r.severity === "Low").length;

  return (
    <div id="risk-registry" className="bg-[#161618] rounded border border-[#27272A] p-6 space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-light font-serif text-[#E4E4E7] tracking-tight flex items-center gap-2">
            <ShieldAlert className="w-5 h-5 text-red-500" />
            Institutional Risk Assessment & Data Quality Audit
          </h3>
          <p className="text-xs text-zinc-500 uppercase tracking-wider mt-1">
            Real-time scanner output. Identified {risks.length} compliance anomalies and data gaps.
          </p>
        </div>

        {/* Severity Badges */}
        <div className="flex gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold border border-red-900/40 text-red-400 bg-red-950/20">
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
            {highCount} High
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold border border-amber-900/40 text-[#D4B07B] bg-amber-950/10">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D4B07B]"></span>
            {mediumCount} Warning
          </span>
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold border border-[#27272A] text-zinc-400 bg-zinc-900/40">
            <span className="w-1.5 h-1.5 rounded-full bg-zinc-500"></span>
            {lowCount} Info
          </span>
        </div>
      </div>

      {/* Filters toolbar */}
      <div className="flex flex-col md:flex-row gap-4 p-4 bg-zinc-900/30 border border-[#27272A] rounded">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-2.5 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search risks by unit, school, description..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-[#0C0C0E] text-xs text-zinc-300 border border-[#27272A] rounded focus:outline-none focus:ring-1 focus:ring-[#D4B07B]/30 focus:border-[#D4B07B]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {/* Severity filter */}
          <div className="flex items-center gap-1.5 bg-[#0C0C0E] border border-[#27272A] px-3 py-1.5 rounded text-xs font-medium">
            <Filter className="w-3.5 h-3.5 text-zinc-500" />
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="bg-transparent focus:outline-none text-zinc-400 cursor-pointer"
            >
              <option value="all" className="bg-[#161618]">All Severities</option>
              <option value="high" className="bg-[#161618]">High</option>
              <option value="medium" className="bg-[#161618]">Medium</option>
              <option value="low" className="bg-[#161618]">Low</option>
            </select>
          </div>

          {/* Type filter */}
          <div className="flex items-center gap-1.5 bg-[#0C0C0E] border border-[#27272A] px-3 py-1.5 rounded text-xs font-medium">
            <FileWarning className="w-3.5 h-3.5 text-zinc-500" />
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="bg-transparent focus:outline-none text-zinc-400 max-w-[200px] truncate cursor-pointer"
            >
              <option value="all" className="bg-[#161618]">All Anomalies</option>
              {riskTypes.map((type) => (
                <option key={type} value={type} className="bg-[#161618]">
                  {type}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Risk Grid */}
      {filteredRisks.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[480px] overflow-y-auto pr-2">
          {filteredRisks.map((risk, idx) => {
            const isHigh = risk.severity === "High";
            const isMed = risk.severity === "Medium";

            return (
              <div
                key={idx}
                className={`p-4 rounded border flex flex-col justify-between transition-all hover:bg-zinc-900/25 ${
                  isHigh
                    ? "bg-red-950/5 border-red-900/30"
                    : isMed
                    ? "bg-amber-950/5 border-[#D4B07B]/20"
                    : "bg-zinc-900/30 border-[#27272A]"
                }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold tracking-wider uppercase border ${
                        isHigh
                          ? "border-[#7F1D1D] text-[#F87171] bg-[rgba(127,29,29,0.2)]"
                          : isMed
                          ? "border-amber-900/40 text-[#D4B07B] bg-amber-950/20"
                          : "border-[#27272A] text-zinc-400 bg-zinc-900/40"
                      }`}
                    >
                      {isHigh ? <AlertTriangle className="w-3 h-3" /> : <Info className="w-3 h-3" />}
                      {risk.severity} Severity
                    </span>
                    <span className="text-[10px] text-zinc-500 font-mono">
                      {risk.semester.replace("_", " ")}
                    </span>
                  </div>

                  <h5 className="font-light font-serif text-zinc-200 text-sm mb-1">
                    {risk.type}
                  </h5>
                  <p className="text-xs text-zinc-400 font-sans leading-relaxed mb-2">
                    {risk.description}
                  </p>
                </div>

                <div className="mt-3 pt-2 border-t border-[#27272A]/50 flex items-center justify-between text-[10px] text-zinc-500 font-mono">
                  <span>Target: <strong className="text-zinc-400 font-normal">{risk.item}</strong></span>
                  <span className="text-zinc-500">{risk.school}</span>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 text-center border border-dashed border-[#27272A] rounded">
          <CheckCircle className="w-12 h-12 text-emerald-500 mx-auto mb-2 opacity-80" />
          <h4 className="font-light font-serif text-[#E4E4E7]">Perfect Compliance & Data Quality</h4>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto mt-1">
            No compliance anomalies, incomplete uploads, missing links, or duplicated records detected.
          </p>
        </div>
      )}
    </div>
  );
}
