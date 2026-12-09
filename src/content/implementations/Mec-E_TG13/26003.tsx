import { Exercise } from '@/data/types'
import { pp } from '@/helper/pretty-print'
import { InlineMath } from 'react-katex'

function Line({ math }: { math: string }) {
  return (
    <p className="max-w-full overflow-x-auto">
      <InlineMath math={math} />
    </p>
  )
}
const rounded = (value: number, digits = 2) => pp(Number(value.toFixed(digits)))
function Result({
  symbol,
  value,
  unit = '',
  digits = 2,
}: {
  symbol: string
  value: number
  unit?: string
  digits?: number
}) {
  return (
    <Line
      math={String.raw`\boxed{${symbol}\approx${rounded(value, digits)}${unit ? String.raw`\,${unit}` : ''}}`}
    />
  )
}
type Point = [number, number]
function Branch({
  start,
  end,
  symbol,
  index,
  labelPosition,
}: {
  start: Point
  end: Point
  symbol: 'Z' | 'C'
  index: number
  labelPosition?: Point
}) {
  const dx = end[0] - start[0],
    dy = end[1] - start[1]
  const length = Math.hypot(dx, dy),
    mid = length / 2
  const gap = symbol === 'C' ? 7 : 23
  const labelOffset = symbol === 'C' ? 42 : 29
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI
  return (
    <g>
      <g
        transform={String.raw`translate(${start[0]} ${start[1]}) rotate(${angle})`}
      >
        <path
          d={String.raw`M0,0H${mid - gap}M${mid + gap},0H${length}`}
          fill="none"
          stroke="#1f2937"
          strokeWidth="2"
        />
        {symbol === 'C' ? (
          <path
            d={String.raw`M${mid - 7},-21V21M${mid + 7},-21V21`}
            stroke="#2563eb"
            strokeWidth="3"
          />
        ) : (
          <rect
            x={mid - 23}
            y="-10"
            width="46"
            height="20"
            fill="white"
            stroke="#1f2937"
            strokeWidth="2"
          />
        )}
      </g>
      <text
        x={
          labelPosition?.[0] ??
          (start[0] + end[0]) / 2 - (dy / length) * labelOffset
        }
        y={
          labelPosition?.[1] ??
          (start[1] + end[1]) / 2 + (dx / length) * labelOffset + 6
        }
        textAnchor="middle"
        fontSize="21"
        fill="#111827"
      >
        {symbol}
        <tspan baselineShift="sub" fontSize="15">
          {index}
        </tspan>
      </text>
    </g>
  )
}
function Network({
  motorStar,
  compensated,
}: {
  motorStar: boolean
  compensated: boolean
}) {
  const top: Point = [260, 60],
    left: Point = [120, 340],
    right: Point = [400, 340],
    center: Point = [260, 240]
  const outer = motorStar ? 'C' : 'Z'
  const inner = motorStar ? 'Z' : 'C'
  return (
    <div className="my-4 max-w-full overflow-x-auto">
      <svg
        viewBox="0 0 520 465"
        className="w-full min-w-[320px]"
        role="img"
        aria-label={
          motorStar
            ? 'Drei Motorstränge im Stern mit drei parallel angeschlossenen Kompensationskondensatoren im Dreieck'
            : compensated
              ? 'Drei Motorstränge im Dreieck mit drei parallel angeschlossenen Kompensationskondensatoren im Stern ohne Neutralleiteranschluss'
              : 'Drei gleiche Motorstränge im Dreieck an L1, L2 und L3'
        }
      >
        <path
          d="M25,60H260M25,340H120M25,420H400V340"
          fill="none"
          stroke="#1f2937"
          strokeWidth="2"
        />
        {[60, 340, 420].map((y, i) => (
          <g key={y}>
            <text x="8" y={y + 6} fontSize="20">
              L
              <tspan baselineShift="sub" fontSize="14">
                {i + 1}
              </tspan>
            </text>
            <path
              d={String.raw`M55,${y}H95l-9,-5m9,5l-9,5`}
              fill="none"
              stroke="#1f2937"
              strokeWidth="2"
            />
            <text x="70" y={y - 17} textAnchor="middle" fontSize="19">
              I
              <tspan baselineShift="sub" fontSize="14">
                {i + 1}
              </tspan>
            </text>
          </g>
        ))}
        <Branch start={top} end={left} symbol={outer} index={1} />
        <Branch start={left} end={right} symbol={outer} index={2} />
        <Branch start={right} end={top} symbol={outer} index={3} />
        {compensated && (
          <>
            <Branch
              start={top}
              end={center}
              symbol={inner}
              index={1}
              labelPosition={inner === 'C' ? [235, 195] : undefined}
            />
            <Branch
              start={left}
              end={center}
              symbol={inner}
              index={2}
              labelPosition={inner === 'C' ? [210, 327] : undefined}
            />
            <Branch
              start={right}
              end={center}
              symbol={inner}
              index={3}
              labelPosition={inner === 'C' ? [310, 327] : undefined}
            />
            <circle cx={center[0]} cy={center[1]} r="4.5" fill="#1f2937" />
          </>
        )}
        {[top, left, right].map(([x, y], i) => (
          <circle key={i} cx={x} cy={y} r="4.5" fill="#1f2937" />
        ))}
      </svg>
    </div>
  )
}

interface DATA {
  voltage: number
  frequency: number
  current: number
  currentKind: 'branch' | 'line'
  cos1: number
  cos2: number
  context: number
}
const contexts = [
  'Ein Pumpenmotor',
  'Ein Lüftermotor',
  'Ein Kompressormotor',
  'Ein Motor einer Förderanlage',
]
function values(d: DATA) {
  const branchCurrent =
    d.currentKind === 'branch' ? d.current : d.current / Math.sqrt(3)
  const lineCurrent = Math.sqrt(3) * branchCurrent
  const apparent1 = 3 * d.voltage * branchCurrent
  const active = apparent1 * d.cos1
  const phi1 = Math.acos(d.cos1),
    phi2 = Math.acos(d.cos2)
  const reactive1 = Math.sqrt(apparent1 ** 2 - active ** 2)
  const reactive2 = active * Math.tan(phi2)
  const compensation = reactive1 - reactive2
  const capacitorVoltage = d.voltage / Math.sqrt(3)
  const capacitance =
    compensation / (3 * 2 * Math.PI * d.frequency * capacitorVoltage ** 2)
  return {
    branchCurrent,
    lineCurrent,
    apparent1,
    active,
    phi1,
    phi2,
    reactive1,
    reactive2,
    compensation,
    capacitorVoltage,
    capacitance,
  }
}

export const exercise26003: Exercise<DATA> = {
  title: 'Dreieckmotor: Kompensation im Stern',
  source: 'Kompensation im Drehstrom – Aufgabe 3',
  useCalculator: true,
  duration: 16,
  originalData: {
    voltage: 400,
    frequency: 50,
    current: 50,
    currentKind: 'branch',
    cos1: 0.75,
    cos2: 0.9,
    context: 0,
  },
  generator: rng => ({
    voltage: rng.randomItemFromArray([400, 415, 480]),
    frequency: rng.randomItemFromArray([50, 60]),
    current: rng.randomItemFromArray([10, 16, 20, 25, 32, 40, 50]),
    currentKind: rng.randomItemFromArray(['branch', 'line']),
    cos1: rng.randomItemFromArray([0.6, 0.65, 0.7, 0.75, 0.8, 0.82]),
    cos2: rng.randomItemFromArray([0.88, 0.9, 0.92, 0.95, 0.98]),
    context: rng.randomIntBetween(0, 3),
  }),
  constraint: ({ data: d }) => {
    if (
      ![d.voltage, d.frequency, d.current].every(
        x => Number.isFinite(x) && x > 0,
      ) ||
      !Number.isFinite(d.cos1) ||
      !Number.isFinite(d.cos2) ||
      d.cos1 <= 0 ||
      d.cos1 >= d.cos2 ||
      d.cos2 >= 1 ||
      !['line', 'branch'].includes(d.currentKind) ||
      ![0, 1, 2, 3].includes(d.context)
    )
      return false
    const v = values(d)
    const capacitorReactive =
      3 * 2 * Math.PI * d.frequency * v.capacitance * v.capacitorVoltage ** 2
    return (
      Object.values(v).every(Number.isFinite) &&
      v.capacitance > 0 &&
      v.compensation > 0 &&
      v.reactive2 > 0 &&
      Math.abs(capacitorReactive - v.compensation) < 1e-6 * v.compensation &&
      Math.abs(
        v.active / Math.hypot(v.active, v.reactive1 - capacitorReactive) -
          d.cos2,
      ) < 1e-9
    )
  },
  intro: ({ data: d }) => (
    <>
      <p>
        {contexts[d.context]} ist symmetrisch in Dreieck an einem Drehstromnetz
        angeschlossen.
      </p>
      <Line
        math={`U_N=${pp(d.voltage)}\\,\\mathrm V,\\qquad f=${pp(d.frequency)}\\,\\mathrm{Hz}`}
      />
      <Line
        math={`${d.currentKind === 'branch' ? 'I_{\\mathrm{Str}}=I_{12}=I_{23}=I_{31}' : 'I_1=I_2=I_3'}=${pp(d.current)}\\,\\mathrm A`}
      />
      <p>
        Der angegebene Strom ist der{' '}
        {d.currentKind === 'branch'
          ? 'Strom durch jeden Motorstrang, nicht der Außenleiterstrom'
          : 'Außenleiterstrom vor der Kompensation'}
        .
      </p>
      <Line math={`\\cos\\varphi_1=${pp(d.cos1)}`} />
      <Network motorStar={false} compensated />
      <p>
        Die drei gleichen Kondensatoren sind im Stern angeschlossen und werden
        erst im zweiten Teil zugeschaltet. Ihr Sternpunkt ist nicht mit einem
        Neutralleiter verbunden. Die Belastung bleibt symmetrisch.
      </p>
      <p>
        Der Leistungsfaktor soll auf{' '}
        <InlineMath math={`\\cos\\varphi_2=${pp(d.cos2)}`} /> verbessert werden.
        Betrachte ideale, verlustfreie Kondensatoren; die elektrische
        Wirkleistung bleibt unverändert.
      </p>
      <p>
        Rechne mit ungerundeten Zwischenwerten. Runde Endergebnisse auf zwei
        Nachkommastellen.
      </p>
    </>
  ),
  tasks: [
    {
      task: () => (
        <p>
          Berechne ohne Kompensationskondensatoren die dem Netz entnommene
          Scheinleistung, Wirkleistung und Blindleistung.
        </p>
      ),
      solution: ({ data: d }) => {
        const v = values(d)
        return (
          <>
            <p>Für den Motor in Dreieck gilt:</p>
            <Line
              math={
                'U_{\\mathrm{Str}}=U_N,\\qquad I=\\sqrt3\\,I_{\\mathrm{Str}}'
              }
            />
            {d.currentKind === 'branch' ? (
              <Line
                math={`I=\\sqrt3\\cdot${pp(d.current)}\\,\\mathrm A\\approx${rounded(v.lineCurrent)}\\,\\mathrm A`}
              />
            ) : (
              <Line
                math={`I_{\\mathrm{Str}}=\\frac{${pp(d.current)}\\,\\mathrm A}{\\sqrt3}\\approx${rounded(v.branchCurrent)}\\,\\mathrm A`}
              />
            )}
            <Line
              math={'S_1=\\sqrt3\\,U_N I=3U_{\\mathrm{Str}}I_{\\mathrm{Str}}'}
            />
            <Line
              math={
                d.currentKind === 'branch'
                  ? `S_1=3\\cdot${pp(d.voltage)}\\,\\mathrm V\\cdot${pp(d.current)}\\,\\mathrm A`
                  : `S_1=\\sqrt3\\cdot${pp(d.voltage)}\\,\\mathrm V\\cdot${pp(d.current)}\\,\\mathrm A`
              }
            />
            <Result
              symbol="S_1"
              value={v.apparent1 / 1000}
              unit={'\\mathrm{kVA}'}
            />
            <Line
              math={`P=S_1\\cos\\varphi_1\\approx${rounded(v.apparent1 / 1000)}\\,\\mathrm{kVA}\\cdot${pp(d.cos1)}`}
            />
            <Result symbol="P" value={v.active / 1000} unit={'\\mathrm{kW}'} />
            <Line math={'Q_1=\\sqrt{S_1^2-P^2}'} />
            <Line
              math={`Q_1\\approx\\sqrt{${rounded(v.apparent1 / 1000)}^2-${rounded(v.active / 1000)}^2}\\,\\mathrm{kvar}`}
            />
            <Result
              symbol="Q_1"
              value={v.reactive1 / 1000}
              unit={'\\mathrm{kvar}'}
            />
            <p>Die Blindleistung ist induktiv.</p>
          </>
        )
      },
    },
    {
      task: () => (
        <p>
          Berechne die Kapazität jedes der drei Kondensatoren, damit der
          vorgegebene verbesserte Leistungsfaktor erreicht wird.
        </p>
      ),
      solution: ({ data: d }) => {
        const v = values(d)
        return (
          <>
            <p>
              Zunächst werden die Winkel vor und nach der Kompensation bestimmt:
            </p>
            <Line
              math={`\\varphi_1=\\arccos(${pp(d.cos1)})\\approx${rounded((v.phi1 * 180) / Math.PI)}^\\circ`}
            />
            <Line
              math={`\\varphi_2=\\arccos(${pp(d.cos2)})\\approx${rounded((v.phi2 * 180) / Math.PI)}^\\circ`}
            />
            <p>
              Die Wirkleistung bleibt gleich. Die neue induktive Blindleistung
              ist:
            </p>
            <Line math={'Q_2=P\\tan\\varphi_2'} />
            <Line
              math={`Q_2\\approx${rounded(v.active / 1000)}\\,\\mathrm{kW}\\cdot\\tan(${rounded((v.phi2 * 180) / Math.PI)}^\\circ)`}
            />
            <Result
              symbol="Q_2"
              value={v.reactive2 / 1000}
              unit={'\\mathrm{kvar}'}
            />
            <p>
              Die Kondensatoren müssen die Differenz als kapazitive
              Blindleistung ausgleichen. Wir rechnen mit ihrem positiven Betrag:
            </p>
            <Line
              math={
                'Q_{C,\\mathrm{ges}}=Q_1-Q_2=P(\\tan\\varphi_1-\\tan\\varphi_2)'
              }
            />
            <Line
              math={`Q_{C,\\mathrm{ges}}\\approx(${rounded(v.reactive1 / 1000)}-${rounded(v.reactive2 / 1000)})\\,\\mathrm{kvar}`}
            />
            <Result
              symbol={'Q_{C,\\mathrm{ges}}'}
              value={v.compensation / 1000}
              unit={'\\mathrm{kvar}'}
            />
            <p>
              Die Kondensatoren sind im Stern geschaltet. Deshalb liegt an jedem
              nur die Strangspannung an:
            </p>
            <Line
              math={`U_C=\\frac{U_N}{\\sqrt3}=\\frac{${pp(d.voltage)}\\,\\mathrm V}{\\sqrt3}\\approx${rounded(v.capacitorVoltage)}\\,\\mathrm V`}
            />
            <Line math={'Q_{C,\\mathrm{ges}}=3\\,\\omega C U_C^2'} />
            <Line math={'C=\\frac{Q_{C,\\mathrm{ges}}}{3\\,\\omega U_C^2}'} />
            <p>
              Mit <InlineMath math={'\\omega=2\\pi f'} /> und{' '}
              <InlineMath math={'U_C^2=U_N^2/3'} /> vereinfacht sich das zu:
            </p>
            <Line math={'C=\\frac{Q_{C,\\mathrm{ges}}}{2\\pi fU_N^2}'} />
            <Line
              math={`C\\approx\\frac{${rounded(v.compensation)}\\,\\mathrm{var}}{2\\pi\\cdot${pp(d.frequency)}\\,\\mathrm{Hz}\\cdot(${pp(d.voltage)}\\,\\mathrm V)^2}`}
            />
            <Result
              symbol={'C_1=C_2=C_3'}
              value={v.capacitance * 1e6}
              unit={'\\mu\\mathrm F'}
            />
            <p>
              Das ist die Kapazität je Kondensator, nicht die Summe der drei
              Kapazitäten.
            </p>
          </>
        )
      },
    },
  ],
}
