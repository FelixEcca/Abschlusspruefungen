import { Exercise } from '@/data/types'

interface DATA {
  base: number // niedrigster Preis in Cent
  supply: number[] // Menge zum Mindestpreis prices[i]
  demand: number[] // Menge zum Höchstpreis prices[i]
}

function prices(d: DATA) {
  return [0, 1, 2, 3, 4].map(i => (d.base + 5 * i) / 100)
}

function euro(x: number) {
  return x.toLocaleString('de-DE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

// Anbieter verkaufen ab ihrem Mindestpreis, Nachfrager kaufen bis zu ihrem Höchstpreis.
function market(d: DATA) {
  return prices(d).map((p, k) => {
    const s = d.supply.slice(0, k + 1).reduce((a, b) => a + b, 0)
    const n = d.demand.slice(k).reduce((a, b) => a + b, 0)
    return { p, s, n, u: Math.min(s, n) }
  })
}

function equilibrium(d: DATA) {
  const rows = market(d)
  const max = Math.max(...rows.map(r => r.u))
  return { rows, index: rows.findIndex(r => r.u === max), max }
}

const cell = 'border px-1.5 py-1 text-center'

function Orders({ data }: { data: DATA }) {
  const p = prices(data)
  return (
    <div className="my-3 overflow-x-auto">
      <table className="text-xs">
        <tbody>
          <tr className="font-semibold">
            <td className={cell}>Anbieter</td>
            <td className={cell}>Mindestpreis je Pfund in EUR</td>
            <td className={cell}>Menge in Mio. Pfund</td>
            <td className="w-3"></td>
            <td className={cell}>Nachfrager</td>
            <td className={cell}>Höchstpreis je Pfund in EUR</td>
            <td className={cell}>Menge in Mio. Pfund</td>
          </tr>
          {[0, 1, 2, 3, 4].map(i => (
            <tr key={i}>
              <td className={cell}>A{i + 1}</td>
              <td className={cell}>{euro(p[i])}</td>
              <td className={cell}>{data.supply[i]}</td>
              <td></td>
              <td className={cell}>N{i + 1}</td>
              <td className={cell}>{euro(p[4 - i])}</td>
              <td className={cell}>{data.demand[4 - i]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

function MarketTable({ data, filled }: { data: DATA; filled?: boolean }) {
  const { rows, index } = equilibrium(data)
  return (
    <div className="my-3 overflow-x-auto">
      <table className="text-xs">
        <tbody>
          <tr className="font-semibold">
            <td className={cell}>Preis in EUR je Pfund</td>
            <td className={cell}>Gesamtangebot in Mio. Pfund</td>
            <td className={cell}>Gesamtnachfrage in Mio. Pfund</td>
            <td className={cell}>Umsetzbare Menge in Mio. Pfund</td>
          </tr>
          {rows.map((r, k) => (
            <tr
              key={k}
              className={filled && k === index ? 'bg-green-100 font-bold' : ''}
            >
              <td className={cell}>{euro(r.p)}</td>
              <td className={cell}>{filled ? r.s : ''}</td>
              <td className={cell}>{filled ? r.n : ''}</td>
              <td className={cell}>{filled ? r.u : ''}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

// Schnittpunkt zweier Geraden durch je zwei Punkte
function intersect(
  [x1, y1, x2, y2]: number[],
  [x3, y3, x4, y4]: number[],
): [number, number] {
  const m1 = (y2 - y1) / (x2 - x1)
  const m2 = (y4 - y3) / (x4 - x3)
  const x = (y3 - y1 + m1 * x1 - m2 * x3) / (m1 - m2)
  return [x, y1 + m1 * (x - x1)]
}

function ShiftDiagram() {
  const n = [70, 45, 290, 195]
  const a0 = [55, 175, 225, 45]
  const a1 = [105, 175, 275, 45]
  const [x0, y0] = intersect(n, a0)
  const [x1, y1] = intersect(n, a1)
  const ox = 40
  const oy = 215
  return (
    <svg
      viewBox="0 0 320 250"
      className="my-3 w-full max-w-sm"
      role="img"
      aria-label="Preis-Mengen-Diagramm: Die Angebotskurve verschiebt sich nach rechts, der Gleichgewichtspreis sinkt und die Menge steigt."
    >
      <defs>
        <marker
          id="arrow30002"
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M0,0 L10,5 L0,10 z" fill="currentColor" />
        </marker>
      </defs>
      <g stroke="currentColor" fill="none" strokeWidth="1.5">
        <line x1={ox} y1={oy} x2={ox} y2={15} markerEnd="url(#arrow30002)" />
        <line x1={ox} y1={oy} x2={310} y2={oy} markerEnd="url(#arrow30002)" />
        <line x1={n[0]} y1={n[1]} x2={n[2]} y2={n[3]} />
        <line
          x1={a0[0]}
          y1={a0[1]}
          x2={a0[2]}
          y2={a0[3]}
          strokeDasharray="6 4"
        />
        <line
          x1={a1[0]}
          y1={a1[1]}
          x2={a1[2]}
          y2={a1[3]}
          className="text-blue-600"
          stroke="currentColor"
        />
      </g>
      <g stroke="currentColor" strokeWidth="0.8" strokeDasharray="3 3">
        <line x1={ox} y1={y0} x2={x0} y2={y0} />
        <line x1={x0} y1={y0} x2={x0} y2={oy} />
        <line x1={ox} y1={y1} x2={x1} y2={y1} />
        <line x1={x1} y1={y1} x2={x1} y2={oy} />
      </g>
      <line
        x1={150}
        y1={110}
        x2={190}
        y2={110}
        stroke="currentColor"
        strokeWidth="1.5"
        markerEnd="url(#arrow30002)"
      />
      <g fill="currentColor" fontSize="11">
        <text x={8} y={12}>
          Preis
        </text>
        <text x={262} y={240}>
          Menge
        </text>
        <text x={294} y={198}>
          N
        </text>
        <text x={a0[2] - 4} y={a0[3] - 6}>
          A₀
        </text>
        <text x={a1[2] - 4} y={a1[3] - 6} className="fill-blue-600">
          A₁
        </text>
        <text x={4} y={y0 + 4}>
          Pg₀
        </text>
        <text x={4} y={y1 + 8}>
          Pg₁
        </text>
        <text x={x0 - 12} y={oy + 14}>
          Mg₀
        </text>
        <text x={x1 - 6} y={oy + 14}>
          Mg₁
        </text>
      </g>
    </svg>
  )
}

export const exercise30002: Exercise<DATA> = {
  title: 'Angebot und Nachfrage',
  source: '2023/2024 · BPE Wirtschaftsordnung',
  useCalculator: true,
  duration: 25,
  test: { answer: 'work', input: 'camera' },
  originalData: {
    base: 159,
    supply: [4, 12, 6, 4, 4],
    demand: [12, 6, 4, 4, 2],
  },
  generator: rng => {
    const q = () => rng.randomItemFromArray([2, 4, 6, 8, 10, 12])
    return {
      base: rng.randomIntBetween(120, 320, 5) - 1,
      supply: [q(), q(), q(), q(), q()],
      demand: [q(), q(), q(), q(), q()],
    }
  },
  // Eindeutiges Gleichgewicht, nicht am Rand der Tabelle
  constraint: ({ data }) => {
    const { rows, index, max } = equilibrium(data)
    return (
      index >= 1 && index <= 3 && rows.filter(r => r.u === max).length === 1
    )
  },
  intro: ({ data }) => (
    <>
      <p>
        Auf dem Weltmarkt wird Kaffee zwischen Kaffeeproduzenten und
        Kaffeeröstereien an der Börse gehandelt. Für die Sorte „Robusta“ liegen
        folgende Kauf- und Verkaufsaufträge vor:
      </p>
      <Orders data={data} />
    </>
  ),
  tasks: [
    {
      task: ({ data }) => (
        <>
          <p>
            Arbeiten Sie mit Hilfe der Tabelle das Marktgleichgewicht heraus.
          </p>
          <MarketTable data={data} />
        </>
      ),
      solution: ({ data }) => {
        const { rows, index } = equilibrium(data)
        return (
          <>
            <p>
              Ein Anbieter verkauft zu seinem Mindestpreis und zu jedem höheren
              Preis. Ein Nachfrager kauft zu seinem Höchstpreis und zu jedem
              niedrigeren Preis. Umsetzbar ist jeweils die kleinere der beiden
              Mengen.
            </p>
            <MarketTable data={data} filled />
            <p>
              <strong>
                Marktgleichgewicht: Gleichgewichtspreis {euro(rows[index].p)} €
                je Pfund, Gleichgewichtsmenge {rows[index].u} Millionen Pfund.
              </strong>{' '}
              Bei diesem Preis wird die größte Menge umgesetzt.
            </p>
          </>
        )
      },
    },
    {
      test: { answer: 'explanation', input: 'camera' },
      task: () => (
        <p>
          Beurteilen Sie, ob die Voraussetzungen des vollkommenen Marktes an der
          Börse für Kaffee vorliegen.
        </p>
      ),
      solution: () => (
        <>
          <p>Zum Beispiel:</p>
          <ul className="list-disc pl-6">
            <li>
              <strong>Homogenität der Güter:</strong> gegeben, da nur Kaffee der
              Sorte „Robusta“ gehandelt wird.
            </li>
            <li>
              <strong>Keine Präferenzen:</strong> gegeben, da es an der Börse
              keine persönlichen, räumlichen oder zeitlichen Vorlieben zwischen
              Anbietern und Nachfragern gibt.
            </li>
            <li>
              <strong>Vollständige Markttransparenz:</strong> weitgehend
              gegeben, da an der Börse alle Kauf- und Verkaufsaufträge bekannt
              sind.
            </li>
          </ul>
          <p>
            <strong>
              Alle Voraussetzungen sind erfüllt, es liegt ein vollkommener Markt
              vor.
            </strong>{' '}
            Mit passender Begründung ist auch das gegenteilige Fazit möglich.
          </p>
        </>
      ),
    },
    {
      test: { answer: 'drawing', input: 'camera' },
      task: () => (
        <>
          <p>
            Als Grund für eine Rabattschlacht der Discounter beim Kaffee wird
            der sinkende Kaffeepreis auf dem Weltmarkt genannt.
          </p>
          <p>
            Erläutern Sie eine mögliche Ursache für den sinkenden Kaffeepreis
            auf dem Weltmarkt. Stellen Sie die Situation auch in einem
            Preis-Mengen-Diagramm dar.
          </p>
        </>
      ),
      solution: () => (
        <>
          <p>
            Zum Beispiel: Die Kaffee-Ernte fällt weltweit ertragreicher aus.
            Dadurch steigt das Angebot, die Angebotskurve verschiebt sich nach
            rechts (von A₀ nach A₁). Der Gleichgewichtspreis sinkt (Pg₁ &lt;
            Pg₀), die Gleichgewichtsmenge steigt (Mg₁ &gt; Mg₀).
          </p>
          <ShiftDiagram />
          <p className="text-sm text-gray-600">
            Mit passender Erläuterung ist auch eine Verschiebung der
            Nachfragekurve nach links möglich, z. B. weil weniger Kaffee
            getrunken wird.
          </p>
        </>
      ),
    },
  ],
}
