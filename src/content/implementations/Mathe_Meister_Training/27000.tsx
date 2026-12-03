import { buildStudioExercise } from '@/studio/exercise'
import type { StudioDraft } from '@/studio/draft'

const draft: StudioDraft = {
  "title": "Äquivalenzumformungen",
  "duration": 60,
  "partPoints": [
    6,
    6,
    12
  ],
  "variants": [
    {
      "intro": {
        "markdown": "Bei einer Äquivalenzumformung führst du auf beiden Seiten einer Gleichung dieselbe erlaubte Rechenoperation aus. Addieren oder subtrahieren darfst du auf beiden Seiten; multiplizieren oder dividieren darfst du mit derselben Zahl, sofern sie nicht 0 ist. Ziel ist, die gesuchte Variable allein auf eine Seite zu bringen. Löse die Aufgaben und notiere bei den technischen Situationen zuerst eine passende Gleichung.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "**Aufgabe 1: Einfache lineare Gleichungen**  \nLöse die Gleichungen. Schreibe die wesentlichen Umformungsschritte auf.\n\n a) $x+14=39$  \n b) $x-6{,}5=11{,}5$  \n c) $5x=85$  \n d) $\\frac{x}{4}=13$  \n e) $-4x=28$  \n f) $0{,}25x=9$",
            "diagram": null
          },
          "solution": {
            "markdown": "**Lösungen**\n\n a) $x+14=39 \\;|\\,-14 \\Rightarrow x=25$  \n b) $x-6{,}5=11{,}5 \\;|\\,+6{,}5 \\Rightarrow x=18$  \n c) $5x=85 \\;|\\,:5 \\Rightarrow x=17$  \n d) $\\frac{x}{4}=13 \\;|\\,\\cdot 4 \\Rightarrow x=52$  \n e) $-4x=28 \\;|\\,:(-4) \\Rightarrow x=-7$  \n f) $0{,}25x=9 \\;|\\,:0{,}25 \\Rightarrow x=36$",
            "diagram": null
          }
        },
        {
          "question": {
            "markdown": "**Aufgabe 2: Gleichungen mit Klammern und Variablen auf beiden Seiten**  \nLöse die Gleichungen. Schreibe die wesentlichen Umformungsschritte auf.\n\n a) $3(x+12)=81$  \n b) $5x+19=124$  \n c) $7x-14=3x+22$  \n d) $2(3x-4)=4x+18$  \n e) $0{,}3x+5=0{,}6x-4$  \n f) $15-2(x-4)=3x$",
            "diagram": null
          },
          "solution": {
            "markdown": "**Lösungen**\n\n a) $3(x+12)=81 \\;|\\,:3 \\Rightarrow x+12=27 \\;|\\,-12 \\Rightarrow x=15$  \n b) $5x+19=124 \\;|\\,-19 \\Rightarrow 5x=105 \\;|\\,:5 \\Rightarrow x=21$  \n c) $7x-14=3x+22 \\;|\\,-3x \\Rightarrow 4x-14=22 \\;|\\,+14 \\Rightarrow 4x=36 \\;|\\,:4 \\Rightarrow x=9$  \n d) $2(3x-4)=4x+18 \\Rightarrow 6x-8=4x+18 \\;|\\,-4x \\Rightarrow 2x-8=18 \\;|\\,+8 \\Rightarrow 2x=26 \\;|\\,:2 \\Rightarrow x=13$  \n e) $0{,}3x+5=0{,}6x-4 \\;|\\,-0{,}3x \\Rightarrow 5=0{,}3x-4 \\;|\\,+4 \\Rightarrow 9=0{,}3x \\;|\\,:0{,}3 \\Rightarrow x=30$  \n f) $15-2(x-4)=3x \\Rightarrow 23-2x=3x \\;|\\,+2x \\Rightarrow 23=5x \\;|\\,:5 \\Rightarrow x=4{,}6$",
            "diagram": null
          }
        },
        {
          "question": {
            "markdown": "**Aufgabe 3: Technische Anwendungsaufgaben**  \nStelle jeweils eine Gleichung auf und löse sie. Gib die gesuchte Größe mit passender Einheit an.\n\n a) In einem Schaltschrank bleiben 24 mm Reserve. Dazu kommen $x$ Klemmen mit jeweils 7 mm Breite. Die gesamte Breite beträgt 157 mm. Wie viele Klemmen sind verbaut?  \n b) Eine CNC-Bearbeitung benötigt 22 min Rüstzeit und 7 min pro Teil. Insgesamt dauert der Auftrag 155 min. Wie viele Teile werden gefertigt?  \n c) Ein Motor nimmt bei 36 V eine Leistung von 252 W auf. Es gilt $P=U\\cdot I$. Bestimme den Strom $I$.  \n d) Nach dem Abdrehen um 0,4 mm hat eine Welle einen Durchmesser von 18,6 mm. Welchen Durchmesser hatte sie ursprünglich?  \n e) Nach der Entnahme von 15 Baugruppen sind noch 53 Stück auf Lager. Wie hoch war der Anfangsbestand?  \n f) Die Kosten eines Auftrags werden mit $K=90+16x$ berechnet. Die Gesamtkosten betragen 410 €. Bestimme $x$.",
            "diagram": null
          },
          "solution": {
            "markdown": "**Lösungen**\n\n a) $24+7x=157 \\;|\\,-24 \\Rightarrow 7x=133 \\;|\\,:7 \\Rightarrow x=19$. Es sind **19 Klemmen** verbaut.  \n b) $22+7x=155 \\;|\\,-22 \\Rightarrow 7x=133 \\;|\\,:7 \\Rightarrow x=19$. Es werden **19 Teile** gefertigt.  \n c) $P=U\\cdot I$, also $I=\\frac{P}{U}=\\frac{252\\,\\mathrm{W}}{36\\,\\mathrm{V}}=7\\,\\mathrm{A}$.  \n d) $d+0{,}4\\,\\mathrm{mm}=18{,}6\\,\\mathrm{mm} \\;|\\,-0{,}4\\,\\mathrm{mm} \\Rightarrow d=18{,}2\\,\\mathrm{mm}$.  \n e) $x-15=53 \\;|\\,+15 \\Rightarrow x=68$. Der Anfangsbestand betrug **68 Baugruppen**.  \n f) $90+16x=410 \\;|\\,-90 \\Rightarrow 16x=320 \\;|\\,:16 \\Rightarrow x=20$.",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "Bei einer Äquivalenzumformung führst du auf beiden Seiten einer Gleichung dieselbe erlaubte Rechenoperation aus. Addieren oder subtrahieren darfst du auf beiden Seiten; multiplizieren oder dividieren darfst du mit derselben Zahl, sofern sie nicht 0 ist. Ziel ist, die gesuchte Variable allein auf eine Seite zu bringen. Löse die Aufgaben und notiere bei den technischen Situationen zuerst eine passende Gleichung.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "**Aufgabe 1: Einfache lineare Gleichungen**  \nLöse die Gleichungen. Schreibe die wesentlichen Umformungsschritte auf.\n\n a) $x+23=51$  \n b) $x-8{,}4=10{,}6$  \n c) $6x=102$  \n d) $\\frac{x}{3}=14$  \n e) $-5x=35$  \n f) $0{,}4x=14$",
            "diagram": null
          },
          "solution": {
            "markdown": "**Lösungen**\n\n a) $x+23=51 \\;|\\,-23 \\Rightarrow x=28$  \n b) $x-8{,}4=10{,}6 \\;|\\,+8{,}4 \\Rightarrow x=19$  \n c) $6x=102 \\;|\\,:6 \\Rightarrow x=17$  \n d) $\\frac{x}{3}=14 \\;|\\,\\cdot 3 \\Rightarrow x=42$  \n e) $-5x=35 \\;|\\,:(-5) \\Rightarrow x=-7$  \n f) $0{,}4x=14 \\;|\\,:0{,}4 \\Rightarrow x=35$",
            "diagram": null
          }
        },
        {
          "question": {
            "markdown": "**Aufgabe 2: Gleichungen mit Klammern und Variablen auf beiden Seiten**  \nLöse die Gleichungen. Schreibe die wesentlichen Umformungsschritte auf.\n\n a) $4(x+9)=92$  \n b) $7x+16=135$  \n c) $5x-20=2x+25$  \n d) $2(4x-3)=5x+18$  \n e) $0{,}2x+7=0{,}5x-2$  \n f) $20-3(x-2)=2x$",
            "diagram": null
          },
          "solution": {
            "markdown": "**Lösungen**\n\n a) $4(x+9)=92 \\;|\\,:4 \\Rightarrow x+9=23 \\;|\\,-9 \\Rightarrow x=14$  \n b) $7x+16=135 \\;|\\,-16 \\Rightarrow 7x=119 \\;|\\,:7 \\Rightarrow x=17$  \n c) $5x-20=2x+25 \\;|\\,-2x \\Rightarrow 3x-20=25 \\;|\\,+20 \\Rightarrow 3x=45 \\;|\\,:3 \\Rightarrow x=15$  \n d) $2(4x-3)=5x+18 \\Rightarrow 8x-6=5x+18 \\;|\\,-5x \\Rightarrow 3x-6=18 \\;|\\,+6 \\Rightarrow 3x=24 \\;|\\,:3 \\Rightarrow x=8$  \n e) $0{,}2x+7=0{,}5x-2 \\;|\\,-0{,}2x \\Rightarrow 7=0{,}3x-2 \\;|\\,+2 \\Rightarrow 9=0{,}3x \\;|\\,:0{,}3 \\Rightarrow x=30$  \n f) $20-3(x-2)=2x \\Rightarrow 26-3x=2x \\;|\\,+3x \\Rightarrow 26=5x \\;|\\,:5 \\Rightarrow x=5{,}2$",
            "diagram": null
          }
        },
        {
          "question": {
            "markdown": "**Aufgabe 3: Technische Anwendungsaufgaben**  \nStelle jeweils eine Gleichung auf und löse sie. Gib die gesuchte Größe mit passender Einheit an.\n\n a) In einem Schaltschrank bleiben 18 mm Reserve. Dazu kommen $x$ Klemmen mit jeweils 6 mm Breite. Die gesamte Breite beträgt 144 mm. Wie viele Klemmen sind verbaut?  \n b) Eine CNC-Bearbeitung benötigt 30 min Rüstzeit und 5 min pro Teil. Insgesamt dauert der Auftrag 135 min. Wie viele Teile werden gefertigt?  \n c) Ein Motor nimmt bei 48 V eine Leistung von 288 W auf. Es gilt $P=U\\cdot I$. Bestimme den Strom $I$.  \n d) Nach dem Abdrehen um 0,75 mm hat eine Welle einen Durchmesser von 24,25 mm. Welchen Durchmesser hatte sie ursprünglich?  \n e) Nach der Entnahme von 18 Baugruppen sind noch 62 Stück auf Lager. Wie hoch war der Anfangsbestand?  \n f) Die Kosten eines Auftrags werden mit $K=150+15x$ berechnet. Die Gesamtkosten betragen 465 €. Bestimme $x$.",
            "diagram": null
          },
          "solution": {
            "markdown": "**Lösungen**\n\n a) $18+6x=144 \\;|\\,-18 \\Rightarrow 6x=126 \\;|\\,:6 \\Rightarrow x=21$. Es sind **21 Klemmen** verbaut.  \n b) $30+5x=135 \\;|\\,-30 \\Rightarrow 5x=105 \\;|\\,:5 \\Rightarrow x=21$. Es werden **21 Teile** gefertigt.  \n c) $I=\\frac{P}{U}=\\frac{288\\,\\mathrm{W}}{48\\,\\mathrm{V}}=6\\,\\mathrm{A}$.  \n d) $d+0{,}75\\,\\mathrm{mm}=24{,}25\\,\\mathrm{mm} \\;|\\,-0{,}75\\,\\mathrm{mm} \\Rightarrow d=23{,}5\\,\\mathrm{mm}$.  \n e) $x-18=62 \\;|\\,+18 \\Rightarrow x=80$. Der Anfangsbestand betrug **80 Baugruppen**.  \n f) $150+15x=465 \\;|\\,-150 \\Rightarrow 15x=315 \\;|\\,:15 \\Rightarrow x=21$.",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "Bei einer Äquivalenzumformung führst du auf beiden Seiten einer Gleichung dieselbe erlaubte Rechenoperation aus. Addieren oder subtrahieren darfst du auf beiden Seiten; multiplizieren oder dividieren darfst du mit derselben Zahl, sofern sie nicht 0 ist. Ziel ist, die gesuchte Variable allein auf eine Seite zu bringen. Löse die Aufgaben und notiere bei den technischen Situationen zuerst eine passende Gleichung.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "**Aufgabe 1: Einfache lineare Gleichungen**  \nLöse die Gleichungen. Schreibe die wesentlichen Umformungsschritte auf.\n\n a) $x+16=44$  \n b) $x-9{,}5=14{,}5$  \n c) $7x=119$  \n d) $\\frac{x}{6}=8$  \n e) $-2x=34$  \n f) $0{,}2x=11$",
            "diagram": null
          },
          "solution": {
            "markdown": "**Lösungen**\n\n a) $x+16=44 \\;|\\,-16 \\Rightarrow x=28$  \n b) $x-9{,}5=14{,}5 \\;|\\,+9{,}5 \\Rightarrow x=24$  \n c) $7x=119 \\;|\\,:7 \\Rightarrow x=17$  \n d) $\\frac{x}{6}=8 \\;|\\,\\cdot 6 \\Rightarrow x=48$  \n e) $-2x=34 \\;|\\,:(-2) \\Rightarrow x=-17$  \n f) $0{,}2x=11 \\;|\\,:0{,}2 \\Rightarrow x=55$",
            "diagram": null
          }
        },
        {
          "question": {
            "markdown": "**Aufgabe 2: Gleichungen mit Klammern und Variablen auf beiden Seiten**  \nLöse die Gleichungen. Schreibe die wesentlichen Umformungsschritte auf.\n\n a) $5(x+8)=105$  \n b) $8x+31=175$  \n c) $6x-15=2x+29$  \n d) $4(2x-3)=5x+21$  \n e) $0{,}4x+3=0{,}7x-6$  \n f) $18-2(x-5)=3x$",
            "diagram": null
          },
          "solution": {
            "markdown": "**Lösungen**\n\n a) $5(x+8)=105 \\;|\\,:5 \\Rightarrow x+8=21 \\;|\\,-8 \\Rightarrow x=13$  \n b) $8x+31=175 \\;|\\,-31 \\Rightarrow 8x=144 \\;|\\,:8 \\Rightarrow x=18$  \n c) $6x-15=2x+29 \\;|\\,-2x \\Rightarrow 4x-15=29 \\;|\\,+15 \\Rightarrow 4x=44 \\;|\\,:4 \\Rightarrow x=11$  \n d) $4(2x-3)=5x+21 \\Rightarrow 8x-12=5x+21 \\;|\\,-5x \\Rightarrow 3x-12=21 \\;|\\,+12 \\Rightarrow 3x=33 \\;|\\,:3 \\Rightarrow x=11$  \n e) $0{,}4x+3=0{,}7x-6 \\;|\\,-0{,}4x \\Rightarrow 3=0{,}3x-6 \\;|\\,+6 \\Rightarrow 9=0{,}3x \\;|\\,:0{,}3 \\Rightarrow x=30$  \n f) $18-2(x-5)=3x \\Rightarrow 28-2x=3x \\;|\\,+2x \\Rightarrow 28=5x \\;|\\,:5 \\Rightarrow x=5{,}6$",
            "diagram": null
          }
        },
        {
          "question": {
            "markdown": "**Aufgabe 3: Technische Anwendungsaufgaben**  \nStelle jeweils eine Gleichung auf und löse sie. Gib die gesuchte Größe mit passender Einheit an.\n\n a) In einem Schaltschrank bleiben 35 mm Reserve. Dazu kommen $x$ Klemmen mit jeweils 5 mm Breite. Die gesamte Breite beträgt 175 mm. Wie viele Klemmen sind verbaut?  \n b) Eine CNC-Bearbeitung benötigt 28 min Rüstzeit und 8 min pro Teil. Insgesamt dauert der Auftrag 172 min. Wie viele Teile werden gefertigt?  \n c) Ein Motor nimmt bei 30 V eine Leistung von 210 W auf. Es gilt $P=U\\cdot I$. Bestimme den Strom $I$.  \n d) Nach dem Abdrehen um 0,2 mm hat eine Welle einen Durchmesser von 16,8 mm. Welchen Durchmesser hatte sie ursprünglich?  \n e) Nach der Entnahme von 14 Baugruppen sind noch 57 Stück auf Lager. Wie hoch war der Anfangsbestand?  \n f) Die Kosten eines Auftrags werden mit $K=80+20x$ berechnet. Die Gesamtkosten betragen 440 €. Bestimme $x$.",
            "diagram": null
          },
          "solution": {
            "markdown": "**Lösungen**\n\n a) $35+5x=175 \\;|\\,-35 \\Rightarrow 5x=140 \\;|\\,:5 \\Rightarrow x=28$. Es sind **28 Klemmen** verbaut.  \n b) $28+8x=172 \\;|\\,-28 \\Rightarrow 8x=144 \\;|\\,:8 \\Rightarrow x=18$. Es werden **18 Teile** gefertigt.  \n c) $I=\\frac{P}{U}=\\frac{210\\,\\mathrm{W}}{30\\,\\mathrm{V}}=7\\,\\mathrm{A}$.  \n d) $d+0{,}2\\,\\mathrm{mm}=16{,}8\\,\\mathrm{mm} \\;|\\,-0{,}2\\,\\mathrm{mm} \\Rightarrow d=16{,}6\\,\\mathrm{mm}$.  \n e) $x-14=57 \\;|\\,+14 \\Rightarrow x=71$. Der Anfangsbestand betrug **71 Baugruppen**.  \n f) $80+20x=440 \\;|\\,-80 \\Rightarrow 20x=360 \\;|\\,:20 \\Rightarrow x=18$.",
            "diagram": null
          }
        }
      ]
    },
    {
      "intro": {
        "markdown": "Bei einer Äquivalenzumformung führst du auf beiden Seiten einer Gleichung dieselbe erlaubte Rechenoperation aus. Addieren oder subtrahieren darfst du auf beiden Seiten; multiplizieren oder dividieren darfst du mit derselben Zahl, sofern sie nicht 0 ist. Ziel ist, die gesuchte Variable allein auf eine Seite zu bringen. Löse die Aufgaben und notiere bei den technischen Situationen zuerst eine passende Gleichung.",
        "diagram": null
      },
      "parts": [
        {
          "question": {
            "markdown": "**Aufgabe 1: Einfache lineare Gleichungen**  \nLöse die Gleichungen. Schreibe die wesentlichen Umformungsschritte auf.\n\n a) $x+27=63$  \n b) $x-12{,}5=7{,}5$  \n c) $8x=136$  \n d) $\\frac{x}{5}=11$  \n e) $-6x=42$  \n f) $0{,}5x=17$",
            "diagram": null
          },
          "solution": {
            "markdown": "**Lösungen**\n\n a) $x+27=63 \\;|\\,-27 \\Rightarrow x=36$  \n b) $x-12{,}5=7{,}5 \\;|\\,+12{,}5 \\Rightarrow x=20$  \n c) $8x=136 \\;|\\,:8 \\Rightarrow x=17$  \n d) $\\frac{x}{5}=11 \\;|\\,\\cdot 5 \\Rightarrow x=55$  \n e) $-6x=42 \\;|\\,:(-6) \\Rightarrow x=-7$  \n f) $0{,}5x=17 \\;|\\,:0{,}5 \\Rightarrow x=34$",
            "diagram": null
          }
        },
        {
          "question": {
            "markdown": "**Aufgabe 2: Gleichungen mit Klammern und Variablen auf beiden Seiten**  \nLöse die Gleichungen. Schreibe die wesentlichen Umformungsschritte auf.\n\n a) $2(x+18)=84$  \n b) $9x+22=193$  \n c) $8x-18=3x+42$  \n d) $3(3x-4)=6x+15$  \n e) $0{,}5x+6=0{,}8x-3$  \n f) $24-2(x-3)=4x$",
            "diagram": null
          },
          "solution": {
            "markdown": "**Lösungen**\n\n a) $2(x+18)=84 \\;|\\,:2 \\Rightarrow x+18=42 \\;|\\,-18 \\Rightarrow x=24$  \n b) $9x+22=193 \\;|\\,-22 \\Rightarrow 9x=171 \\;|\\,:9 \\Rightarrow x=19$  \n c) $8x-18=3x+42 \\;|\\,-3x \\Rightarrow 5x-18=42 \\;|\\,+18 \\Rightarrow 5x=60 \\;|\\,:5 \\Rightarrow x=12$  \n d) $3(3x-4)=6x+15 \\Rightarrow 9x-12=6x+15 \\;|\\,-6x \\Rightarrow 3x-12=15 \\;|\\,+12 \\Rightarrow 3x=27 \\;|\\,:3 \\Rightarrow x=9$  \n e) $0{,}5x+6=0{,}8x-3 \\;|\\,-0{,}5x \\Rightarrow 6=0{,}3x-3 \\;|\\,+3 \\Rightarrow 9=0{,}3x \\;|\\,:0{,}3 \\Rightarrow x=30$  \n f) $24-2(x-3)=4x \\Rightarrow 30-2x=4x \\;|\\,+2x \\Rightarrow 30=6x \\;|\\,:6 \\Rightarrow x=5$",
            "diagram": null
          }
        },
        {
          "question": {
            "markdown": "**Aufgabe 3: Technische Anwendungsaufgaben**  \nStelle jeweils eine Gleichung auf und löse sie. Gib die gesuchte Größe mit passender Einheit an.\n\n a) In einem Schaltschrank bleiben 26 mm Reserve. Dazu kommen $x$ Klemmen mit jeweils 9 mm Breite. Die gesamte Breite beträgt 179 mm. Wie viele Klemmen sind verbaut?  \n b) Eine CNC-Bearbeitung benötigt 40 min Rüstzeit und 4 min pro Teil. Insgesamt dauert der Auftrag 148 min. Wie viele Teile werden gefertigt?  \n c) Ein Motor nimmt bei 42 V eine Leistung von 294 W auf. Es gilt $P=U\\cdot I$. Bestimme den Strom $I$.  \n d) Nach dem Abdrehen um 0,6 mm hat eine Welle einen Durchmesser von 21,4 mm. Welchen Durchmesser hatte sie ursprünglich?  \n e) Nach der Entnahme von 20 Baugruppen sind noch 45 Stück auf Lager. Wie hoch war der Anfangsbestand?  \n f) Die Kosten eines Auftrags werden mit $K=110+14x$ berechnet. Die Gesamtkosten betragen 418 €. Bestimme $x$.",
            "diagram": null
          },
          "solution": {
            "markdown": "**Lösungen**\n\n a) $26+9x=179 \\;|\\,-26 \\Rightarrow 9x=153 \\;|\\,:9 \\Rightarrow x=17$. Es sind **17 Klemmen** verbaut.  \n b) $40+4x=148 \\;|\\,-40 \\Rightarrow 4x=108 \\;|\\,:4 \\Rightarrow x=27$. Es werden **27 Teile** gefertigt.  \n c) $I=\\frac{P}{U}=\\frac{294\\,\\mathrm{W}}{42\\,\\mathrm{V}}=7\\,\\mathrm{A}$.  \n d) $d+0{,}6\\,\\mathrm{mm}=21{,}4\\,\\mathrm{mm} \\;|\\,-0{,}6\\,\\mathrm{mm} \\Rightarrow d=20{,}8\\,\\mathrm{mm}$.  \n e) $x-20=45 \\;|\\,+20 \\Rightarrow x=65$. Der Anfangsbestand betrug **65 Baugruppen**.  \n f) $110+14x=418 \\;|\\,-110 \\Rightarrow 14x=308 \\;|\\,:14 \\Rightarrow x=22$.",
            "diagram": null
          }
        }
      ]
    }
  ],
  "original": null,
  "reviewNotes": []
}

export const exercise27000 = buildStudioExercise(draft, {
  "source": "[Grundlagen]",
  "useCalculator": true
})
