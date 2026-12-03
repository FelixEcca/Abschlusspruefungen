import { buildStudioExercise } from '@/studio/exercise'
import type { StudioDraft } from '@/studio/draft'

const draft: StudioDraft = {
  "title": "Teilen von Längen",
  "duration": 10,
  "partPoints": [
    2
  ],
  "variants": [
    {
      "intro": {
        "markdown": "**Merksatz:** Für jedes Teilstück wird die Sägeschnittbreite mitgerechnet. Teile die Gesamtlänge durch Teilstücklänge plus Sägeschnittbreite. Die ganze Zahl gibt die Teilstückzahl an. Der Rest ist die Reststücklänge.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "Eine Rundstahlstange ist $3000\\,\\mathrm{mm}$ lang. Ein Teilstück soll $148\\,\\mathrm{mm}$ lang sein. Die Sägeschnittbreite beträgt $2\\,\\mathrm{mm}$. Berechnen Sie die Teilstückzahl $z$ und die Reststücklänge $l_t$.",
            "diagram": null
          },
          "solution": {
            "markdown": "Pro Teilstück werden $148\\,\\mathrm{mm}+2\\,\\mathrm{mm}=150\\,\\mathrm{mm}$ benötigt.\n\n$$z=3000:150=20$$\n\n$$l_t=3000-20\\cdot150=0\\,\\mathrm{mm}$$\n\nEs entstehen **20 Teilstücke**. Die Reststücklänge beträgt **$0\\,\\mathrm{mm}$**.",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "**Merksatz:** Für jedes Teilstück wird die Sägeschnittbreite mitgerechnet. Teile die Gesamtlänge durch Teilstücklänge plus Sägeschnittbreite. Die ganze Zahl gibt die Teilstückzahl an. Der Rest ist die Reststücklänge.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "Eine Rundstahlstange ist $2500\\,\\mathrm{mm}$ lang. Ein Teilstück soll $120\\,\\mathrm{mm}$ lang sein. Die Sägeschnittbreite beträgt $3\\,\\mathrm{mm}$. Berechnen Sie die Teilstückzahl $z$ und die Reststücklänge $l_t$.",
            "diagram": null
          },
          "solution": {
            "markdown": "Pro Teilstück werden $120\\,\\mathrm{mm}+3\\,\\mathrm{mm}=123\\,\\mathrm{mm}$ benötigt.\n\n$$z=\\lfloor2500:123\\rfloor=20$$\n\n$$l_t=2500-20\\cdot123=40\\,\\mathrm{mm}$$\n\nEs entstehen **20 Teilstücke**. Die Reststücklänge beträgt **$40\\,\\mathrm{mm}$**.",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "**Merksatz:** Für jedes Teilstück wird die Sägeschnittbreite mitgerechnet. Teile die Gesamtlänge durch Teilstücklänge plus Sägeschnittbreite. Die ganze Zahl gibt die Teilstückzahl an. Der Rest ist die Reststücklänge.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "Eine Rundstahlstange ist $1800\\,\\mathrm{mm}$ lang. Ein Teilstück soll $85\\,\\mathrm{mm}$ lang sein. Die Sägeschnittbreite beträgt $2\\,\\mathrm{mm}$. Berechnen Sie die Teilstückzahl $z$ und die Reststücklänge $l_t$.",
            "diagram": null
          },
          "solution": {
            "markdown": "Pro Teilstück werden $85\\,\\mathrm{mm}+2\\,\\mathrm{mm}=87\\,\\mathrm{mm}$ benötigt.\n\n$$z=\\lfloor1800:87\\rfloor=20$$\n\n$$l_t=1800-20\\cdot87=60\\,\\mathrm{mm}$$\n\nEs entstehen **20 Teilstücke**. Die Reststücklänge beträgt **$60\\,\\mathrm{mm}$**.",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "**Merksatz:** Für jedes Teilstück wird die Sägeschnittbreite mitgerechnet. Teile die Gesamtlänge durch Teilstücklänge plus Sägeschnittbreite. Die ganze Zahl gibt die Teilstückzahl an. Der Rest ist die Reststücklänge.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "Eine Rundstahlstange ist $2400\\,\\mathrm{mm}$ lang. Ein Teilstück soll $155\\,\\mathrm{mm}$ lang sein. Die Sägeschnittbreite beträgt $2\\,\\mathrm{mm}$. Berechnen Sie die Teilstückzahl $z$ und die Reststücklänge $l_t$.",
            "diagram": null
          },
          "solution": {
            "markdown": "Pro Teilstück werden $155\\,\\mathrm{mm}+2\\,\\mathrm{mm}=157\\,\\mathrm{mm}$ benötigt.\n\n$$z=\\lfloor2400:157\\rfloor=15$$\n\n$$l_t=2400-15\\cdot157=45\\,\\mathrm{mm}$$\n\nEs entstehen **15 Teilstücke**. Die Reststücklänge beträgt **$45\\,\\mathrm{mm}$**.",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "**Merksatz:** Für jedes Teilstück wird die Sägeschnittbreite mitgerechnet. Teile die Gesamtlänge durch Teilstücklänge plus Sägeschnittbreite. Die ganze Zahl gibt die Teilstückzahl an. Der Rest ist die Reststücklänge.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "Eine Rundstahlstange ist $3200\\,\\mathrm{mm}$ lang. Ein Teilstück soll $132\\,\\mathrm{mm}$ lang sein. Die Sägeschnittbreite beträgt $4\\,\\mathrm{mm}$. Berechnen Sie die Teilstückzahl $z$ und die Reststücklänge $l_t$.",
            "diagram": null
          },
          "solution": {
            "markdown": "Pro Teilstück werden $132\\,\\mathrm{mm}+4\\,\\mathrm{mm}=136\\,\\mathrm{mm}$ benötigt.\n\n$$z=\\lfloor3200:136\\rfloor=23$$\n\n$$l_t=3200-23\\cdot136=72\\,\\mathrm{mm}$$\n\nEs entstehen **23 Teilstücke**. Die Reststücklänge beträgt **$72\\,\\mathrm{mm}$**.",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "**Merksatz:** Für jedes Teilstück wird die Sägeschnittbreite mitgerechnet. Teile die Gesamtlänge durch Teilstücklänge plus Sägeschnittbreite. Die ganze Zahl gibt die Teilstückzahl an. Der Rest ist die Reststücklänge.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "Eine Rundstahlstange ist $2100\\,\\mathrm{mm}$ lang. Ein Teilstück soll $98\\,\\mathrm{mm}$ lang sein. Die Sägeschnittbreite beträgt $3\\,\\mathrm{mm}$. Berechnen Sie die Teilstückzahl $z$ und die Reststücklänge $l_t$.",
            "diagram": null
          },
          "solution": {
            "markdown": "Pro Teilstück werden $98\\,\\mathrm{mm}+3\\,\\mathrm{mm}=101\\,\\mathrm{mm}$ benötigt.\n\n$$z=\\lfloor2100:101\\rfloor=20$$\n\n$$l_t=2100-20\\cdot101=80\\,\\mathrm{mm}$$\n\nEs entstehen **20 Teilstücke**. Die Reststücklänge beträgt **$80\\,\\mathrm{mm}$**.",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "**Merksatz:** Für jedes Teilstück wird die Sägeschnittbreite mitgerechnet. Teile die Gesamtlänge durch Teilstücklänge plus Sägeschnittbreite. Die ganze Zahl gibt die Teilstückzahl an. Der Rest ist die Reststücklänge.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "Eine Rundstahlstange ist $2750\\,\\mathrm{mm}$ lang. Ein Teilstück soll $145\\,\\mathrm{mm}$ lang sein. Die Sägeschnittbreite beträgt $2\\,\\mathrm{mm}$. Berechnen Sie die Teilstückzahl $z$ und die Reststücklänge $l_t$.",
            "diagram": null
          },
          "solution": {
            "markdown": "Pro Teilstück werden $145\\,\\mathrm{mm}+2\\,\\mathrm{mm}=147\\,\\mathrm{mm}$ benötigt.\n\n$$z=\\lfloor2750:147\\rfloor=18$$\n\n$$l_t=2750-18\\cdot147=104\\,\\mathrm{mm}$$\n\nEs entstehen **18 Teilstücke**. Die Reststücklänge beträgt **$104\\,\\mathrm{mm}$**.",
            "diagram": null
          }
        }
      ]
    }
  ],
  "original": null,
  "reviewNotes": []
}

export const exercise19500 = buildStudioExercise(draft, {
  "source": "[Grundlagen]",
  "useCalculator": true
})
