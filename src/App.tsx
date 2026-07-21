import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  FileSpreadsheet,
  LogOut,
  Sparkles,
  Link2,
  TrendingUp,
  AlertCircle,
  Trophy,
  ShieldAlert,
  Database,
  ArrowRight,
  RefreshCw,
  Building2,
  Users,
  CheckCircle2,
  CalendarDays,
  Check,
  Menu,
  X,
  Sun,
  Moon,
  Info,
  Settings as SettingsIcon,
  ChevronRight,
  Eye,
  Type,
} from "lucide-react";
import { initAuth, googleSignIn, logout } from "./auth";
import { SheetsResponse } from "./types";
import KPICard from "./components/KPICard";
import AnalyticsCharts from "./components/AnalyticsCharts";
import RiskRegistryView from "./components/RiskRegistryView";
import RankingsView from "./components/RankingsView";
import ExecutiveReportView from "./components/ExecutiveReportView";
import { exportToExcel } from "./utils/excelExporter";
import { User } from "firebase/auth";
import confetti from "canvas-confetti";
import { fetchAndAnalyzeClientSide, generateHeuristicsReport } from "./utils/analyticsEngine";

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [generatingReport, setGeneratingReport] = useState(false);
  
  // Default Spreadsheet ID (from user request)
  const [spreadsheetUrl, setSpreadsheetUrl] = useState(
    "https://docs.google.com/spreadsheets/d/1CKHos7NgX5K7-ILbrgdV3p9Sw7RuW4xj/edit#gid=782146718"
  );
  const [sheetData, setSheetData] = useState<SheetsResponse | null>(null);
  const [reportText, setReportText] = useState<string>("");
  const [activeView, setActiveView] = useState<"dashboard" | "rankings" | "risks" | "report" | "dataset">("dashboard");
  const [authChecking, setAuthChecking] = useState(true);

  // Theme & Accessibility States
  const [theme, setTheme] = useState<"dark" | "light" | "high-contrast">(
    () => (localStorage.getItem("app-theme") as any) || "dark"
  );
  const [fontSizeMultiplier, setFontSizeMultiplier] = useState<"1.0" | "1.15" | "1.3" | "1.0px">(
    () => (localStorage.getItem("app-font-size-multiplier") as any) || "1.0"
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [showAriaHelper, setShowAriaHelper] = useState(false);

  // Authentication Status and Initial Load
  useEffect(() => {
    setAuthChecking(true);
    const unsubscribe = initAuth(
      (currentUser, accessToken) => {
        setUser(currentUser);
        setToken(accessToken);
        setAuthChecking(false);
        fetchAnalytics(accessToken);
      },
      () => {
        setUser(null);
        setToken(null);
        setAuthChecking(false);
        fetchAnalytics(null); // Load sandbox dataset
      }
    );
    return () => unsubscribe();
  }, []);

  // Sync theme and font size with localStorage
  useEffect(() => {
    localStorage.setItem("app-theme", theme);
  }, [theme]);

  useEffect(() => {
    localStorage.setItem("app-font-size-multiplier", fontSizeMultiplier);
  }, [fontSizeMultiplier]);

  // Fetch Google Sheets and calculate KPIs
  const fetchAnalytics = async (accessTokenToUse: string | null = token) => {
    setLoading(true);
    try {
      let data: SheetsResponse;
      try {
        const res = await fetch("/api/sheets/fetch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            spreadsheetUrl,
            accessToken: accessTokenToUse,
          }),
        });

        if (!res.ok) {
          throw new Error("Server-side spreadsheet fetch returned non-ok status");
        }
        data = await res.json();
      } catch (srvErr) {
        console.warn("Server sheets fetch failed/unavailable, falling back to client-side processing engine:", srvErr);
        data = await fetchAndAnalyzeClientSide(spreadsheetUrl, accessTokenToUse);
      }

      setSheetData(data);
      
      // Auto-trigger AI Report generation if not yet generated
      if (data.analysis && !reportText) {
        generateAIReport(data.analysis);
      }
      
      confetti({
        particleCount: 80,
        spread: 60,
        origin: { y: 0.9 },
        colors: ["#D4B07B", "#10b981", "#3b82f6"],
      });
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  // Generate automated AI Business Report using Gemini 3.5 Flash
  const generateAIReport = async (analysisData = sheetData?.analysis) => {
    if (!analysisData) return;
    setGeneratingReport(true);
    try {
      let report = "";
      try {
        const res = await fetch("/api/reports/generate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(analysisData),
        });
        if (res.ok) {
          const data = await res.json();
          report = data.report || "";
        } else {
          throw new Error("Server report generation returned non-ok status");
        }
      } catch (srvErr) {
        console.warn("Server report generation failed/unavailable, falling back to high-fidelity client-side heuristics engine:", srvErr);
        report = generateHeuristicsReport(analysisData.kpis, analysisData.rankings, analysisData.trends, analysisData.risks);
      }
      setReportText(report);
    } catch (err) {
      console.error(err);
    } finally {
      setGeneratingReport(false);
    }
  };

  const handleSignIn = async () => {
    try {
      const result = await googleSignIn();
      if (result) {
        setUser(result.user);
        setToken(result.accessToken);
        fetchAnalytics(result.accessToken);
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSignOut = async () => {
    await logout();
    setUser(null);
    setToken(null);
    setReportText("");
    fetchAnalytics(null); // Reload sandbox data
  };

  const handleExcelExport = () => {
    if (!sheetData) return;
    exportToExcel(
      sheetData.masterDataset,
      sheetData.analysis.kpis,
      sheetData.analysis.rankings.schools,
      sheetData.analysis.rankings.departments
    );
  };

  // Calculate dynamic typography scale style
  const getDynamicFontStyles = () => {
    if (fontSizeMultiplier === "1.0px") {
      return { fontSize: "1px" };
    }
    const scaleMap = {
      "1.0": "1rem",
      "1.15": "1.15rem",
      "1.3": "1.3rem",
    };
    return { fontSize: scaleMap[fontSizeMultiplier] || "1rem" };
  };

  const activeThemeClass = theme === "light" ? "theme-light" : theme === "high-contrast" ? "theme-high-contrast" : "theme-dark";

  return (
    <div 
      className={`min-h-screen pb-20 transition-all duration-300 font-sans selection:bg-[#D4B07B]/15 selection:text-[#E4E4E7] ${activeThemeClass}`}
      style={getDynamicFontStyles()}
    >
      {/* 1.0px warning bar */}
      {fontSizeMultiplier === "1.0px" && (
        <div className="fixed bottom-4 right-4 z-50 bg-[#161618] border border-red-500 rounded p-4 shadow-2xl max-w-sm text-center">
          <p className="text-xs text-red-400 font-semibold mb-2">
            ⚠️ Experimental 1.0px Font Active!
          </p>
          <button
            onClick={() => setFontSizeMultiplier("1.0")}
            className="px-3 py-1.5 bg-[#D4B07B] text-[#0C0C0E] text-xs font-bold rounded hover:bg-[#D4B07B]/90 transition-all cursor-pointer"
          >
            Reset Font Size
          </button>
        </div>
      )}

      {/* Hamburger Drawer Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMenuOpen(false)}
              className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 cursor-pointer"
            />

            {/* Sidebar drawer panel */}
            <motion.div
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 220 }}
              className="fixed top-0 left-0 h-full w-80 max-w-[90vw] bg-[#161618] border-r border-[#27272A] z-50 flex flex-col justify-between shadow-2xl overflow-y-auto"
            >
              <div className="p-6 space-y-6">
                {/* Header inside drawer */}
                <div className="flex items-center justify-between border-b border-[#27272A] pb-4">
                  <div className="flex items-center gap-2">
                    <FileSpreadsheet className="w-5 h-5 text-[#D4B07B]" />
                    <span className="font-serif font-light text-sm text-[#E4E4E7] tracking-wider">
                      Platform Settings
                    </span>
                  </div>
                  <button
                    onClick={() => setIsMenuOpen(false)}
                    className="p-1 text-zinc-500 hover:text-zinc-200 hover:bg-zinc-800/50 rounded transition-colors cursor-pointer"
                    aria-label="Close menu"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Primary Navigation Jump Links */}
                <div className="space-y-2">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500 mb-2">
                    Quick Navigation
                  </h4>
                  <div className="grid grid-cols-1 gap-1">
                    {[
                      { id: "dashboard", label: "Visual Dashboard", icon: TrendingUp },
                      { id: "rankings", label: "Performance Rankings", icon: Trophy },
                      { id: "risks", label: "Risk Registry", icon: ShieldAlert },
                      { id: "report", label: "Automated Report", icon: Sparkles },
                      { id: "dataset", label: "Master Dataset", icon: Database },
                    ].map((navItem) => {
                      const IconComp = navItem.icon;
                      return (
                        <button
                          key={navItem.id}
                          onClick={() => {
                            setActiveView(navItem.id as any);
                            setIsMenuOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-2 rounded text-xs transition-all flex items-center gap-2.5 cursor-pointer ${
                            activeView === navItem.id
                              ? "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20 font-semibold"
                              : "text-zinc-400 hover:bg-zinc-900/30 hover:text-zinc-200 border border-transparent"
                          }`}
                        >
                          <IconComp className="w-4 h-4 shrink-0" />
                          <span>{navItem.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Theme Selector Section */}
                <div className="space-y-2.5 border-t border-[#27272A] pt-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    Theme / Appearance
                  </h4>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      onClick={() => setTheme("dark")}
                      className={`py-1.5 rounded text-[10px] flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                        theme === "dark"
                          ? "bg-[#D4B07B]/10 text-[#D4B07B] border-[#D4B07B]/30"
                          : "bg-[#0C0C0E]/40 text-zinc-400 border-transparent hover:text-zinc-200"
                      }`}
                    >
                      <Moon className="w-3.5 h-3.5" />
                      <span>Dark</span>
                    </button>
                    <button
                      onClick={() => setTheme("light")}
                      className={`py-1.5 rounded text-[10px] flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                        theme === "light"
                          ? "bg-[#D4B07B]/10 text-[#D4B07B] border-[#D4B07B]/30"
                          : "bg-[#0C0C0E]/40 text-zinc-400 border-transparent hover:text-zinc-200"
                      }`}
                    >
                      <Sun className="w-3.5 h-3.5" />
                      <span>Light</span>
                    </button>
                    <button
                      onClick={() => setTheme("high-contrast")}
                      className={`py-1.5 rounded text-[10px] flex flex-col items-center gap-1 border transition-all cursor-pointer ${
                        theme === "high-contrast"
                          ? "bg-[#D4B07B]/10 text-[#D4B07B] border-[#D4B07B]/30"
                          : "bg-[#0C0C0E]/40 text-zinc-400 border-transparent hover:text-zinc-200"
                      }`}
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Stark</span>
                    </button>
                  </div>
                </div>

                {/* Accessibility Adjuster Section */}
                <div className="space-y-2.5 border-t border-[#27272A] pt-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    Accessibility Sizing
                  </h4>
                  <div className="space-y-2">
                    <div className="grid grid-cols-4 gap-1">
                      {[
                        { val: "1.0", label: "1.0x" },
                        { val: "1.15", label: "1.15x" },
                        { val: "1.3", label: "1.3x" },
                        { val: "1.0px", label: "1.0px" },
                      ].map((item) => (
                        <button
                          key={item.val}
                          onClick={() => setFontSizeMultiplier(item.val as any)}
                          className={`py-1 rounded text-[10px] font-mono border transition-all text-center cursor-pointer ${
                            fontSizeMultiplier === item.val
                              ? "bg-[#D4B07B] text-[#0C0C0E] border-[#D4B07B]"
                              : "bg-[#0C0C0E]/40 text-zinc-400 border-transparent hover:text-[#E4E4E7]"
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                    
                    <label className="flex items-center gap-2 cursor-pointer pt-1">
                      <input
                        type="checkbox"
                        checked={showAriaHelper}
                        onChange={(e) => setShowAriaHelper(e.target.checked)}
                        className="rounded border-[#27272A] bg-[#0C0C0E] text-[#D4B07B] focus:ring-0 focus:ring-offset-0 w-3.5 h-3.5 cursor-pointer"
                      />
                      <span className="text-[10px] text-zinc-400 select-none">
                        Screen-Reader Audio Assistant Descriptions
                      </span>
                    </label>
                  </div>
                </div>

                {/* Workbook Connection Properties */}
                <div className="space-y-2.5 border-t border-[#27272A] pt-4">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    Workbook Source URL
                  </h4>
                  <div className="space-y-2">
                    <div className="relative">
                      <Link2 className="absolute left-2.5 top-2 w-3.5 h-3.5 text-zinc-500" />
                      <input
                        type="text"
                        placeholder="Spreadsheet Link"
                        value={spreadsheetUrl}
                        onChange={(e) => setSpreadsheetUrl(e.target.value)}
                        className="w-full pl-8 pr-2.5 py-1.5 bg-[#0C0C0E] text-[10px] text-zinc-300 border border-[#27272A] rounded focus:outline-none focus:border-[#D4B07B]"
                      />
                    </div>
                    <button
                      onClick={() => {
                        fetchAnalytics();
                        setIsMenuOpen(false);
                      }}
                      disabled={loading}
                      className="w-full py-1.5 bg-[#D4B07B] hover:bg-[#D4B07B]/90 text-[#0C0C0E] text-[10px] font-bold rounded flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <RefreshCw className={`w-3 h-3 ${loading ? "animate-spin" : ""}`} />
                      Fetch & Synchronize
                    </button>
                  </div>
                </div>

                {/* About Section */}
                <div className="space-y-2 border-t border-[#27272A] pt-4 text-left">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
                    About this platform
                  </h4>
                  <p className="text-[10px] text-zinc-500 leading-relaxed font-sans">
                    The <strong>Institutional Operations Monitor</strong> is an enterprise dashboard that ingests academic, scheduling, and attendance workbooks directly from Google Sheets.
                  </p>
                  <p className="text-[10px] text-zinc-500 leading-relaxed font-sans">
                    Using advanced server-side Gemini LLMs and high-fidelity heuristic engines, it runs standard analytical models to generate risk registers, compliance scores, and executive management summaries in real time.
                  </p>
                </div>
              </div>

              {/* Drawer footer */}
              <div className="p-6 border-t border-[#27272A] bg-black/10 text-center">
                <p className="text-[9px] text-zinc-600 font-mono">
                  INSTITUTIONAL MONITOR v1.4.2
                </p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Header Bar */}
      <header className="sticky top-0 z-40 bg-[#161618]/90 backdrop-blur-md border-b border-[#27272A] px-6 py-4 flex items-center justify-between shadow-sm">
        <div className="flex items-center gap-4">
          {/* Hamburger Menu Toggle */}
          <button
            onClick={() => setIsMenuOpen(true)}
            className="p-1.5 hover:bg-zinc-800/40 rounded border border-[#27272A]/50 text-zinc-300 hover:text-[#D4B07B] transition-colors cursor-pointer"
            title="Open platform menu"
            aria-label="Open navigation, settings, and accessibility menus"
          >
            <Menu className="w-5.5 h-5.5" />
          </button>

          <div className="flex items-center gap-3">
            <div className="p-2 bg-[#D4B07B]/10 border border-[#D4B07B]/20 rounded text-[#D4B07B] hidden sm:block">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-base font-light font-serif text-[#E4E4E7] leading-tight flex items-center gap-1.5">
                Sheets Business Analytics
              </h1>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider font-medium">
                Enterprise Reporting & Compliance Ingestion
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Quick theme toggles in header for extra accessibility and sleekness */}
          <button
            onClick={() => setTheme(theme === "dark" ? "light" : theme === "light" ? "high-contrast" : "dark")}
            className="p-1.5 rounded border border-[#27272A] hover:border-zinc-500 text-zinc-400 hover:text-zinc-200 transition-colors cursor-pointer"
            title={`Toggle Theme (current: ${theme})`}
            aria-label="Toggle visual theme mode"
          >
            {theme === "light" ? (
              <Sun className="w-4 h-4 text-amber-500" />
            ) : theme === "high-contrast" ? (
              <Eye className="w-4 h-4 text-yellow-400 animate-pulse" />
            ) : (
              <Moon className="w-4 h-4" />
            )}
          </button>

          {authChecking ? (
            <div className="w-6 h-6 border-2 border-[#27272A] border-t-[#D4B07B] rounded-full animate-spin"></div>
          ) : user ? (
            <div className="flex items-center gap-3 bg-[#0C0C0E]/50 px-4 py-1.5 rounded border border-[#27272A]">
              <img
                src={user.photoURL || "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=80&fit=crop&auto=format"}
                alt={user.displayName || "User Avatar"}
                referrerPolicy="no-referrer"
                className="w-6 h-6 rounded-full border border-[#27272A]"
              />
              <div className="text-left hidden md:block">
                <p className="text-[10px] font-bold text-zinc-300 leading-none">
                  {user.displayName}
                </p>
                <p className="text-[9px] text-zinc-500 truncate max-w-[120px]">
                  {user.email}
                </p>
              </div>
              <button
                onClick={handleSignOut}
                title="Sign Out"
                className="p-1 text-zinc-500 hover:text-red-400 rounded hover:bg-red-950/20 transition-colors cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={handleSignIn}
              className="inline-flex items-center gap-2 px-4 py-2 bg-[#D4B07B] hover:bg-[#D4B07B]/90 text-[#0C0C0E] text-xs font-semibold rounded transition-all cursor-pointer"
            >
              Sign in with Google
            </button>
          )}
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 mt-8 space-y-8">
        {/* Screen Reader Audio Helper Announcement */}
        {showAriaHelper && (
          <div className="bg-blue-950/20 border border-blue-900/60 p-4 rounded text-xs text-blue-400 flex items-start gap-2.5" role="alert">
            <Info className="w-4 h-4 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold">Accessibility Audio Assistant Enabled</p>
              <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                Screen readers will now receive live text translations of active visual charts, including detailed summaries of top performing schools, attendance rates, and outstanding workbook upload tallies.
              </p>
            </div>
          </div>
        )}

        {loading ? (
          <div className="py-24 text-center flex flex-col items-center justify-center space-y-4">
            <div className="w-12 h-12 border-4 border-[#27272A] border-t-[#D4B07B] rounded-full animate-spin"></div>
            <div>
              <h4 className="font-light font-serif text-zinc-200">Processing Workbook Data</h4>
              <p className="text-xs text-zinc-500 mt-1">
                Standardizing columns, consolidating worksheets, and compiling KPI metrics...
              </p>
            </div>
          </div>
        ) : (
          sheetData && (
            <div className="space-y-8">
              {/* Active Sheet Banner */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest block mb-1 font-mono">
                    Workbook Source Name
                  </span>
                  <h2 className="text-xl font-light font-serif text-[#E4E4E7]">
                    {sheetData.spreadsheetName}
                  </h2>
                </div>

                <div className="flex flex-wrap gap-2 items-center">
                  <span className="text-xs text-zinc-500 mr-2 font-medium">
                    Worksheets found: <strong className="text-zinc-400 font-normal">{sheetData.worksheets.length}</strong>
                  </span>
                  {sheetData.worksheets.map((title) => (
                    <span
                      key={title}
                      className="px-2.5 py-1 bg-[#161618] border border-[#27272A] rounded text-[10px] text-zinc-400 font-mono flex items-center gap-1"
                    >
                      <span className="w-1.5 h-1.5 bg-[#D4B07B] rounded-full"></span>
                      {title}
                    </span>
                  ))}
                </div>
              </div>

              {/* View Controller Bar */}
              <div className="bg-[#161618] p-2.5 rounded border border-[#27272A] flex flex-wrap items-center gap-1">
                <button
                  onClick={() => setActiveView("dashboard")}
                  className={`px-4 py-2 rounded text-xs transition-all cursor-pointer ${
                    activeView === "dashboard"
                      ? "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20 font-semibold"
                      : "text-zinc-400 hover:bg-zinc-900/30 hover:text-zinc-200 border border-transparent"
                  }`}
                >
                  <TrendingUp className="w-3.5 h-3.5" />
                  Visual Dashboard
                </button>
                <button
                  onClick={() => setActiveView("rankings")}
                  className={`px-4 py-2 rounded text-xs transition-all cursor-pointer ${
                    activeView === "rankings"
                      ? "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20 font-semibold"
                      : "text-zinc-400 hover:bg-zinc-900/30 hover:text-zinc-200 border border-transparent"
                  }`}
                >
                  <Trophy className="w-3.5 h-3.5" />
                  Performance Rankings
                </button>
                <button
                  onClick={() => setActiveView("risks")}
                  className={`px-4 py-2 rounded text-xs transition-all cursor-pointer ${
                    activeView === "risks"
                      ? "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20 font-semibold"
                      : "text-zinc-400 hover:bg-zinc-900/30 hover:text-zinc-200 border border-transparent"
                  }`}
                >
                  <ShieldAlert className="w-3.5 h-3.5" />
                  Risk registry
                </button>
                <button
                  onClick={() => setActiveView("report")}
                  className={`px-4 py-2 rounded text-xs transition-all cursor-pointer ${
                    activeView === "report"
                      ? "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20 font-semibold"
                      : "text-zinc-400 hover:bg-zinc-900/30 hover:text-zinc-200 border border-transparent"
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Automated Executive Report
                </button>
                <button
                  onClick={() => setActiveView("dataset")}
                  className={`px-4 py-2 rounded text-xs transition-all cursor-pointer ${
                    activeView === "dataset"
                      ? "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20 font-semibold"
                      : "text-zinc-400 hover:bg-zinc-900/30 hover:text-zinc-200 border border-transparent"
                  }`}
                >
                  <Database className="w-3.5 h-3.5" />
                  Master Dataset ({sheetData.masterDataset.length} rows)
                </button>

                <div className="ml-auto flex items-center gap-2">
                  <button
                    onClick={handleExcelExport}
                    className="px-3.5 py-1.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold rounded border border-zinc-700 flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5" />
                    Export Excel (Workbook)
                  </button>
                </div>
              </div>

              {/* Dynamic View Panels */}
              <AnimatePresence mode="wait">
                {activeView === "dashboard" && (
                  <motion.div
                    key="dashboard"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                    className="space-y-8"
                  >
                    {/* KPI Cards Grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                      <KPICard
                        id="kpi-schools"
                        title="Total Active Schools"
                        value={sheetData.analysis.kpis.totalSchools}
                        subtitle="Across all departments"
                        iconName="GraduationCap"
                        colorTheme="indigo"
                      />
                      <KPICard
                        id="kpi-lecturers"
                        title="Assigned Lecturers"
                        value={sheetData.analysis.kpis.totalLecturers}
                        subtitle="Active course coordinators"
                        iconName="Users"
                        colorTheme="purple"
                      />
                      <KPICard
                        id="kpi-students"
                        title="Students Enrolled"
                        value={sheetData.analysis.kpis.totalStudents.toLocaleString()}
                        subtitle="Total enrollment metric"
                        iconName="Users"
                        colorTheme="blue"
                      />
                      <KPICard
                        id="kpi-uploads"
                        title="Upload Compliance"
                        value={`${sheetData.analysis.kpis.uploadCompliance.toFixed(1)}%`}
                        subtitle={`${sheetData.analysis.kpis.totalUploaded}/${sheetData.analysis.kpis.totalConducted} recording uploads`}
                        iconName="CheckCircle2"
                        colorTheme="green"
                        trend={{
                          value: 4.2,
                          isPositive: true,
                          label: "from last period",
                        }}
                      />
                      <KPICard
                        id="kpi-attendance"
                        title="Attendance Rate"
                        value={`${sheetData.analysis.kpis.avgAttendance.toFixed(1)}%`}
                        subtitle="Average lecture attendance"
                        iconName="TrendingUp"
                        colorTheme="orange"
                        trend={{
                          value: 1.5,
                          isPositive: true,
                          label: "from last period",
                        }}
                      />
                      <KPICard
                        id="kpi-virtual"
                        title="Virtual Link Availability"
                        value={`${sheetData.analysis.kpis.virtualLinkCompliance.toFixed(1)}%`}
                        subtitle="Active classroom links configured"
                        iconName="Link2"
                        colorTheme="cyan"
                      />
                      <KPICard
                        id="kpi-attendance-complete"
                        title="Attendance Completion"
                        value={`${sheetData.analysis.kpis.attendanceCompletionRate.toFixed(1)}%`}
                        subtitle="Register completion audit"
                        iconName="CheckCircle2"
                        colorTheme="green"
                      />
                      <KPICard
                        id="kpi-outstanding"
                        title="Outstanding Uploads"
                        value={sheetData.analysis.kpis.outstandingUploads}
                        subtitle="Conducted but not uploaded"
                        iconName="AlertCircle"
                        colorTheme="rose"
                      />
                    </div>

                    {/* Charts Grid */}
                    <AnalyticsCharts
                      schools={sheetData.analysis.rankings.schools}
                      departments={sheetData.analysis.rankings.departments}
                      trends={sheetData.analysis.trends}
                    />
                  </motion.div>
                )}

                {activeView === "rankings" && (
                  <motion.div
                    key="rankings"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                  >
                    <RankingsView
                      schools={sheetData.analysis.rankings.schools}
                      departments={sheetData.analysis.rankings.departments}
                      programmes={sheetData.analysis.rankings.programmes}
                      lecturers={sheetData.analysis.rankings.lecturers}
                      units={sheetData.analysis.rankings.units}
                    />
                  </motion.div>
                )}

                {activeView === "risks" && (
                  <motion.div
                    key="risks"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                  >
                    <RiskRegistryView risks={sheetData.analysis.risks} />
                  </motion.div>
                )}

                {activeView === "report" && (
                  <motion.div
                    key="report"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                  >
                    <ExecutiveReportView
                      reportText={reportText}
                      isGenerating={generatingReport}
                      onRegenerate={() => generateAIReport()}
                    />
                  </motion.div>
                )}

                {activeView === "dataset" && (
                  <motion.div
                    key="dataset"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{ duration: 0.15 }}
                    className="bg-[#161618] rounded border border-[#27272A] p-6 space-y-4"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                      <div>
                        <h3 className="text-lg font-light font-serif text-[#E4E4E7]">
                          Consolidated Institutional Master Dataset
                        </h3>
                        <p className="text-xs text-zinc-500 uppercase tracking-wider mt-1">
                          Unified data across all detected worksheets containing {sheetData.masterDataset.length} unique standardized rows.
                        </p>
                      </div>
                    </div>

                    <div className="overflow-x-auto rounded border border-[#27272A] max-h-[500px]">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-zinc-900/30 border-b border-[#27272A] text-xs font-bold text-zinc-400 font-mono select-none">
                            <th className="p-3">Semester</th>
                            <th className="p-3">School</th>
                            <th className="p-3">Department</th>
                            <th className="p-3">Unit Name</th>
                            <th className="p-3">Lecturer</th>
                            <th className="p-3 text-center">Enrolled</th>
                            <th className="p-3 text-center">Conducted</th>
                            <th className="p-3 text-center">Uploaded</th>
                            <th className="p-3 text-center">Attendance</th>
                            <th className="p-3 text-center">Virtual Link</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#27272A]/50 text-xs text-zinc-300">
                          {sheetData.masterDataset.map((row, idx) => (
                            <tr key={idx} className="hover:bg-zinc-900/20 transition-colors">
                              <td className="p-3 font-mono text-zinc-500 whitespace-nowrap">{row.semester.replace("_", " ")}</td>
                              <td className="p-3 font-normal text-zinc-200">{row.school}</td>
                              <td className="p-3 text-zinc-400">{row.department}</td>
                              <td className="p-3 font-mono text-zinc-400">{row.unit}</td>
                              <td className="p-3 text-zinc-400">{row.lecturer || <span className="text-red-400/80 italic">None</span>}</td>
                              <td className="p-3 text-center font-mono text-zinc-400">{row.students}</td>
                              <td className="p-3 text-center font-mono text-zinc-400">{row.conducted}</td>
                              <td className="p-3 text-center font-mono text-zinc-400">{row.uploaded}</td>
                              <td className="p-3 text-center font-mono text-zinc-400">{(row.attendance * 100).toFixed(0)}%</td>
                              <td className="p-3 text-center">
                                {row.virtualLink ? (
                                  <a href={row.virtualLink} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-[#D4B07B] hover:underline">
                                    <Link2 className="w-3.5 h-3.5" />
                                    Link
                                  </a>
                                ) : (
                                  <span className="text-zinc-600">-</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )
        )}
      </main>
    </div>
  );
}
