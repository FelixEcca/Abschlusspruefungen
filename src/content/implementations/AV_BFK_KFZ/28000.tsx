import { buildStudioExercise } from '@/studio/exercise'
import type { StudioDraft } from '@/studio/draft'

const draft: StudioDraft = {
  title: 'Entschlüsselung einer Reifenbezeichnung',
  duration: 15,
  partPoints: [6],
  variants: [
    {
      intro: {
        markdown: '',
        diagram: null,
      },
      parts: [
        {
          question: {
            markdown:
              'Entschlüssle die Reifenbezeichnung **225 / 50 R 17 94 W**. Nutze das Tabellenbuch.\n\nGib zu jeder Angabe die Bedeutung und den Wert in der Originaleinheit an. Rechne Längen zusätzlich in Millimeter um.\n\n225:\n\n50:\n\nR:\n\n17:\n\n94:\n\nW:',
            diagram: null,
          },
          solution: {
            markdown:
              '225: Reifenbreite: $225\\,\\mathrm{mm}$.\n\n50: Querschnittsverhältnis: $50\\,\\%$. Die Flankenhöhe beträgt $225\\,\\mathrm{mm} \\cdot 0{,}50 = 112{,}5\\,\\mathrm{mm}$.\n\nR: Radialreifen. Das ist eine Bauart und keine Länge.\n\n17: Felgendurchmesser: $17\\,\\mathrm{Zoll}$. $17 \\cdot 25{,}4\\,\\mathrm{mm} = 431{,}8\\,\\mathrm{mm}$.\n\n94: Tragfähigkeitskennzahl. Laut Tabelle entspricht sie $670\\,\\mathrm{kg}$.\n\nW: Geschwindigkeitskennzeichen. Es steht für eine zulässige Höchstgeschwindigkeit von $270\\,\\mathrm{km/h}$.\n\nR, 94 und W sind keine Längen und lassen sich nicht in Millimeter umrechnen.',
            diagram: null,
          },
        },
      ],
    },
    {
      intro: {
        markdown: '',
        diagram: null,
      },
      parts: [
        {
          question: {
            markdown:
              'Entschlüssle die Reifenbezeichnung **205 / 55 R 16 91 V**. Nutze das Tabellenbuch.\n\nGib zu jeder Angabe die Bedeutung und den Wert in der Originaleinheit an. Rechne Längen zusätzlich in Millimeter um.\n\n205:\n\n55:\n\nR:\n\n16:\n\n91:\n\nV:',
            diagram: null,
          },
          solution: {
            markdown:
              '205: Reifenbreite: $205\\,\\mathrm{mm}$.\n\n55: Querschnittsverhältnis: $55\\,\\%$. Die Flankenhöhe beträgt $205\\,\\mathrm{mm} \\cdot 0{,}55 = 112{,}75\\,\\mathrm{mm}$.\n\nR: Radialreifen. Das ist eine Bauart und keine Länge.\n\n16: Felgendurchmesser: $16\\,\\mathrm{Zoll}$. $16 \\cdot 25{,}4\\,\\mathrm{mm} = 406{,}4\\,\\mathrm{mm}$.\n\n91: Tragfähigkeitskennzahl. Laut Tabelle entspricht sie $615\\,\\mathrm{kg}$.\n\nV: Geschwindigkeitskennzeichen. Es steht für eine zulässige Höchstgeschwindigkeit von $240\\,\\mathrm{km/h}$.\n\nR, 91 und V sind keine Längen und lassen sich nicht in Millimeter umrechnen.',
            diagram: null,
          },
        },
      ],
    },
    {
      intro: {
        markdown: '',
        diagram: null,
      },
      parts: [
        {
          question: {
            markdown:
              'Entschlüssle die Reifenbezeichnung **195 / 65 R 15 91 H**. Nutze das Tabellenbuch.\n\nGib zu jeder Angabe die Bedeutung und den Wert in der Originaleinheit an. Rechne Längen zusätzlich in Millimeter um.\n\n195:\n\n65:\n\nR:\n\n15:\n\n91:\n\nH:',
            diagram: null,
          },
          solution: {
            markdown:
              '195: Reifenbreite: $195\\,\\mathrm{mm}$.\n\n65: Querschnittsverhältnis: $65\\,\\%$. Die Flankenhöhe beträgt $195\\,\\mathrm{mm} \\cdot 0{,}65 = 126{,}75\\,\\mathrm{mm}$.\n\nR: Radialreifen. Das ist eine Bauart und keine Länge.\n\n15: Felgendurchmesser: $15\\,\\mathrm{Zoll}$. $15 \\cdot 25{,}4\\,\\mathrm{mm} = 381\\,\\mathrm{mm}$.\n\n91: Tragfähigkeitskennzahl. Laut Tabelle entspricht sie $615\\,\\mathrm{kg}$.\n\nH: Geschwindigkeitskennzeichen. Es steht für eine zulässige Höchstgeschwindigkeit von $210\\,\\mathrm{km/h}$.\n\nR, 91 und H sind keine Längen und lassen sich nicht in Millimeter umrechnen.',
            diagram: null,
          },
        },
      ],
    },
    {
      intro: {
        markdown: '',
        diagram: null,
      },
      parts: [
        {
          question: {
            markdown:
              'Entschlüssle die Reifenbezeichnung **215 / 60 R 16 95 V**. Nutze das Tabellenbuch.\n\nGib zu jeder Angabe die Bedeutung und den Wert in der Originaleinheit an. Rechne Längen zusätzlich in Millimeter um.\n\n215:\n\n60:\n\nR:\n\n16:\n\n95:\n\nV:',
            diagram: null,
          },
          solution: {
            markdown:
              '215: Reifenbreite: $215\\,\\mathrm{mm}$.\n\n60: Querschnittsverhältnis: $60\\,\\%$. Die Flankenhöhe beträgt $215\\,\\mathrm{mm} \\cdot 0{,}60 = 129\\,\\mathrm{mm}$.\n\nR: Radialreifen. Das ist eine Bauart und keine Länge.\n\n16: Felgendurchmesser: $16\\,\\mathrm{Zoll}$. $16 \\cdot 25{,}4\\,\\mathrm{mm} = 406{,}4\\,\\mathrm{mm}$.\n\n95: Tragfähigkeitskennzahl. Laut Tabelle entspricht sie $690\\,\\mathrm{kg}$.\n\nV: Geschwindigkeitskennzeichen. Es steht für eine zulässige Höchstgeschwindigkeit von $240\\,\\mathrm{km/h}$.\n\nR, 95 und V sind keine Längen und lassen sich nicht in Millimeter umrechnen.',
            diagram: null,
          },
        },
      ],
    },
    {
      intro: {
        markdown: '',
        diagram: null,
      },
      parts: [
        {
          question: {
            markdown:
              'Entschlüssle die Reifenbezeichnung **185 / 65 R 15 88 T**. Nutze das Tabellenbuch.\n\nGib zu jeder Angabe die Bedeutung und den Wert in der Originaleinheit an. Rechne Längen zusätzlich in Millimeter um.\n\n185:\n\n65:\n\nR:\n\n15:\n\n88:\n\nT:',
            diagram: null,
          },
          solution: {
            markdown:
              '185: Reifenbreite: $185\\,\\mathrm{mm}$.\n\n65: Querschnittsverhältnis: $65\\,\\%$. Die Flankenhöhe beträgt $185\\,\\mathrm{mm} \\cdot 0{,}65 = 120{,}25\\,\\mathrm{mm}$.\n\nR: Radialreifen. Das ist eine Bauart und keine Länge.\n\n15: Felgendurchmesser: $15\\,\\mathrm{Zoll}$. $15 \\cdot 25{,}4\\,\\mathrm{mm} = 381\\,\\mathrm{mm}$.\n\n88: Tragfähigkeitskennzahl. Laut Tabelle entspricht sie $560\\,\\mathrm{kg}$.\n\nT: Geschwindigkeitskennzeichen. Es steht für eine zulässige Höchstgeschwindigkeit von $190\\,\\mathrm{km/h}$.\n\nR, 88 und T sind keine Längen und lassen sich nicht in Millimeter umrechnen.',
            diagram: null,
          },
        },
      ],
    },
    {
      intro: {
        markdown: '',
        diagram: null,
      },
      parts: [
        {
          question: {
            markdown:
              'Entschlüssle die Reifenbezeichnung **235 / 55 R 18 100 V**. Nutze das Tabellenbuch.\n\nGib zu jeder Angabe die Bedeutung und den Wert in der Originaleinheit an. Rechne Längen zusätzlich in Millimeter um.\n\n235:\n\n55:\n\nR:\n\n18:\n\n100:\n\nV:',
            diagram: null,
          },
          solution: {
            markdown:
              '235: Reifenbreite: $235\\,\\mathrm{mm}$.\n\n55: Querschnittsverhältnis: $55\\,\\%$. Die Flankenhöhe beträgt $235\\,\\mathrm{mm} \\cdot 0{,}55 = 129{,}25\\,\\mathrm{mm}$.\n\nR: Radialreifen. Das ist eine Bauart und keine Länge.\n\n18: Felgendurchmesser: $18\\,\\mathrm{Zoll}$. $18 \\cdot 25{,}4\\,\\mathrm{mm} = 457{,}2\\,\\mathrm{mm}$.\n\n100: Tragfähigkeitskennzahl. Laut Tabelle entspricht sie $800\\,\\mathrm{kg}$.\n\nV: Geschwindigkeitskennzeichen. Es steht für eine zulässige Höchstgeschwindigkeit von $240\\,\\mathrm{km/h}$.\n\nR, 100 und V sind keine Längen und lassen sich nicht in Millimeter umrechnen.',
            diagram: null,
          },
        },
      ],
    },
  ],
  original: null,
  reviewNotes: [],
}

export const exercise28000 = buildStudioExercise(draft, {
  source: '[Grundlagen]',
  useCalculator: true,
})
