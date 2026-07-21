import { useState, useRef } from "react";
import { FileText, Download, Printer, RefreshCw, ChevronRight, Sparkles, AlertCircle } from "lucide-react";

interface ExecutiveReportViewProps {
  reportText: string;
  isGenerating: boolean;
  onRegenerate: () => void;
}

export default function ExecutiveReportView({
  reportText,
  isGenerating,
  onRegenerate,
}: ExecutiveReportViewProps) {
  const [activeSection, setActiveSection] = useState<number>(0);
  const reportRef = useRef<HTMLDivElement>(null);

  // Helper to parse report text into structured sections based on markdown headers
  const parseMarkdownSections = (text: string) => {
    if (!text) return [];

    const lines = text.split("\n");
    const sections: { title: string; content: string[] }[] = [];
    let currentSection: { title: string; content: string[] } | null = null;

    lines.forEach((line) => {
      if (line.startsWith("#") || line.startsWith("##") || line.startsWith("###")) {
        const title = line.replace(/#+\s*/, "").trim();
        if (currentSection) {
          sections.push(currentSection);
        }
        currentSection = { title, content: [] };
      } else if (currentSection) {
        currentSection.content.push(line);
      } else {
        // Text before any header
        currentSection = { title: "Introduction", content: [line] };
      }
    });

    if (currentSection) {
      sections.push(currentSection);
    }

    return sections;
  };

  const sections = parseMarkdownSections(reportText);

  // Exporters
  const handleExportWord = () => {
    if (!reportText) return;

    // Convert markdown headings to basic HTML styling for Word compliance
    const formattedHtml = reportText
      .split("\n")
      .map((line) => {
        if (line.startsWith("# ")) return `<h1>${line.replace("# ", "")}</h1>`;
        if (line.startsWith("## ")) return `<h2>${line.replace("## ", "")}</h2>`;
        if (line.startsWith("### ")) return `<h3>${line.replace("### ", "")}</h3>`;
        if (line.startsWith("- ") || line.startsWith("* ")) return `<li>${line.replace(/^[-*]\s*/, "")}</li>`;
        if (line.trim() === "") return "<br/>";
        return `<p>${line}</p>`;
      })
      .join("\n");

    const header = `<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <title>Automated Institutional Performance Report</title>
      <style>
        body { font-family: 'Calibri', 'Arial', sans-serif; line-height: 1.5; color: #333333; margin: 40px; }
        h1 { color: #1e3a8a; font-family: 'Calibri Light', serif; font-size: 24pt; margin-top: 24pt; margin-bottom: 12pt; border-bottom: 2px solid #1e3a8a; padding-bottom: 6px;}
        h2 { color: #1e40af; font-family: 'Calibri Light', sans-serif; font-size: 16pt; margin-top: 18pt; margin-bottom: 8pt; border-bottom: 1px solid #cbd5e1; padding-bottom: 4px; }
        h3 { color: #0369a1; font-family: 'Calibri Light', sans-serif; font-size: 13pt; margin-top: 14pt; margin-bottom: 6pt; }
        p { font-size: 11pt; margin-bottom: 8pt; text-align: justify; }
        li { font-size: 11pt; margin-bottom: 4pt; }
        br { margin-bottom: 12pt; }
      </style>
    </head>
    <body>
      ${formattedHtml}
    </body>
    </html>`;

    const blob = new Blob([header], { type: "application/msword" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "Executive_Business_Analytics_Report.doc";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  // Safe markdown inline converter
  const renderInlineContent = (contentLines: string[]) => {
    return contentLines.map((line, lineIdx) => {
      const trimmed = line.trim();
      if (!trimmed) return <div key={lineIdx} className="h-4" />;

      // List items
      if (trimmed.startsWith("- ") || trimmed.startsWith("* ")) {
        const text = trimmed.substring(2);
        return (
          <li key={lineIdx} className="ml-6 list-disc text-xs text-zinc-400 leading-relaxed mb-2 font-sans">
            {renderBoldAndItalics(text)}
          </li>
        );
      }

      // Blockquotes
      if (trimmed.startsWith("> ")) {
        const text = trimmed.substring(2);
        return (
          <blockquote key={lineIdx} className="pl-4 border-l-2 border-[#D4B07B]/60 text-zinc-500 italic text-xs my-3 font-sans">
            {renderBoldAndItalics(text)}
          </blockquote>
        );
      }

      // Check lists or bold lines
      return (
        <p key={lineIdx} className="text-xs text-zinc-400 leading-relaxed mb-4 font-sans text-justify">
          {renderBoldAndItalics(trimmed)}
        </p>
      );
    });
  };

  // Simple parser to make **bold** bold
  const renderBoldAndItalics = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/);
    return parts.map((part, idx) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={idx} className="font-semibold text-zinc-200">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  return (
    <div id="executive-report" className="bg-[#161618] rounded border border-[#27272A] overflow-hidden flex flex-col lg:flex-row min-h-[580px] print:border-none print:shadow-none">
      {/* Sidebar Navigation - screen only */}
      <div className="w-full lg:w-64 bg-[#0C0C0E]/40 p-6 border-b lg:border-b-0 lg:border-r border-[#27272A] shrink-0 print:hidden">
        <div className="space-y-4 mb-6">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded text-xs font-semibold border border-[#D4B07B]/20 bg-[#D4B07B]/10 text-[#D4B07B]">
            <Sparkles className="w-3.5 h-3.5" />
            AI Business Intelligence
          </span>
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-zinc-500">
            Document Sections
          </h4>
        </div>

        {sections.length > 0 ? (
          <nav className="space-y-1">
            {sections.map((sec, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setActiveSection(idx);
                  const el = document.getElementById(`report-sec-${idx}`);
                  if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
                }}
                className={`w-full text-left px-3 py-2 rounded text-xs transition-all flex items-center justify-between cursor-pointer ${
                  activeSection === idx
                    ? "bg-[#D4B07B]/10 text-[#D4B07B] border border-[#D4B07B]/20 font-semibold"
                    : "text-zinc-400 hover:bg-zinc-900/30 hover:text-zinc-200 border border-transparent"
                }`}
              >
                <span className="truncate">{sec.title}</span>
                <ChevronRight className="w-3.5 h-3.5 shrink-0" />
              </button>
            ))}
          </nav>
        ) : (
          <p className="text-xs text-zinc-500 italic">No sections detected.</p>
        )}

        <div className="mt-8 pt-6 border-t border-[#27272A]/60 space-y-3">
          <button
            onClick={onRegenerate}
            disabled={isGenerating}
            className="w-full inline-flex items-center justify-center gap-2 px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded transition-all disabled:opacity-50 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? "animate-spin" : ""}`} />
            Regenerate Report
          </button>
        </div>
      </div>

      {/* Main Document Frame */}
      <div className="flex-1 flex flex-col justify-between">
        {/* Document Header - screen only */}
        <div className="p-6 border-b border-[#27272A] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-[#0C0C0E]/20 print:hidden">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#D4B07B]/10 rounded border border-[#D4B07B]/20 text-[#D4B07B]">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-light font-serif text-[#E4E4E7] text-sm leading-tight">
                Automated Management Report
              </h4>
              <p className="text-[10px] text-zinc-500 uppercase tracking-wider mt-0.5">
                Generated securely on server using Gemini
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleExportWord}
              disabled={isGenerating || !reportText}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#161618] border border-[#27272A] hover:border-zinc-700 text-zinc-300 rounded shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Word (Doc)
            </button>
            <button
              onClick={handlePrint}
              disabled={isGenerating || !reportText}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#161618] border border-[#27272A] hover:border-zinc-700 text-zinc-300 rounded shadow-xs transition-colors disabled:opacity-50 cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / PDF
            </button>
          </div>
        </div>

        {/* Document Body */}
        <div className="p-8 md:p-10 flex-1 max-h-[640px] overflow-y-auto print:max-h-none print:p-0 bg-[#0C0C0E]/10" ref={reportRef}>
          {isGenerating ? (
            <div className="h-full flex flex-col items-center justify-center py-20 text-center space-y-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full border-4 border-[#27272A] border-t-[#D4B07B] animate-spin"></div>
                <Sparkles className="w-6 h-6 text-[#D4B07B] absolute top-5 left-5 animate-pulse" />
              </div>
              <div>
                <h5 className="font-light font-serif text-zinc-200">Assembling executive findings...</h5>
                <p className="text-xs text-zinc-500 max-w-xs mt-1">
                  Gemini is parsing the consolidated academic metrics to compile data-driven insights and risks.
                </p>
              </div>
            </div>
          ) : reportText ? (
            <article className="max-w-2xl mx-auto space-y-8 prose prose-invert prose-slate">
              {sections.map((sec, idx) => (
                <section
                  key={idx}
                  id={`report-sec-${idx}`}
                  className="space-y-4 pt-4 border-t border-[#27272A]/40 first:border-0 first:pt-0"
                >
                  <h3 className="text-lg font-light font-serif text-[#E4E4E7] border-b border-[#27272A]/50 pb-2">
                    {sec.title}
                  </h3>
                  <div>{renderInlineContent(sec.content)}</div>
                </section>
              ))}
            </article>
          ) : (
            <div className="h-full flex flex-col items-center justify-center py-20 text-center border border-dashed border-[#27272A] rounded space-y-3">
              <AlertCircle className="w-10 h-10 text-zinc-600" />
              <div>
                <h5 className="font-light font-serif text-zinc-400">No report compiled yet</h5>
                <p className="text-xs text-zinc-500 max-w-xs mx-auto mt-1">
                  Connect to your workbook and click "Regenerate Report" to trigger automated AI analytics.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Document Footer */}
        <div className="px-8 py-4 bg-[#0C0C0E]/30 border-t border-[#27272A]/60 flex items-center justify-between text-[10px] text-zinc-500 font-mono print:hidden">
          <span>CLASSIFICATION: INSTITUTIONAL SENSITIVE</span>
          <span>REPORT STAMP: {new Date().toLocaleDateString()}</span>
        </div>
      </div>
    </div>
  );
}
