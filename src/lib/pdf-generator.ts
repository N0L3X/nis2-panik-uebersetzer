import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { GeneratedReport, RiskEntry, TodoEntry, NIS2Check } from "./types";

export function generateReportPDF(report: GeneratedReport, firmenname?: string) {
  console.log("Premium PDF-Generierung gestartet...");
  
  try {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    
    // -- Premium Color Palette --
    const COLORS = {
      dark: [15, 23, 42],      // #0f172a (Deep Blue/Slate)
      primary: [59, 130, 246],  // #3b82f6 (Bright Blue)
      secondary: [30, 41, 59],  // #1e293b (Slate 800)
      accent: [245, 158, 11],   // #f59e0b (Amber/Gold)
      error: [220, 38, 38],     // #dc2626 (Red)
      success: [22, 163, 74],   // #16a34a (Green)
      warning: [234, 179, 8],   // #eab308 (Yellow)
      text: [30, 41, 59],       // #1e293b
      muted: [100, 116, 139],    // #64748b
      bg: [248, 250, 252],      // #f8fafc
      white: [255, 255, 255]
    };

    // -- Helper: Branded Header/Footer --
    const applyBranding = (pageNumber: number) => {
      // Header Line
      doc.setDrawColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
      doc.setLineWidth(0.5);
      doc.line(20, 15, pageWidth - 20, 15);
      
      // Footer
      doc.setFontSize(8);
      doc.setTextColor(COLORS.muted[0], COLORS.muted[1], COLORS.muted[2]);
      doc.text("NIS2-PANIK-ÜBERSETZER | VERTRAULICH | STRATEGISCHER AUDIT-REPORT", 20, pageHeight - 10);
      doc.text(`Seite ${pageNumber}`, pageWidth - 30, pageHeight - 10);
    };

    const drawSectionHeader = (title: string, y: number) => {
      doc.setFontSize(18);
      doc.setTextColor(COLORS.dark[0], COLORS.dark[1], COLORS.dark[2]);
      doc.setFont("helvetica", "bold");
      doc.text(title.toUpperCase(), 20, y);
      
      doc.setDrawColor(COLORS.primary[0], COLORS.primary[1], COLORS.primary[2]);
      doc.setLineWidth(1.5);
      doc.line(20, y + 2, 50, y + 2);
    };

    // ────────────────────────────────────────────────────────────────────────
    // PAGE 1: PREMIUM COVER
    // ────────────────────────────────────────────────────────────────────────
    
    // Background Gradient (Simulated with Rects)
    for(let i=0; i<100; i++) {
        const opacity = 1 - (i/100);
        doc.setFillColor(COLORS.dark[0], COLORS.dark[1], COLORS.dark[2]);
        doc.setGState(new (doc as any).GState({opacity: opacity * 0.9}));
        doc.rect(0, 0, pageWidth, 150 * (i/100), "F");
    }
    doc.setGState(new (doc as any).GState({opacity: 1.0}));

    // Text Overlay
    doc.setTextColor(COLORS.white[0], COLORS.white[1], COLORS.white[2]);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(40);
    doc.text("NIS2", 20, 60);
    doc.setFontSize(24);
    doc.text("AUDIT- & STRATEGIE-REPORT", 20, 75);
    
    doc.setDrawColor(COLORS.accent[0], COLORS.accent[1], COLORS.accent[2]);
    doc.setLineWidth(3);
    doc.line(20, 85, 80, 85);

    // Metadata on cover
    doc.setFontSize(12);
    doc.setFont("helvetica", "normal");
    doc.setTextColor(COLORS.white[0], COLORS.white[1], COLORS.white[2]);
    doc.text(`UNTERNEHMEN: ${firmenname?.toUpperCase() || "AUDIT-PARTNER"}`, 20, 110);
    doc.text(`STATUS: ${report.meta.betroffenheit.toUpperCase()}`, 20, 120);

    // Bottom Section
    doc.setTextColor(COLORS.dark[0], COLORS.dark[1], COLORS.dark[2]);
    doc.setFontSize(10);
    doc.text("GENERIERUNGSDATUM:", 20, 200);
    doc.setFont("helvetica", "bold");
    doc.text(new Date(report.meta.generiert_am).toLocaleDateString("de-DE"), 20, 208);
    
    doc.setFont("helvetica", "normal");
    doc.text("AUDITOR-ID:", pageWidth - 70, 200);
    doc.setFont("helvetica", "bold");
    doc.text(`GMNI-1.5-PRO-DETECTOR`, pageWidth - 70, 208);

    // Decorative Line at bottom
    doc.setDrawColor(COLORS.dark[0], COLORS.dark[1], COLORS.dark[2]);
    doc.setLineWidth(0.5);
    doc.line(20, 215, pageWidth - 20, 215);

    // ────────────────────────────────────────────────────────────────────────
    // PAGE 2: EXECUTIVE SUMMARY & RISK SCORE
    // ────────────────────────────────────────────────────────────────────────
    doc.addPage();
    applyBranding(2);
    drawSectionHeader("Executive Summary", 35);

    // Risk Meter (Visual)
    const score = report.risiko_matrix.gesamt_risiko_score;
    let scoreColor = COLORS.success;
    if (score > 40) scoreColor = COLORS.warning;
    if (score > 70) scoreColor = COLORS.error;

    doc.setFillColor(241, 245, 249);
    doc.roundedRect(20, 50, pageWidth - 40, 60, 3, 3, "F");
    
    doc.setFontSize(12);
    doc.setTextColor(COLORS.muted[0], COLORS.muted[1], COLORS.muted[2]);
    doc.text("GESAMT-RISIKO-SCORE (NIS2-COMPLIANCE)", pageWidth / 2, 65, { align: "center" });
    
    doc.setFontSize(48);
    doc.setTextColor(scoreColor[0], scoreColor[1], scoreColor[2]);
    doc.text(`${score.toFixed(0)}`, pageWidth / 2, 90, { align: "center" });
    
    doc.setFontSize(14);
    doc.text("/ 100", pageWidth / 2 + 35, 90);

    // Summary Table for Quick Stats
    autoTable(doc, {
      startY: 120,
      head: [["Sektor", "Kritikalität", "NIS2-Status"]],
      body: [[report.meta.branche, report.meta.betroffenheit, (report.risiko_matrix.gesamt_risiko_score < 30 ? "GUT" : report.risiko_matrix.gesamt_risiko_score < 60 ? "HANDLUNGSBEDARF" : "KRITISCH")]],
      theme: "grid",
      headStyles: { fillColor: COLORS.secondary as [number, number, number] },
      styles: { fontSize: 10, halign: "center" }
    });

    // Auditor's Direct Message / Executive Assessment
    const assessmentY = (doc as any).lastAutoTable.cursor.y + 15;
    doc.setFillColor(COLORS.dark[0], COLORS.dark[1], COLORS.dark[2], 0.05);
    doc.roundedRect(20, assessmentY, pageWidth - 40, 80, 2, 2, "F");
    
    doc.setFont("helvetica", "bold");
    doc.setFontSize(12);
    doc.setTextColor(COLORS.dark[0], COLORS.dark[1], COLORS.dark[2]);
    doc.text("STRATEGISCHE EINSCHÄTZUNG:", 25, assessmentY + 12);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(COLORS.text[0], COLORS.text[1], COLORS.text[2]);
    const assessmentText = report.auditor_brief.inhalt.replace(/[#*]/g, ""); // Basic markdown strip
    doc.text(doc.splitTextToSize(assessmentText, pageWidth - 50), 25, assessmentY + 22);

    // ────────────────────────────────────────────────────────────────────────
    // PAGE 3: RISIKO-HEATMAP
    // ────────────────────────────────────────────────────────────────────────
    doc.addPage();
    applyBranding(3);
    drawSectionHeader("Risiko-Priorisierungs-Matrix", 35);

    // Draw Heatmap Grid
    const gridSize = 100;
    const startX = (pageWidth - gridSize) / 2;
    const startY = 60;
    
    // Labels
    doc.setFontSize(10);
    doc.setTextColor(COLORS.muted[0], COLORS.muted[1], COLORS.muted[2]);
    doc.text("AUSWIRKUNG (IMPACT)", startX + gridSize / 2, startY - 10, { align: "center" });
    doc.text("WAHRSCHEINLICHKEIT", startX - 15, startY + gridSize / 2, { angle: 90, align: "center" });

    // Grid Colors (Simulated)
    for (let row = 0; row < 5; row++) {
      for (let col = 0; col < 5; col++) {
        // Red (Top Right), Green (Bottom Left)
        const intensity = (row + col) / 8; // 0 to 1
        doc.setFillColor(255 * intensity, 255 * (1 - intensity), 0, 0.2);
        doc.rect(startX + col * (gridSize / 5), startY + (4 - row) * (gridSize / 5), gridSize / 5, gridSize / 5, "F");
        doc.setDrawColor(200, 200, 200);
        doc.rect(startX + col * (gridSize / 5), startY + (4 - row) * (gridSize / 5), gridSize / 5, gridSize / 5, "D");
      }
    }

    // Plot items on Grid
    report.risiko_matrix.risiken.forEach((risk, i) => {
       const x = startX + (risk.auswirkung - 1) * (gridSize / 5) + (gridSize / 10);
       const y = startY + (5 - risk.wahrscheinlichkeit) * (gridSize / 5) + (gridSize / 10);
       
       doc.setFillColor(COLORS.dark[0], COLORS.dark[1], COLORS.dark[2]);
       doc.circle(x, y, 3, "F");
       doc.setTextColor(COLORS.white[0], COLORS.white[1], COLORS.white[2]);
       doc.setFontSize(6);
       doc.text(risk.id, x, y + 1, { align: "center" });
    });

    // Risk Legende
    const legendY = startY + gridSize + 20;
    doc.setTextColor(COLORS.text[0], COLORS.text[1], COLORS.text[2]);
    doc.setFontSize(9);
    doc.text("Die Matrix visualisiert die identifizierten Risiken basierend auf Schadensausmaß und Eintrittswahrscheinlichkeit.", 20, legendY);

    // ────────────────────────────────────────────────────────────────────────
    // PAGE 4: DETAIL-ANALISE (TABELLE)
    // ────────────────────────────────────────────────────────────────────────
    doc.addPage();
    applyBranding(4);
    drawSectionHeader("Detaillierte Risiko-Analyse", 35);

    autoTable(doc, {
      startY: 45,
      head: [["ID", "Risiko-Vektor", "Wahrsch.", "Schaden", "Compliance-Bezug (§ 30 BSIG-neu)"]],
      body: report.risiko_matrix.risiken.map(r => [
        r.id, 
        r.titel, 
        `${r.wahrscheinlichkeit}/5`, 
        `${r.auswirkung}/5`, 
        r.paragraph_30_bezug || "Allg. Sorgfaltspflicht"
      ]),
      headStyles: { fillColor: COLORS.dark as [number, number, number], textColor: [255, 255, 255], fontStyle: "bold" },
      styles: { fontSize: 8, cellPadding: 4, font: "helvetica" },
      alternateRowStyles: { fillColor: [248, 250, 252] },
      columnStyles: { 4: { cellWidth: 50 } }
    });

    const nextSectionY = (doc as any).lastAutoTable.cursor.y + 15;
    doc.setFontSize(11);
    doc.setFont("helvetica", "bold");
    doc.text("Erläuterung der Risiko-Vektoren:", 20, nextSectionY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text("Die Analyse basiert auf den 10 Kernbereichen des § 30 BSIG-neu (NIS2-Umsetzungsgesetz). Ein hohes Risiko in KRITIS-nahen Sektoren zieht unmittelbare Haftungsrisiken für die Geschäftsführung nach sich.", 20, nextSectionY + 7);

    // ────────────────────────────────────────────────────────────────────────
    // PAGE 5: MASSNAHMENPLAN
    // ────────────────────────────────────────────────────────────────────────
    doc.addPage();
    applyBranding(5);
    drawSectionHeader("Maßnahmenkatalog & Strategie", 35);

    const allTodos = [
      ...report.todo_liste.sofort.map(t => ["SOFORT", t.massnahme, t.zeitaufwand, t.kosten]),
      ...report.todo_liste.bald.map(t => ["BALD", t.massnahme, t.zeitaufwand, t.kosten]),
      ...report.todo_liste.mittelfristig.map(t => ["STRATEGISCH", t.massnahme, t.zeitaufwand, t.kosten])
    ];

    autoTable(doc, {
      startY: 45,
      head: [["Priorität", "Umsetzungs-Maßnahme", "Komplexität", "NIS2-Gap"]],
      body: [
        ...report.todo_liste.sofort.map(t => ["SOFORT", t.massnahme, t.zeitaufwand, "Kritisch"]),
        ...report.todo_liste.bald.map(t => ["BALD", t.massnahme, t.zeitaufwand, "Wichtig"]),
        ...report.todo_liste.mittelfristig.map(t => ["STRATEGISCH", t.massnahme, t.zeitaufwand, "Empfohlen"])
      ],
      headStyles: { fillColor: COLORS.primary as [number, number, number], textColor: [255, 255, 255] },
      styles: { fontSize: 8, cellPadding: 3, font: "helvetica" },
      alternateRowStyles: { fillColor: [241, 245, 249] },
      columnStyles: { 1: { cellWidth: 90 } }
    });

    // ────────────────────────────────────────────────────────────────────────
    // PAGE 6: IS-RICHTLINIE (PRO-VORLAGE)
    // ────────────────────────────────────────────────────────────────────────
    doc.addPage();
    applyBranding(6);
    drawSectionHeader("Anhang: Strategische Richtlinie", 35);

    doc.setFontSize(14);
    doc.setFont("helvetica", "bold");
    doc.text(report.is_richtlinie.titel, 20, 50);
    
    doc.setFont("helvetica", "normal");
    doc.setFontSize(10);
    doc.setTextColor(COLORS.text[0], COLORS.text[1], COLORS.text[2]);
    const splitPolicy = doc.splitTextToSize(report.is_richtlinie.inhalt, pageWidth - 40);
    
    let curY = 60;
    splitPolicy.forEach((line: string) => {
      if (curY > pageHeight - 30) {
        doc.addPage();
        applyBranding(7);
        curY = 30;
      }
      doc.text(line, 20, curY);
      curY += 6;
    });

    // ────────────────────────────────────────────────────────────────────────
    // SAVE
    // ────────────────────────────────────────────────────────────────────────
    const fileName = `NIS2_Premium_Report_${firmenname?.replace(/\s+/g, "_") || "Audit"}.pdf`;
    
    // In production, we'll return the blob or save it. For testing browser, save() is fine.
    doc.save(fileName);
    console.log("Premium PDF erfolgreich generiert.");
    
  } catch (error) {
    console.error("PDF Export Fehler:", error);
    if (typeof window !== 'undefined') alert("Fehler beim PDF-Export.");
  }
}
