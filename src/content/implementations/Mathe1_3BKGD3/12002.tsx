import { buildStudioExercise } from '@/studio/exercise'
import type { StudioDraft } from '@/studio/draft'

const draft: StudioDraft = {
  "title": "Deckungsbeitrag und Gewinn",
  "duration": 25,
  "partPoints": [
    6,
    2
  ],
  "variants": [
    {
      "intro": {
        "markdown": "Ein Unternehmen stellt drei Produkte her. Für die nächste Periode gelten folgende Werte:\n\n| Produkt | Verkaufspreis je Stück | Variable Kosten je Stück | Absatzmenge |\n|---|---:|---:|---:|\n| A | 18 € | 11 € | 400 Stück |\n| B | 25 € | 28 € | 150 Stück |\n| C | 32 € | 20 € | 200 Stück |\n\nDie Fixkosten betragen 3.600 €. Alle Kosten und Preise sind in Euro angegeben. Bei einer Änderung des Produktionsprogramms bleiben die Fixkosten und die Absatzmengen der übrigen Produkte unverändert.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "Berechne für jedes Produkt den Stückdeckungsbeitrag und den Gesamtdeckungsbeitrag. Bestimme anschließend den Gesamtdeckungsbeitrag des Unternehmens und den Gewinn.",
            "diagram": null
          },
          "solution": {
            "markdown": "Stückdeckungsbeitrag = Verkaufspreis je Stück $-$ variable Kosten je Stück.\n\n- Produkt A: $18\\,€ - 11\\,€ = 7\\,€$ je Stück; $7\\,€ \\cdot 400 = 2.800\\,€$\n- Produkt B: $25\\,€ - 28\\,€ = -3\\,€$ je Stück; $-3\\,€ \\cdot 150 = -450\\,€$\n- Produkt C: $32\\,€ - 20\\,€ = 12\\,€$ je Stück; $12\\,€ \\cdot 200 = 2.400\\,€$\n\nGesamtdeckungsbeitrag: $2.800\\,€ - 450\\,€ + 2.400\\,€ = 4.750\\,€$.\n\nGewinn: $4.750\\,€ - 3.600\\,€ = 1.150\\,€$.",
            "diagram": null
          }
        },
        {
          "question": {
            "markdown": "Welches Produkt sollte aus betriebswirtschaftlicher Sicht aus dem Produktionsprogramm entfernt werden? Begründe deine Entscheidung mit dem Stückdeckungsbeitrag.",
            "diagram": null
          },
          "solution": {
            "markdown": "Produkt B sollte entfernt werden. Sein Stückdeckungsbeitrag beträgt $-3\\,€$. Bei jeder hergestellten Einheit übersteigen die variablen Kosten also den Verkaufspreis. Wenn die übrigen Annahmen unverändert gelten, verbessert sich das Ergebnis durch den Wegfall dieses Produkts.",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "Ein Betrieb stellt drei Produkte her. Für die nächste Periode gelten folgende Werte:\n\n| Produkt | Verkaufspreis je Stück | Variable Kosten je Stück | Absatzmenge |\n|---|---:|---:|---:|\n| A | 14 € | 8 € | 500 Stück |\n| B | 21 € | 24 € | 200 Stück |\n| C | 36 € | 26 € | 100 Stück |\n\nDie Fixkosten betragen 2.900 €. Alle Kosten und Preise sind in Euro angegeben. Bei einer Änderung des Produktionsprogramms bleiben die Fixkosten und die Absatzmengen der übrigen Produkte unverändert.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "Berechne für jedes Produkt den Stückdeckungsbeitrag und den Gesamtdeckungsbeitrag. Bestimme anschließend den Gesamtdeckungsbeitrag des Unternehmens und den Gewinn.",
            "diagram": null
          },
          "solution": {
            "markdown": "Stückdeckungsbeitrag = Verkaufspreis je Stück $-$ variable Kosten je Stück.\n\n- Produkt A: $14\\,€ - 8\\,€ = 6\\,€$ je Stück; $6\\,€ \\cdot 500 = 3.000\\,€$\n- Produkt B: $21\\,€ - 24\\,€ = -3\\,€$ je Stück; $-3\\,€ \\cdot 200 = -600\\,€$\n- Produkt C: $36\\,€ - 26\\,€ = 10\\,€$ je Stück; $10\\,€ \\cdot 100 = 1.000\\,€$\n\nGesamtdeckungsbeitrag: $3.000\\,€ - 600\\,€ + 1.000\\,€ = 3.400\\,€$.\n\nGewinn: $3.400\\,€ - 2.900\\,€ = 500\\,€$.",
            "diagram": null
          }
        },
        {
          "question": {
            "markdown": "Welches Produkt sollte aus betriebswirtschaftlicher Sicht aus dem Produktionsprogramm entfernt werden? Begründe deine Entscheidung mit dem Stückdeckungsbeitrag.",
            "diagram": null
          },
          "solution": {
            "markdown": "Produkt B sollte entfernt werden. Sein Stückdeckungsbeitrag beträgt $-3\\,€$. Bei jeder hergestellten Einheit übersteigen die variablen Kosten also den Verkaufspreis. Wenn die übrigen Annahmen unverändert gelten, verbessert sich das Ergebnis durch den Wegfall dieses Produkts.",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "Ein Unternehmen produziert drei Artikel. Für die nächste Periode gelten folgende Werte:\n\n| Produkt | Verkaufspreis je Stück | Variable Kosten je Stück | Absatzmenge |\n|---|---:|---:|---:|\n| A | 27 € | 15 € | 180 Stück |\n| B | 16 € | 19 € | 300 Stück |\n| C | 40 € | 31 € | 90 Stück |\n\nDie Fixkosten betragen 2.500 €. Alle Kosten und Preise sind in Euro angegeben. Bei einer Änderung des Produktionsprogramms bleiben die Fixkosten und die Absatzmengen der übrigen Produkte unverändert.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "Berechne für jedes Produkt den Stückdeckungsbeitrag und den Gesamtdeckungsbeitrag. Bestimme anschließend den Gesamtdeckungsbeitrag des Unternehmens und den Gewinn.",
            "diagram": null
          },
          "solution": {
            "markdown": "Stückdeckungsbeitrag = Verkaufspreis je Stück $-$ variable Kosten je Stück.\n\n- Produkt A: $27\\,€ - 15\\,€ = 12\\,€$ je Stück; $12\\,€ \\cdot 180 = 2.160\\,€$\n- Produkt B: $16\\,€ - 19\\,€ = -3\\,€$ je Stück; $-3\\,€ \\cdot 300 = -900\\,€$\n- Produkt C: $40\\,€ - 31\\,€ = 9\\,€$ je Stück; $9\\,€ \\cdot 90 = 810\\,€$\n\nGesamtdeckungsbeitrag: $2.160\\,€ - 900\\,€ + 810\\,€ = 2.070\\,€$.\n\nErgebnis nach Abzug der Fixkosten: $2.070\\,€ - 2.500\\,€ = -430\\,€$. Das Unternehmen macht einen Verlust von 430 €.",
            "diagram": null
          }
        },
        {
          "question": {
            "markdown": "Welches Produkt sollte aus betriebswirtschaftlicher Sicht aus dem Produktionsprogramm entfernt werden? Begründe deine Entscheidung mit dem Stückdeckungsbeitrag.",
            "diagram": null
          },
          "solution": {
            "markdown": "Produkt B sollte entfernt werden. Sein Stückdeckungsbeitrag beträgt $-3\\,€$. Bei jeder hergestellten Einheit übersteigen die variablen Kosten also den Verkaufspreis. Wenn die übrigen Annahmen unverändert gelten, verbessert sich das Ergebnis durch den Wegfall dieses Produkts.",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "Ein Hersteller fertigt drei Produktarten. Für die nächste Periode gelten folgende Werte:\n\n| Produkt | Verkaufspreis je Stück | Variable Kosten je Stück | Absatzmenge |\n|---|---:|---:|---:|\n| A | 12 € | 7 € | 600 Stück |\n| B | 30 € | 34 € | 120 Stück |\n| C | 45 € | 29 € | 80 Stück |\n\nDie Fixkosten betragen 3.100 €. Alle Kosten und Preise sind in Euro angegeben. Bei einer Änderung des Produktionsprogramms bleiben die Fixkosten und die Absatzmengen der übrigen Produkte unverändert.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "Berechne für jedes Produkt den Stückdeckungsbeitrag und den Gesamtdeckungsbeitrag. Bestimme anschließend den Gesamtdeckungsbeitrag des Unternehmens und den Gewinn.",
            "diagram": null
          },
          "solution": {
            "markdown": "Stückdeckungsbeitrag = Verkaufspreis je Stück $-$ variable Kosten je Stück.\n\n- Produkt A: $12\\,€ - 7\\,€ = 5\\,€$ je Stück; $5\\,€ \\cdot 600 = 3.000\\,€$\n- Produkt B: $30\\,€ - 34\\,€ = -4\\,€$ je Stück; $-4\\,€ \\cdot 120 = -480\\,€$\n- Produkt C: $45\\,€ - 29\\,€ = 16\\,€$ je Stück; $16\\,€ \\cdot 80 = 1.280\\,€$\n\nGesamtdeckungsbeitrag: $3.000\\,€ - 480\\,€ + 1.280\\,€ = 3.800\\,€$.\n\nGewinn: $3.800\\,€ - 3.100\\,€ = 700\\,€$.",
            "diagram": null
          }
        },
        {
          "question": {
            "markdown": "Welches Produkt sollte aus betriebswirtschaftlicher Sicht aus dem Produktionsprogramm entfernt werden? Begründe deine Entscheidung mit dem Stückdeckungsbeitrag.",
            "diagram": null
          },
          "solution": {
            "markdown": "Produkt B sollte entfernt werden. Sein Stückdeckungsbeitrag beträgt $-4\\,€$. Bei jeder hergestellten Einheit übersteigen die variablen Kosten also den Verkaufspreis. Wenn die übrigen Annahmen unverändert gelten, verbessert sich das Ergebnis durch den Wegfall dieses Produkts.",
            "diagram": null
          }
        }
      ]
    }
  ],
  "original": null,
  "reviewNotes": []
}

export const exercise12002 = buildStudioExercise(draft, {
  "source": "[Grundlagen]",
  "useCalculator": true
})
