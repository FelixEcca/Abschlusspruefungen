import { buildStudioExercise } from '@/studio/exercise'
import type { StudioDraft } from '@/studio/draft'

const draft: StudioDraft = {
  "title": "Kosten berechnen",
  "duration": 15,
  "partPoints": [
    4
  ],
  "variants": [
    {
      "intro": {
        "markdown": "",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "### a)\nEine Druckerei produziert **180 Notizbücher**. Für die Einrichtung der Produktion fallen **42,00 € Fixkosten** an. Die variablen Kosten betragen **1,35 € pro Notizbuch**.\n\nBerechne die Gesamtkosten für diesen Auftrag.",
            "diagram": null
          },
          "solution": {
            "markdown": "Zuerst berechne ich die variablen Kosten:\n$$180\\cdot 1{,}35\\,€=243{,}00\\,€$$\n\nDann addiere ich die Fixkosten:\n$$42{,}00\\,€+243{,}00\\,€=\\boxed{285{,}00\\,€}$$",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "### a)\nEine Bäckerei verpackt **240 Kuchenstücke**. Für die Vorbereitung des Verpackungsplatzes fallen **36,00 € Fixkosten** an. Die variablen Kosten betragen **0,85 € pro Kuchenstück**.\n\nBerechne die Gesamtkosten für diesen Auftrag.",
            "diagram": null
          },
          "solution": {
            "markdown": "Zuerst berechne ich die variablen Kosten:\n$$240\\cdot 0{,}85\\,€=204{,}00\\,€$$\n\nDann addiere ich die Fixkosten:\n$$36{,}00\\,€+204{,}00\\,€=\\boxed{240{,}00\\,€}$$",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "### a)\nEine Werkstatt stellt **125 Kerzen** her. Für das Einrichten der Maschinen fallen **28,00 € Fixkosten** an. Die variablen Kosten betragen **1,60 € pro Kerze**.\n\nBerechne die Gesamtkosten für diesen Auftrag.",
            "diagram": null
          },
          "solution": {
            "markdown": "Zuerst berechne ich die variablen Kosten:\n$$125\\cdot 1{,}60\\,€=200{,}00\\,€$$\n\nDann addiere ich die Fixkosten:\n$$28{,}00\\,€+200{,}00\\,€=\\boxed{228{,}00\\,€}$$",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "### a)\nEin Nähbetrieb fertigt **90 Stofftaschen**. Für die Vorbereitung des Auftrags fallen **55,00 € Fixkosten** an. Die variablen Kosten betragen **2,40 € pro Stofftasche**.\n\nBerechne die Gesamtkosten für diesen Auftrag.",
            "diagram": null
          },
          "solution": {
            "markdown": "Zuerst berechne ich die variablen Kosten:\n$$90\\cdot 2{,}40\\,€=216{,}00\\,€$$\n\nDann addiere ich die Fixkosten:\n$$55{,}00\\,€+216{,}00\\,€=\\boxed{271{,}00\\,€}$$",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "### a)\nEin Blumenladen stellt **160 Blumensträuße** zusammen. Für die Vorbereitung des Arbeitsplatzes fallen **47,00 € Fixkosten** an. Die variablen Kosten betragen **1,25 € pro Blumenstrauß**.\n\nBerechne die Gesamtkosten für diesen Auftrag.",
            "diagram": null
          },
          "solution": {
            "markdown": "Zuerst berechne ich die variablen Kosten:\n$$160\\cdot 1{,}25\\,€=200{,}00\\,€$$\n\nDann addiere ich die Fixkosten:\n$$47{,}00\\,€+200{,}00\\,€=\\boxed{247{,}00\\,€}$$",
            "diagram": null
          }
        }
      ]
    }
  ],
  "original": null,
  "reviewNotes": []
}

export const exercise12001 = buildStudioExercise(draft, {
  "source": "[Grundlagen]",
  "useCalculator": true
})
