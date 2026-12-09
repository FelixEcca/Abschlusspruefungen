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
  currentKind: 'line' | 'branch'
  resistance: number
  context: number
}
const contexts = [
  'Ein Drehstrommotor treibt eine Förderanlage an.',
  'Ein Drehstrommotor treibt einen Lüfter an.',
  'Ein Drehstrommotor treibt eine Pumpe an.',
  'Ein Drehstrommotor treibt einen Kompressor an.',
]
function values(d: DATA) {
  const branchCurrent =
    d.currentKind === 'line' ? d.current / Math.sqrt(3) : d.current
  const lineCurrent = Math.sqrt(3) * branchCurrent
  const impedance = d.voltage / branchCurrent
  const active = 3 * branchCurrent ** 2 * d.resistance
  const apparent = Math.sqrt(3) * d.voltage * lineCurrent
  const cosPhi = active / apparent
  const phi = Math.acos(cosPhi)
  const reactance = Math.sqrt(impedance ** 2 - d.resistance ** 2)
  const inductance = reactance / (2 * Math.PI * d.frequency)
  return {
    branchCurrent,
    lineCurrent,
    impedance,
    active,
    apparent,
    cosPhi,
    phi,
    reactance,
    inductance,
  }
}

export const exercise26001: Exercise<DATA> = {
  title: 'Drehstrommotor in Dreieckschaltung',
  source: 'Kompensation im Drehstrom – Aufgabe 1',
  useCalculator: true,
  duration: 12,
  originalData: {
    voltage: 400,
    frequency: 50,
    current: 34.64,
    currentKind: 'line',
    resistance: 8.72,
    context: 0,
  },
  generator: rng => {
    const voltage = rng.randomItemFromArray([400, 415, 480])
    const branchCurrent = rng.randomItemFromArray([10, 12, 16, 20, 25, 32])
    const currentKind = rng.randomItemFromArray<'line' | 'branch'>([
      'line',
      'branch',
    ])
    const factor = rng.randomItemFromArray([0.35, 0.45, 0.55, 0.65, 0.75, 0.8])
    return {
      voltage,
      frequency: rng.randomItemFromArray([50, 60]),
      current:
        currentKind === 'line'
          ? Math.round(Math.sqrt(3) * branchCurrent * 100) / 100
          : branchCurrent,
      currentKind,
      resistance: Math.round((voltage / branchCurrent) * factor * 100) / 100,
      context: rng.randomIntBetween(0, 3),
    }
  },
  constraint: ({ data: d }) => {
    if (
      ![d.voltage, d.frequency, d.current, d.resistance].every(
        x => Number.isFinite(x) && x > 0,
      ) ||
      !['line', 'branch'].includes(d.currentKind) ||
      ![0, 1, 2, 3].includes(d.context)
    )
      return false
    const v = values(d)
    return (
      Object.values(v).every(Number.isFinite) &&
      v.cosPhi > 0 &&
      v.cosPhi < 1 &&
      v.inductance > 0 &&
      Math.abs(v.active - 3 * d.voltage * v.branchCurrent * v.cosPhi) <
        1e-6 * v.active
    )
  },
  intro: ({ data: d }) => (
    <>
      <p>
        {contexts[d.context]} Der Motor ist symmetrisch in Dreieck geschaltet.
        Jeder Motorstrang besteht aus einer Reihenschaltung von Widerstand und
        idealer Induktivität.
      </p>
      <Line math={'Z_1=Z_2=Z_3'} />
      <Line
        math={`U_N=${pp(d.voltage)}\\,\\mathrm V,\\qquad f=${pp(d.frequency)}\\,\\mathrm{Hz}`}
      />
      <Line
        math={`${d.currentKind === 'line' ? 'I_1=I_2=I_3' : 'I_{12}=I_{23}=I_{31}'}=${pp(d.current)}\\,\\mathrm A`}
      />
      <p>
        Der angegebene Strom ist der{' '}
        {d.currentKind === 'line' ? 'Außenleiterstrom' : 'Strangstrom'}.
      </p>
      <Line
        math={`R=${pp(d.resistance)}\\,\\Omega\\quad\\text{je Motorstrang}`}
      />
      <Network motorStar={false} compensated={false} />
      <svg
        viewBox="0 0 520 140"
        className="my-2 w-full"
        role="img"
        aria-label="Ersatzschaltbild eines Motorstrangs: Widerstand R und Induktivität L in Reihe"
      >
        <path
          d="M30,75H150M220,75H290M390,75H490"
          fill="none"
          stroke="#1f2937"
          strokeWidth="2"
        />
        <rect
          x="150"
          y="60"
          width="70"
          height="30"
          fill="white"
          stroke="#1f2937"
          strokeWidth="2"
        />
        <path
          d="M290,75c0,-28 25,-28 25,0c0,-28 25,-28 25,0c0,-28 25,-28 25,0c0,-28 25,-28 25,0"
          fill="none"
          stroke="#1f2937"
          strokeWidth="2"
        />
        <text x="185" y="45" textAnchor="middle" fontSize="22">
          R
        </text>
        <text x="340" y="35" textAnchor="middle" fontSize="22">
          L
        </text>
        <text x="260" y="120" textAnchor="middle" fontSize="19">
          Ein Motorstrang
        </text>
      </svg>
      <p>
        Rechne mit ungerundeten Zwischenwerten. Runde Endergebnisse auf zwei
        Nachkommastellen, den Leistungsfaktor auf vier Nachkommastellen.
      </p>
    </>
  ),
  tasks: [
    {
      task: () => (
        <p>Bestimme die elektrische Wirk- und Scheinleistung des Motors.</p>
      ),
      solution: ({ data: d }) => {
        const v = values(d)
        return (
          <>
            <p>
              In Dreieck liegt an jedem Motorstrang die Außenleiterspannung an:
            </p>
            <Line
              math={`U_{\\mathrm{Str}}=U_N=${pp(d.voltage)}\\,\\mathrm V`}
            />
            <Line math={'I=\\sqrt3\\,I_{\\mathrm{Str}}'} />
            {d.currentKind === 'line' ? (
              <Line
                math={`I_{\\mathrm{Str}}=\\frac{I}{\\sqrt3}=\\frac{${pp(d.current)}\\,\\mathrm A}{\\sqrt3}\\approx${rounded(v.branchCurrent)}\\,\\mathrm A`}
              />
            ) : (
              <Line
                math={`I=\\sqrt3\\cdot${pp(d.current)}\\,\\mathrm A\\approx${rounded(v.lineCurrent)}\\,\\mathrm A`}
              />
            )}
            <p>
              Nur der Widerstandsanteil nimmt Wirkleistung auf. Für drei gleiche
              Stränge gilt:
            </p>
            <Line math={'P=3I_{\\mathrm{Str}}^2R'} />
            <Line
              math={
                d.currentKind === 'line'
                  ? `P=3\\left(\\frac{${pp(d.current)}\\,\\mathrm A}{\\sqrt3}\\right)^2\\cdot${pp(d.resistance)}\\,\\Omega`
                  : `P=3\\cdot(${pp(d.current)}\\,\\mathrm A)^2\\cdot${pp(d.resistance)}\\,\\Omega`
              }
            />
            <Result symbol="P" value={v.active / 1000} unit={'\\mathrm{kW}'} />
            <Line
              math={'S=\\sqrt3\\,U_NI=3U_{\\mathrm{Str}}I_{\\mathrm{Str}}'}
            />
            <Line
              math={
                d.currentKind === 'line'
                  ? `S=\\sqrt3\\cdot${pp(d.voltage)}\\,\\mathrm V\\cdot${pp(d.current)}\\,\\mathrm A`
                  : `S=3\\cdot${pp(d.voltage)}\\,\\mathrm V\\cdot${pp(d.current)}\\,\\mathrm A`
              }
            />
            <Result
              symbol="S"
              value={v.apparent / 1000}
              unit={'\\mathrm{kVA}'}
            />
          </>
        )
      },
    },
    {
      task: () => (
        <p>
          Bestimme den Leistungsfaktor und den Phasenverschiebungswinkel des
          Motors.
        </p>
      ),
      solution: ({ data: d }) => {
        const v = values(d)
        return (
          <>
            <Line math={'\\cos\\varphi=\\frac{P}{S}'} />
            <Line
              math={`\\cos\\varphi\\approx\\frac{${rounded(v.active / 1000)}\\,\\mathrm{kW}}{${rounded(v.apparent / 1000)}\\,\\mathrm{kVA}}`}
            />
            <Result symbol={'\\cos\\varphi'} value={v.cosPhi} digits={4} />
            <Line math={'\\varphi=\\arccos(P/S)'} />
            <Result
              symbol={'\\varphi'}
              value={(v.phi * 180) / Math.PI}
              unit={'{}^\\circ'}
            />
            <p>
              Der Motor ist induktiv: Der Strangstrom eilt der zugehörigen
              Strangspannung nach.
            </p>
          </>
        )
      },
    },
    {
      task: () => <p>Bestimme die Induktivität je Motorstrang.</p>,
      solution: ({ data: d }) => {
        const v = values(d)
        return (
          <>
            <Line math={'|Z|=\\frac{U_{\\mathrm{Str}}}{I_{\\mathrm{Str}}}'} />
            <Line
              math={
                d.currentKind === 'line'
                  ? `|Z|=\\frac{${pp(d.voltage)}\\,\\mathrm V}{${pp(d.current)}\\,\\mathrm A/\\sqrt3}\\approx${rounded(v.impedance)}\\,\\Omega`
                  : `|Z|=\\frac{${pp(d.voltage)}\\,\\mathrm V}{${pp(d.current)}\\,\\mathrm A}\\approx${rounded(v.impedance)}\\,\\Omega`
              }
            />
            <Line
              math={
                '|Z|^2=R^2+X_L^2\\quad\\Rightarrow\\quad X_L=\\sqrt{|Z|^2-R^2}'
              }
            />
            <Line
              math={`X_L\\approx\\sqrt{(${rounded(v.impedance)}\\,\\Omega)^2-(${pp(d.resistance)}\\,\\Omega)^2}\\approx${rounded(v.reactance)}\\,\\Omega`}
            />
            <Line
              math={
                'X_L=2\\pi fL\\quad\\Rightarrow\\quad L=\\frac{X_L}{2\\pi f}'
              }
            />
            <Line
              math={`L\\approx\\frac{${rounded(v.reactance)}\\,\\Omega}{2\\pi\\cdot${pp(d.frequency)}\\,\\mathrm{Hz}}`}
            />
            <Result
              symbol="L"
              value={v.inductance * 1000}
              unit={'\\mathrm{mH}'}
            />
          </>
        )
      },
    },
  ],
}
