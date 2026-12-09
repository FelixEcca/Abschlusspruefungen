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
  outputPower: number
  lineCurrent: number
  efficiency: number
  capacitance: number
  compensation: 'given' | 'full'
  context: number
}
const contexts = [
  'Ein Pumpenmotor',
  'Ein Lüftermotor',
  'Ein Kompressormotor',
  'Ein Motor einer Förderanlage',
]
function values(d: DATA) {
  const active = (d.outputPower * 1000) / d.efficiency
  const apparent1 = Math.sqrt(3) * d.voltage * d.lineCurrent
  const reactive1 = Math.sqrt(apparent1 ** 2 - active ** 2)
  const cos1 = active / apparent1
  const phi1 = Math.acos(cos1)
  const compensation =
    d.compensation === 'full'
      ? reactive1
      : 3 * 2 * Math.PI * d.frequency * d.capacitance * 1e-6 * d.voltage ** 2
  const reactive2 = reactive1 - compensation
  const apparent2 = Math.hypot(active, reactive2)
  const cos2 = active / apparent2
  const phi2 = Math.atan2(reactive2, active)
  return {
    active,
    apparent1,
    reactive1,
    cos1,
    phi1,
    compensation,
    reactive2,
    apparent2,
    cos2,
    phi2,
  }
}

export const exercise26002: Exercise<DATA> = {
  title: 'Sternmotor: Kompensation im Dreieck',
  source: 'Kompensation im Drehstrom – Aufgabe 2, Kompensationsangabe ergänzt',
  useCalculator: true,
  duration: 16,
  originalData: {
    voltage: 400,
    frequency: 50,
    outputPower: 20,
    lineCurrent: 50,
    efficiency: 0.8,
    capacitance: 100,
    compensation: 'given',
    context: 0,
  },
  generator: rng => {
    const voltage = rng.randomItemFromArray([400, 415, 480])
    const frequency = rng.randomItemFromArray([50, 60])
    const outputPower = rng.randomItemFromArray([
      7.5, 11, 15, 18.5, 20, 22, 30, 37,
    ])
    const efficiency = rng.randomItemFromArray([0.8, 0.82, 0.85, 0.88, 0.9])
    const cos = rng.randomItemFromArray([0.6, 0.65, 0.7, 0.75, 0.8, 0.82])
    const active = (outputPower * 1000) / efficiency
    const lineCurrent =
      Math.round((active / (Math.sqrt(3) * voltage * cos)) * 100) / 100
    const reactive = Math.sqrt(
      (Math.sqrt(3) * voltage * lineCurrent) ** 2 - active ** 2,
    )
    const fraction = rng.randomItemFromArray([0.25, 0.45, 0.65, 0.85])
    const capacitance = Math.max(
      5,
      Math.round(
        (((reactive * fraction) /
          (3 * 2 * Math.PI * frequency * voltage ** 2)) *
          1e6) /
          5,
      ) * 5,
    )
    return {
      voltage,
      frequency,
      outputPower,
      lineCurrent,
      efficiency,
      capacitance,
      compensation: rng.randomItemFromArray<'given' | 'full'>([
        'given',
        'given',
        'given',
        'full',
      ]),
      context: rng.randomIntBetween(0, 3),
    }
  },
  constraint: ({ data: d }) => {
    if (
      ![
        d.voltage,
        d.frequency,
        d.outputPower,
        d.lineCurrent,
        d.efficiency,
        d.capacitance,
      ].every(x => Number.isFinite(x) && x > 0) ||
      d.efficiency > 1 ||
      !['given', 'full'].includes(d.compensation) ||
      ![0, 1, 2, 3].includes(d.context)
    )
      return false
    const v = values(d)
    return (
      Object.values(v).every(Number.isFinite) &&
      v.cos1 > 0 &&
      v.cos1 < 1 &&
      v.compensation > 0 &&
      v.reactive2 >= 0 &&
      v.cos2 > v.cos1 &&
      v.cos2 <= 1 &&
      (d.compensation === 'full' || v.reactive2 > 0)
    )
  },
  intro: ({ data: d }) => (
    <>
      <p>
        {contexts[d.context]} wird symmetrisch in Stern an einem Drehstromnetz
        betrieben.
      </p>
      <Line
        math={`U_N=${pp(d.voltage)}\\,\\mathrm V,\\qquad f=${pp(d.frequency)}\\,\\mathrm{Hz}`}
      />
      <Line
        math={`P_{\\mathrm{ab}}=${pp(d.outputPower)}\\,\\mathrm{kW},\\qquad\\eta=${pp(d.efficiency)}`}
      />
      <Line math={`I_1=I_2=I_3=${pp(d.lineCurrent)}\\,\\mathrm A`} />
      <p>Der angegebene Strom ist der Außenleiterstrom vor der Kompensation.</p>
      <Network motorStar compensated />
      <p>
        Die drei gleichen Kondensatoren sind im Dreieck angeschlossen und werden
        erst im zweiten Teil zugeschaltet. Die Motorstränge sind mit{' '}
        <InlineMath math="Z_1,Z_2,Z_3" /> bezeichnet.
      </p>
      {d.compensation === 'given' ? (
        <>
          <p>Für die Kompensation gilt zusätzlich:</p>
          <Line math={`C_1=C_2=C_3=${pp(d.capacitance)}\\,\\mu\\mathrm F`} />
        </>
      ) : (
        <p>
          Der Motor soll vollständig kompensiert werden:{' '}
          <InlineMath math={'\\cos\\varphi_2=1'} />.
        </p>
      )}
      <p>
        Betrachte ideale, verlustfreie Kondensatoren. Die elektrische
        Wirkleistung des Motors bleibt unverändert. Rechne mit ungerundeten
        Zwischenwerten. Runde Endergebnisse auf zwei Nachkommastellen,
        Leistungsfaktoren auf vier Nachkommastellen.
      </p>
    </>
  ),
  tasks: [
    {
      task: () => (
        <p>
          Berechne ohne Kompensationskondensatoren die dem Netz entnommene
          Scheinleistung, Wirkleistung und Blindleistung. Bestimme den
          Leistungsfaktor und den Phasenverschiebungswinkel.
        </p>
      ),
      solution: ({ data: d }) => {
        const v = values(d)
        return (
          <>
            <p>
              Die Wellenleistung ist nicht die elektrische
              Wirkleistungsaufnahme:
            </p>
            <Line
              math={`P=\\frac{P_{\\mathrm{ab}}}{\\eta}=\\frac{${pp(d.outputPower)}\\,\\mathrm{kW}}{${pp(d.efficiency)}}`}
            />
            <Result symbol="P" value={v.active / 1000} unit={'\\mathrm{kW}'} />
            <Line math={'S_1=\\sqrt3\\,U_N I'} />
            <Line
              math={`S_1=\\sqrt3\\cdot${pp(d.voltage)}\\,\\mathrm V\\cdot${pp(d.lineCurrent)}\\,\\mathrm A`}
            />
            <Result
              symbol="S_1"
              value={v.apparent1 / 1000}
              unit={'\\mathrm{kVA}'}
            />
            <Line math={'Q_1=\\sqrt{S_1^2-P^2}'} />
            <Line
              math={`Q_1\\approx\\sqrt{${rounded(v.apparent1 / 1000)}^2-${rounded(v.active / 1000)}^2}\\,\\mathrm{kvar}`}
            />
            <Result
              symbol="Q_1"
              value={v.reactive1 / 1000}
              unit={'\\mathrm{kvar}'}
            />
            <Line math={'\\cos\\varphi_1=\\frac{P}{S_1}'} />
            <Line
              math={`\\cos\\varphi_1\\approx\\frac{${rounded(v.active / 1000)}}{${rounded(v.apparent1 / 1000)}}`}
            />
            <Result symbol={'\\cos\\varphi_1'} value={v.cos1} digits={4} />
            <Line math={'\\varphi_1=\\arccos(P/S_1)'} />
            <Result
              symbol={'\\varphi_1'}
              value={(v.phi1 * 180) / Math.PI}
              unit={'{}^\\circ'}
            />
            <p>Die Blindleistung ist induktiv.</p>
          </>
        )
      },
    },
    {
      task: () => (
        <p>
          Berechne den Betrag der kapazitiven Blindleistung aller drei
          Kondensatoren. Bestimme den Leistungsfaktor und den
          Phasenverschiebungswinkel nach der Kompensation.
        </p>
      ),
      solution: ({ data: d }) => {
        const v = values(d)
        return (
          <>
            <p>
              Wir verwenden die kapazitive Blindleistung als positiven Betrag
              und ziehen sie von der induktiven Blindleistung ab.
            </p>
            {d.compensation === 'given' ? (
              <>
                <p>
                  In Dreieck liegt an jedem Kondensator die Außenleiterspannung
                  an:
                </p>
                <Line math={`U_C=U_N=${pp(d.voltage)}\\,\\mathrm V`} />
                <Line
                  math={
                    'Q_{C,\\mathrm{ges}}=3\\,\\omega C U_C^2,\\qquad\\omega=2\\pi f'
                  }
                />
                <Line
                  math={`C=${pp(d.capacitance)}\\,\\mu\\mathrm F=${pp(d.capacitance * 1e-6)}\\,\\mathrm F`}
                />
                <Line
                  math={`Q_{C,\\mathrm{ges}}=3\\cdot2\\pi\\cdot${pp(d.frequency)}\\,\\mathrm{Hz}\\cdot${pp(d.capacitance * 1e-6)}\\,\\mathrm F\\cdot(${pp(d.voltage)}\\,\\mathrm V)^2`}
                />
              </>
            ) : (
              <>
                <p>
                  Bei vollständiger Kompensation muss die gesamte induktive
                  Blindleistung ausgeglichen werden:
                </p>
                <Line math={'Q_{C,\\mathrm{ges}}=Q_1'} />
              </>
            )}
            <Result
              symbol={'Q_{C,\\mathrm{ges}}'}
              value={v.compensation / 1000}
              unit={'\\mathrm{kvar}'}
            />
            <Line math={'Q_2=Q_1-Q_{C,\\mathrm{ges}}'} />
            <Line
              math={`Q_2\\approx(${rounded(v.reactive1 / 1000)}-${rounded(v.compensation / 1000)})\\,\\mathrm{kvar}`}
            />
            <Result
              symbol="Q_2"
              value={v.reactive2 / 1000}
              unit={'\\mathrm{kvar}'}
            />
            <Line math={'S_2=\\sqrt{P^2+Q_2^2}'} />
            <Line
              math={`S_2\\approx${rounded(v.apparent2 / 1000)}\\,\\mathrm{kVA}`}
            />
            <Line
              math={
                '\\cos\\varphi_2=\\frac{P}{S_2},\\qquad\\varphi_2=\\arctan(Q_2/P)'
              }
            />
            <Result symbol={'\\cos\\varphi_2'} value={v.cos2} digits={4} />
            <Result
              symbol={'\\varphi_2'}
              value={(v.phi2 * 180) / Math.PI}
              unit={'{}^\\circ'}
            />
            <p>
              {d.compensation === 'full'
                ? 'Die Blindleistung am Netzanschluss ist vollständig ausgeglichen.'
                : 'Die Anlage bleibt induktiv, benötigt aber weniger Blindleistung aus dem Netz.'}
            </p>
          </>
        )
      },
    },
  ],
}
