import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { BlockMath, InlineMath } from 'react-katex'

interface DATA {
  width: number
  height: number
  grayBits: number // 1 bit (Strich) oder 8 bit (Graustufen)
}

const resolutions = [
  [640, 480],
  [1280, 720],
  [1920, 1080],
  [2560, 1440],
  [3000, 2000],
  [3840, 2160],
  [4000, 3000],
  [6000, 4000],
]

// LaTeX-Zahl: Tausender mit schmalem Leerzeichen, Dezimalkomma ohne Abstand
function num(n: number) {
  const s = Math.abs(n).toLocaleString('de-DE', { maximumFractionDigits: 7 })
  return (n < 0 ? '−' : '') + s.replace(/,/g, '{,}').replace(/\./g, '\\,')
}

function round2(x: number) {
  return Math.round(x * 100) / 100
}

function parts(data: DATA) {
  return [
    {
      label: `ein Graustufenbild mit ${data.grayBits} bit Datentiefe`,
      bits: data.grayBits,
      why:
        data.grayBits === 1
          ? 'Nur schwarz oder weiß: 1 bit pro Pixel.'
          : '256 Graustufen: 8 bit pro Pixel.',
    },
    {
      label: 'ein RGB-Farbbild mit 8 bit pro Farbkanal (SDR)',
      bits: 24,
      why: 'Drei Farbkanäle mit je 8 bit: 3 · 8 bit = 24 bit pro Pixel.',
    },
    {
      label: 'ein RGB-Farbbild mit 10 bit pro Farbkanal (HDR)',
      bits: 30,
      why: 'Drei Farbkanäle mit je 10 bit: 3 · 10 bit = 30 bit pro Pixel.',
    },
  ]
}

export const exercise29005: Exercise<DATA> = {
  title: 'Datenmenge eines Bildes berechnen',
  useCalculator: true,
  duration: 10,
  test: { answer: 'work', input: 'camera' },
  originalData: { width: 640, height: 480, grayBits: 8 },
  generator: rng => {
    const [width, height] = rng.randomItemFromArray(resolutions)
    return { width, height, grayBits: rng.randomItemFromArray([1, 8]) }
  },
  intro: ({ data }) => (
    <>
      <p>
        Ein unkomprimiertes Bild hat eine Auflösung von {pp(data.width)} ×{' '}
        {pp(data.height)} Pixel. Die Datenmenge berechnen Sie mit
      </p>
      <BlockMath math="\text{Datenmenge}=\text{Breite (px)}\cdot\text{Höhe (px)}\cdot\text{Bittiefe}" />
      <p>Umrechnung: 8 bit = 1 Byte, 1000 Byte = 1 KB, 1000 KB = 1 MB.</p>
    </>
  ),
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => (
      <p>Berechnen Sie die Datenmenge in MB für {parts(data)[index].label}.</p>
    ),
    solution: ({ data }) => {
      const p = parts(data)[index]
      const bit = data.width * data.height * p.bits
      const byte = bit / 8
      const kb = byte / 1000
      const mb = kb / 1000
      const exact = round2(mb) === mb
      return (
        <>
          <p>{p.why}</p>
          <BlockMath
            math={`${num(data.width)}\\cdot ${num(data.height)}\\cdot ${p.bits}\\text{ bit}=${num(bit)}\\text{ bit}`}
          />
          <p>Dann schrittweise umrechnen:</p>
          <BlockMath
            math={`\\begin{aligned}
              ${num(bit)}\\text{ bit}:8&=${num(byte)}\\text{ Byte}\\\\
              ${num(byte)}\\text{ Byte}:1000&=${num(kb)}\\text{ KB}\\\\
              ${num(kb)}\\text{ KB}:1000&=${num(mb)}\\text{ MB}
            \\end{aligned}`}
          />
          <BlockMath
            math={`\\boxed{${exact ? '' : '\\approx '}${num(round2(mb))}\\text{ MB}}`}
          />
          {index === 2 && (
            <p>
              Im Vergleich zum SDR-Bild aus b) ist die Datenmenge um den Faktor{' '}
              <InlineMath math="\tfrac{30}{24}=1{,}25" /> größer.
            </p>
          )}
        </>
      )
    },
  })),
}
