import React from "react";
import { motion } from "motion/react";
import * as Icons from "lucide-react";

interface KPICardProps {
  id: string;
  title: string;
  value: string | number;
  subtitle?: string;
  iconName: keyof typeof Icons;
  trend?: {
    value: number;
    isPositive: boolean;
    label: string;
  };
  colorTheme?: "blue" | "green" | "purple" | "orange" | "indigo" | "rose" | "cyan";
}

const colorStyles = {
  blue: {
    border: "border-[#27272A]",
    iconBg: "bg-blue-950/30 text-blue-400 border border-blue-900/30",
    valueText: "text-zinc-100",
  },
  green: {
    border: "border-[#27272A] border-r-2 border-r-[#D4B07B]",
    iconBg: "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20",
    valueText: "text-[#D4B07B]",
  },
  purple: {
    border: "border-[#27272A]",
    iconBg: "bg-purple-950/30 text-purple-400 border border-purple-900/30",
    valueText: "text-zinc-100",
  },
  orange: {
    border: "border-[#27272A]",
    iconBg: "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20",
    valueText: "text-zinc-100",
  },
  indigo: {
    border: "border-[#27272A]",
    iconBg: "bg-indigo-950/30 text-indigo-400 border border-indigo-900/30",
    valueText: "text-zinc-100",
  },
  rose: {
    border: "border-[#27272A] border-r-2 border-r-red-900",
    iconBg: "bg-red-950/30 text-red-400 border border-red-900/30",
    valueText: "text-red-400",
  },
  cyan: {
    border: "border-[#27272A]",
    iconBg: "bg-cyan-950/30 text-cyan-400 border border-cyan-900/30",
    valueText: "text-zinc-100",
  },
};

export default function KPICard({
  id,
  title,
  value,
  subtitle,
  iconName,
  trend,
  colorTheme = "blue",
}: KPICardProps) {
  const Icon = Icons[iconName] as React.ComponentType<{ className?: string }>;
  const style = colorStyles[colorTheme];

  return (
    <motion.div
      id={id}
      whileHover={{ y: -2 }}
      className={`p-5 rounded bg-[#161618] border flex flex-col justify-between ${style.border} transition-all duration-200`}
    >
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <p className="text-xs text-zinc-500 uppercase tracking-widest font-medium font-sans">{title}</p>
          <h3 className={`text-3xl font-light font-serif tracking-tight ${style.valueText}`}>
            {value}
          </h3>
        </div>
        <div className={`p-2.5 rounded ${style.iconBg} shrink-0`}>
          {Icon && <Icon className="w-4.5 h-4.5" />}
        </div>
      </div>

      <div className="mt-4 pt-4 border-t border-[#27272A]/60 flex items-center justify-between">
        {subtitle && (
          <span className="text-[10px] font-sans text-zinc-500 truncate mr-2">
            {subtitle}
          </span>
        )}
        {trend && (
          <div className="flex items-center space-x-1.5 shrink-0">
            <span
              className={`text-[10px] font-semibold px-2 py-0.5 rounded flex items-center gap-0.5 ${
                trend.isPositive
                  ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30"
                  : "bg-red-950/40 text-red-400 border border-red-900/30"
              }`}
            >
              {trend.isPositive ? "+" : "-"}
              {Math.abs(trend.value).toFixed(1)}%
            </span>
            <span className="text-[10px] text-zinc-500 font-sans">
              {trend.label}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
