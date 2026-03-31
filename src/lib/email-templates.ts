import { FROM_DISP_NAME, FROM_EMAIL } from "./mail";

export const getWelcomeEmailHtml = (userName: string, planName: string) => {
  const isPro = planName.toLowerCase().includes("pro") || planName.toLowerCase().includes("flat");
  const planDisplayName = isPro ? "COMPLIANCE-FLAT (Pro)" : "AUDIT-PRO (Starter)";

  return `
    <!DOCTYPE html>
    <html lang="de">
    <head>
        <meta charset="UTF-8">
        <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f7f9; }
            .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
            .header { background: #0f172a; color: #ffffff; padding: 40px 20px; text-align: center; }
            .header h1 { margin: 0; font-size: 24px; letter-spacing: 2px; text-transform: uppercase; color: #3b82f6; }
            .content { padding: 30px; }
            .plan-badge { display: inline-block; background: #3b82f6; color: white; padding: 5px 15px; border-radius: 20px; font-weight: bold; font-size: 12px; margin-bottom: 20px; }
            .button { display: inline-block; background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 20px; }
            .feature-list { list-style: none; padding: 0; margin: 20px 0; }
            .feature-list li { margin-bottom: 10px; padding-left: 25px; position: relative; }
            .feature-list li::before { content: '✓'; position: absolute; left: 0; color: #3b82f6; font-weight: bold; }
            .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>NIS2-PANIK-ÜBERSETZER</h1>
                <p style="margin-top: 10px; opacity: 0.8;">Vielen Dank für Ihr Vertrauen</p>
            </div>
            <div class="content">
                <div class="plan-badge">${planDisplayName} AKTIVIERT</div>
                <h2>Hallo ${userName || "Compliance-Beauftragter"},</h2>
                <p>Ihre Zahlung war erfolgreich. Wir haben Ihren Account soeben für den vollen Funktionsumfang freigeschaltet.</p>
                
                <p>Das steht Ihnen ab sofort zur Verfügung:</p>
                <ul class="feature-list">
                    <li>Unbegrenzte PDF-Reports (Branded & Detailliert)</li>
                    <li>Spezifische IS-Richtlinien für Ihr Unternehmen</li>
                    <li>Vollständige Risiko-Matrix nach §30 BSIG</li>
                    <li>Maßnahmenkatalog mit Zeit- & Kostenschätzung</li>
                </ul>

                <p>Sie können Ihre Berichte jederzeit in Ihrem Dashboard einsehen und herunterladen:</p>
                
                <center>
                    <a href="https://nis2uebersetzer.dc-infosec.de/dashboard" class="button">ZUM DASHBOARD GEHEN</a>
                </center>

                <p style="margin-top: 30px; font-size: 14px; color: #64748b;">
                    Haben Sie Fragen zur Umsetzung? Antworten Sie einfach auf diese Mail oder kontaktieren Sie uns unter admin@dc-infosec.de.
                </p>
            </div>
            <div class="footer">
                &copy; ${new Date().getFullYear()} NIS2-Panik-Übersetzer | Ein Service der DC-Infosec<br>
                Diese E-Mail wurde automatisch generiert.
            </div>
        </div>
    </body>
    </html>
  `;
};
export const generateReportEmailHtml = (
  userName: string,
  companyName: string,
  betroffenheit: string,
  auditorBrief: string,
  dashboardUrl: string
) => {
  return `
    <!DOCTYPE html>
    <html lang="de">
    <head>
        <meta charset="UTF-8">
        <style>
            body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; background-color: #f4f7f9; }
            .container { max-width: 600px; margin: 20px auto; background: #ffffff; border-radius: 8px; overflow: hidden; box-shadow: 0 4px 15px rgba(0,0,0,0.1); }
            .header { background: #0f172a; color: #ffffff; padding: 40px 20px; text-align: center; }
            .header h1 { margin: 0; font-size: 24px; letter-spacing: 2px; text-transform: uppercase; color: #3b82f6; }
            .content { padding: 30px; }
            .badge { display: inline-block; background: #f59e0b; color: white; padding: 5px 15px; border-radius: 20px; font-weight: bold; font-size: 12px; margin-bottom: 20px; }
            .button { display: inline-block; background: #3b82f6; color: white; padding: 15px 30px; text-decoration: none; border-radius: 5px; font-weight: bold; margin-top: 20px; }
            .brief-box { background: #f8fafc; border-left: 4px solid #3b82f6; padding: 20px; margin: 20px 0; font-style: italic; }
            .footer { background: #f8fafc; padding: 20px; text-align: center; font-size: 12px; color: #64748b; border-top: 1px solid #e2e8f0; }
        </style>
    </head>
    <body>
        <div class="container">
            <div class="header">
                <h1>ZERTIFIZIERTES SECURITY-BOARD</h1>
                <p style="margin-top: 10px; opacity: 0.8;">Ihr NIS2-Compliance Audit Report</p>
            </div>
            <div class="content">
                <div class="badge">ERGEBNIS: ${betroffenheit.toUpperCase()}</div>
                <h2>Sehr geehrte(r) ${userName || "Ansprechpartner"},</h2>
                <p>Der automatische Audit-Prozess für <strong>${companyName}</strong> wurde erfolgreich abgeschlossen.</p>
                
                <p>Nachfolgend finden Sie eine Zusammenfassung unserer Analyse:</p>
                
                <div class="brief-box">
                    ${auditorBrief}
                </div>

                <p>Sie können das vollständige Dokument (PDF) inkl. IS-Richtlinie und Maßnahmenplan in Ihrem Dashboard herunterladen:</p>
                
                <center>
                    <a href="${dashboardUrl}" class="button">VOLLSTÄNDIGEN BERICHT ÖFFNEN</a>
                </center>
            </div>
            <div class="footer">
                &copy; ${new Date().getFullYear()} NIS2-Panik-Übersetzer | Ein Service der DC-Infosec<br>
                Fachliche Aufsicht: IHK Zertifizierter Cybersecurity Advisor
            </div>
        </div>
    </body>
    </html>
  `;
};
