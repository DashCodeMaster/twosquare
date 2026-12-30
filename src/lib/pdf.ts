import { jsPDF } from "jspdf";
import type { AnalysisResponse } from "./schema";

export function downloadBriefPdf(analysis: AnalysisResponse, editableBrief: string, title: string) {
  const pdf = new jsPDF({ unit: "pt", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const margin = 48;
  const contentWidth = pageWidth - margin * 2;
  let y = 52;

  const ensureSpace = (height: number) => {
    if (y + height > pageHeight - 50) {
      pdf.addPage();
      y = 52;
      drawHeader();
    }
  };

  const drawHeader = () => {
    pdf.setFillColor(16, 27, 48);
    pdf.rect(0, 0, pageWidth, 34, "F");
    pdf.setFillColor(246, 201, 69);
    pdf.rect(margin, 12, 10, 10, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(11);
    pdf.setTextColor(255, 255, 255);
    pdf.text("BriefReady", margin + 18, 21);
  };

  const pageFooter = () => {
    const count = pdf.getNumberOfPages();
    for (let page = 1; page <= count; page += 1) {
      pdf.setPage(page);
      pdf.setDrawColor(225, 228, 234);
      pdf.line(margin, pageHeight - 38, pageWidth - margin, pageHeight - 38);
      pdf.setFont("helvetica", "normal");
      pdf.setFontSize(8);
      pdf.setTextColor(113, 128, 150);
      pdf.text("Don't guess. Show the proof, then ask.", margin, pageHeight - 24);
      pdf.text(`${page} / ${count}`, pageWidth - margin - 28, pageHeight - 24);
    }
  };

  const textBlock = (text: string, fontSize = 9.5, leading = 14, color: [number, number, number] = [72, 84, 103]) => {
    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(fontSize);
    pdf.setTextColor(...color);
    const lines = pdf.splitTextToSize(text, contentWidth);
    ensureSpace(lines.length * leading + 4);
    pdf.text(lines, margin, y);
    y += lines.length * leading + 8;
  };

  const heading = (text: string) => {
    ensureSpace(28);
    pdf.setFillColor(246, 201, 69);
    pdf.rect(margin, y - 9, 5, 18, "F");
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(13);
    pdf.setTextColor(16, 27, 48);
    pdf.text(text, margin + 12, y + 3);
    y += 28;
  };

  drawHeader();
  y = 68;
  pdf.setFont("helvetica", "bold");
  pdf.setFontSize(20);
  pdf.setTextColor(16, 27, 48);
  const titleLines = pdf.splitTextToSize(title, contentWidth);
  pdf.text(titleLines, margin, y);
  y += titleLines.length * 24 + 12;

  pdf.setFont("helvetica", "normal");
  pdf.setFontSize(9);
  pdf.setTextColor(113, 128, 150);
  pdf.text(`Generated ${new Date().toLocaleDateString()} · Evidence-checked Gemini analysis`, margin, y);
  y += 24;

  heading("Project overview");
  textBlock(analysis.summary);

  heading("Original client request");
  textBlock(analysis.originalRequest);

  heading("Quote verification summary");
  textBlock(`${analysis.verification.verified} of ${analysis.verification.totalCandidates} requirement candidates verified. ${analysis.verification.rejected} moved to review. ${analysis.verification.verifiedDeliverables} of ${analysis.verification.totalDeliverableCandidates} deliverable candidates quote-verified.`);

  heading("Confirmed requirements");
  if (!analysis.confirmed.length) textBlock("No requirements passed exact-quote verification.");
  analysis.confirmed.forEach((item) => {
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(10);
    pdf.setTextColor(16, 27, 48);
    const titleLines = pdf.splitTextToSize(item.title, contentWidth);
    ensureSpace(titleLines.length * 13 + 38);
    pdf.text(titleLines, margin, y);
    y += titleLines.length * 13 + 3;
    textBlock(item.description);
    pdf.setFont("helvetica", "italic");
    pdf.setTextColor(56, 112, 82);
    textBlock(`Supporting quote: “${item.sourceQuote}”`, 9, 13, [56, 112, 82]);
  });

  heading("Unclear requirements");
  if (!analysis.unclear.length) textBlock("No unclear requirements identified.");
  analysis.unclear.forEach((item) => textBlock(`${item.phrase}\nReason: ${item.reason}\nQuestion: ${item.question}`, 9.5, 14));

  heading("Missing information");
  if (!analysis.missing.length) textBlock("No additional missing information identified.");
  analysis.missing.forEach((item) => textBlock(`${item.field}\nReason: ${item.reason}\nQuestion: ${item.question}`, 9.5, 14));

  heading("Deliverables checklist");
  if (!analysis.deliverables.length) textBlock("No deliverables passed exact-quote verification.");
  analysis.deliverables.forEach((item) => textBlock(`☐ ${item.title}\n${item.description}\nSource: “${item.sourceQuote}”`, 9.5, 14));

  heading("Client clarification questions");
  if (!analysis.questions.length) textBlock("No clarification questions generated.");
  analysis.questions.forEach((item, index) => textBlock(`${index + 1}. [${item.priority}] ${item.question}`, 9.5, 14));

  heading("Final generated project brief");
  textBlock(editableBrief, 9.5, 14);

  pageFooter();
  const safeName = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "briefready-project-brief";
  pdf.save(`${safeName}.pdf`);
}
