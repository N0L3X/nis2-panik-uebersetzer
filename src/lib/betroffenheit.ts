import { Betroffenheit, QuickCheckAnswers, Branche, Mitarbeiter, Umsatz } from "./types";

// NIS2-relevante Sektoren gemäß Anhang I und II NIS2UmsuCG / BSIG
const NIS2_SEKTOREN_WESENTLICH: Branche[] = ["energie", "gesundheit", "logistik", "it_tk"];
const NIS2_SEKTOREN_WICHTIG: Branche[] = ["produktion", "lebensmittel", "kanzlei", "handwerk"];

function getMitarbeiterZahl(ma: Mitarbeiter): number {
  switch (ma) {
    case "<10": return 5;
    case "10-49": return 30;
    case "50-149": return 100;
    case "150-249": return 200;
    case ">=250": return 300;
  }
}

function getUmsatzMio(umsatz: Umsatz): number {
  switch (umsatz) {
    case "<2mio": return 1;
    case "2-10mio": return 6;
    case "10-50mio": return 30;
    case ">50mio": return 75;
  }
}

export function berechneBetroffenheit(answers: QuickCheckAnswers): {
  betroffenheit: Betroffenheit;
  erklaerung: string;
  details: string[];
} {
  const { branche, mitarbeiter, umsatz, zulieferer_kritis } = answers;
  const maZahl = getMitarbeiterZahl(mitarbeiter);
  const umsatzMio = getUmsatzMio(umsatz);
  const details: string[] = [];

  const istNIS2Sektor = NIS2_SEKTOREN_WESENTLICH.includes(branche) || NIS2_SEKTOREN_WICHTIG.includes(branche);
  const istWesentlicherSektor = NIS2_SEKTOREN_WESENTLICH.includes(branche);

  // Prüfung: Wesentliche Einrichtung
  if (istWesentlicherSektor && (maZahl >= 250 || umsatzMio >= 50)) {
    details.push("Ihre Branche zählt zu den Sektoren hoher Kritikalität (Anhang I NIS2UmsuCG).");
    details.push(`Mit ${mitarbeiter} Mitarbeitern und ca. ${umsatz} Umsatz überschreiten Sie die Schwellenwerte für wesentliche Einrichtungen.`);
    details.push("Als wesentliche Einrichtung unterliegen Sie der PROAKTIVEN Aufsicht (Regelmäßige, anlasslose Prüfungen durch das BSI).");
    details.push("Bußgelder: bis zu 10 Mio. € oder 2% des weltweiten Jahresumsatzes (der jeweils höhere Betrag).");
    return {
      betroffenheit: "wesentlich",
      erklaerung: "Ihr Unternehmen ist mit hoher Wahrscheinlichkeit eine wesentliche Einrichtung nach NIS2.",
      details,
    };
  }

  // Prüfung: Wichtige Einrichtung (Sektor + Schwellenwerte)
  if (istNIS2Sektor && (maZahl >= 50 || umsatzMio >= 10)) {
    details.push(`Ihre Branche fällt unter die NIS2-regulierten Sektoren.`);
    details.push(`Mit ${mitarbeiter} Mitarbeitern und ca. ${umsatz} Umsatz erfüllen Sie die Schwellenwerte.`);
    details.push("Als wichtige Einrichtung unterliegen Sie der REAKTIVEN Aufsicht (Prüfungen durch das BSI erfolgen erst nach einem Sicherheitsvorfall oder bei Beschwerden). Die zu ergreifenden Maßnahmen nach §30 sind jedoch identisch.");
    details.push("Bußgelder: bis zu 7 Mio. € oder 1,4% des weltweiten Jahresumsatzes (der jeweils höhere Betrag).");
    return {
      betroffenheit: "wichtig",
      erklaerung: "Ihr Unternehmen ist mit hoher Wahrscheinlichkeit eine wichtige Einrichtung nach NIS2.",
      details,
    };
  }

  // Prüfung: Kleine Unternehmen in NIS2-Sektoren
  if (istNIS2Sektor && (maZahl >= 10 || umsatzMio >= 2)) {
    details.push(`Ihre Branche fällt grundsätzlich unter NIS2.`);
    details.push(`Sie liegen knapp unter den Hauptschwellenwerten, könnten aber als wichtige Einrichtung eingestuft werden.`);
    
    if (zulieferer_kritis === "ja_direkt" || zulieferer_kritis === "ja_indirekt") {
      details.push("⚠️ Zusätzlich: Als Zulieferer einer KRITIS-relevanten Organisation gelten für Sie Lieferketten-Pflichten.");
      return {
        betroffenheit: "wichtig",
        erklaerung: "Durch Ihre Branche und Lieferketten-Rolle sind Sie wahrscheinlich eine wichtige Einrichtung.",
        details,
      };
    }

    return {
      betroffenheit: "wichtig",
      erklaerung: "Ihr Unternehmen könnte als wichtige Einrichtung eingestuft werden.",
      details,
    };
  }

  // Prüfung: Lieferketten-Betroffenheit (unabhängig von Sektor/Größe)
  if (zulieferer_kritis === "ja_direkt" || zulieferer_kritis === "ja_indirekt") {
    details.push("Auch wenn Ihr Unternehmen nicht direkt unter die NIS2-Schwellenwerte fällt:");
    details.push("Als Zulieferer oder Dienstleister eines NIS2-pflichtigen Unternehmens müssen Sie Sicherheitsanforderungen aus der Lieferkette erfüllen (§30 Abs. 2 Nr. 4 BSIG).");
    details.push("Ihr Auftraggeber wird voraussichtlich vertragliche Sicherheits-Nachweise von Ihnen verlangen.");
    return {
      betroffenheit: "lieferkette",
      erklaerung: "Sie sind über die Lieferketten-Pflicht von NIS2 betroffen.",
      details,
    };
  }

  // Nicht betroffen (aber trotzdem nützlich)
  details.push("Nach aktuellem Stand fallen Sie wahrscheinlich nicht direkt unter die NIS2-Pflichten.");
  details.push(`ABER: IT-Sicherheit ist auch ohne NIS2 gesch\u00e4ftskritisch. DSGVO Art. 32 verlangt ebenfalls \u201eangemessene technische und organisatorische Ma\u00dfnahmen\u201c.`);
  details.push("Außerdem kann sich Ihre Einstufung ändern, wenn Sie wachsen oder neue Kunden im KRITIS-Bereich gewinnen.");
  return {
    betroffenheit: "nicht_betroffen",
    erklaerung: "Ihr Unternehmen ist aktuell wahrscheinlich nicht direkt von NIS2 betroffen.",
    details,
  };
}
