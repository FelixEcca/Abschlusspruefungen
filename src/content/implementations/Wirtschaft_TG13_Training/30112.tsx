import { Exercise } from '@/data/types'

interface DATA {
  picks: number[] // drei Indizes in scenarios
}

type Curve = 'A' | 'N'

const scenarios: { text: string; curve: Curve; dir: 1 | -1; why: string }[] = [
  {
    text: 'Wegen guten Wetters fällt die Kaffee-Ernte weltweit besonders ertragreich aus.',
    curve: 'A',
    dir: 1,
    why: 'Es wird mehr Kaffee angeboten.',
  },
  {
    text: 'Frost zerstört in einem wichtigen Anbauland einen Großteil der Kaffeeplantagen.',
    curve: 'A',
    dir: -1,
    why: 'Es wird weniger Kaffee angeboten.',
  },
  {
    text: 'Die Transport- und Energiekosten der Kaffeeproduzenten steigen stark.',
    curve: 'A',
    dir: -1,
    why: 'Zu jedem Preis lohnt sich weniger Angebot.',
  },
  {
    text: 'Neue Erntemaschinen senken die Produktionskosten deutlich.',
    curve: 'A',
    dir: 1,
    why: 'Zu jedem Preis kann mehr angeboten werden.',
  },
  {
    text: 'Mehrere neue Anbieter treten in den Markt ein.',
    curve: 'A',
    dir: 1,
    why: 'Das Angebot steigt.',
  },
  {
    text: 'Ein Trend in sozialen Medien macht Kaffeegetränke bei Jugendlichen sehr beliebt.',
    curve: 'N',
    dir: 1,
    why: 'Zu jedem Preis wird mehr Kaffee nachgefragt.',
  },
  {
    text: 'Tee wird deutlich teurer, viele Teetrinker steigen auf Kaffee um.',
    curve: 'N',
    dir: 1,
    why: 'Kaffee ersetzt das teurere Gut (Substitutionsgut).',
  },
  {
    text: 'Eine viel beachtete Studie warnt vor zu hohem Kaffeekonsum.',
    curve: 'N',
    dir: -1,
    why: 'Zu jedem Preis wird weniger nachgefragt.',
  },
  {
    text: 'Wegen einer Wirtschaftskrise sinken die Einkommen vieler Haushalte.',
    curve: 'N',
    dir: -1,
    why: 'Die Haushalte kaufen weniger.',
  },
]

function effect(s: (typeof scenarios)[number]) {
  const price = s.curve === 'A' ? -s.dir : s.dir
  const qty = s.dir
  return { price, qty }
}

function intersect(
  [x1, y1, x2, y2]: number[],
  [x3, y3, x4, y4]: number[],
): [number, number] {
  const m1 = (y2 - y1) / (x2 - x1)
  const m2 = (y4 - y3) / (x4 - x3)
  const x = (y3 - y1 + m1 * x1 - m2 * x3) / (m1 - m2)
  return [x, y1 + m1 * (x - x1)]
}

function Diagram({ curve, dir }: { curve: Curve; dir: 1 | -1 }) {
  const shift = 45 * dir
  const n0 = [70, 45, 280, 195]
  const a0 = [70, 185, 260, 45]
  const move = (l: number[]) => [l[0] + shift, l[1], l[2] + shift, l[3]]
  const n1 = curve === 'N' ? move(n0) : n0
  const a1 = curve === 'A' ? move(a0) : a0
  const [x0, y0] = intersect(n0, a0)
  const [x1, y1] = intersect(n1, a1)
  const ox = 40
  const oy = 215
  const moved = curve === 'A' ? a1 : n1
  const base = curve === 'A' ? a0 : n0
  const fixed = curve === 'A' ? n0 : a0
  const id = `arrow30112${curve}${dir}`
  return (
    <svg viewBox="0 0 320 245" className="my-3 w-full max-w-xs" role="img">
      <defs>
        <marker
          id={id}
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
        <line x1={ox} y1={oy} x2={ox} y2={15} markerEnd={`url(#${id})`} />
        <line x1={ox} y1={oy} x2={310} y2={oy} markerEnd={`url(#${id})`} />
        <line x1={fixed[0]} y1={fixed[1]} x2={fixed[2]} y2={fixed[3]} />
        <line
          x1={base[0]}
          y1={base[1]}
          x2={base[2]}
          y2={base[3]}
          strokeDasharray="6 4"
        />
        <line
          x1={moved[0]}
          y1={moved[1]}
          x2={moved[2]}
          y2={moved[3]}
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
      <g fill="currentColor" fontSize="11">
        <text x={8} y={12}>
          Preis
        </text>
        <text x={262} y={240}>
          Menge
        </text>
        <text x={fixed[2] + 2} y={fixed[3] + (curve === 'A' ? 4 : -4)}>
          {curve === 'A' ? 'N' : 'A'}
        </text>
        <text x={base[2] - 6} y={base[3] + (curve === 'A' ? -6 : 12)}>
          {curve}₀
        </text>
        <text
          x={moved[2] - 6}
          y={moved[3] + (curve === 'A' ? -6 : 12)}
          className="fill-blue-600"
        >
          {curve}₁
        </text>
        <text x={2} y={y0 + (y0 < y1 ? -2 : 10)}>
          P₀
        </text>
        <text x={2} y={y1 + (y1 < y0 ? -2 : 10)}>
          P₁
        </text>
        <text x={x0 - (x0 < x1 ? 14 : 0)} y={oy + 14}>
          M₀
        </text>
        <text x={x1 - (x1 < x0 ? 14 : 0)} y={oy + 14}>
          M₁
        </text>
      </g>
    </svg>
  )
}

export const exercise30112: Exercise<DATA> = {
  title: 'Verschiebung von Angebots- und Nachfragekurve',
  useCalculator: false,
  duration: 8,
  test: { answer: 'explanation', input: 'scribble' },
  originalData: { picks: [0, 5, 8] },
  generator: rng => ({
    picks: rng.shuffleArray(scenarios.map((_, i) => i)).slice(0, 3),
  }),
  // Mindestens eine Angebots- und eine Nachfrageänderung
  constraint: ({ data }) =>
    new Set(data.picks.map(i => scenarios[i].curve)).size === 2,
  intro: () => (
    <p>
      Beurteilen Sie jeweils, welche Kurve sich in welche Richtung verschiebt
      und wie sich Gleichgewichtspreis und Gleichgewichtsmenge auf dem
      Kaffeemarkt ändern.
    </p>
  ),
  tasks: [0, 1, 2].map(index => ({
    task: ({ data }) => <p>{scenarios[data.picks[index]].text}</p>,
    solution: ({ data }) => {
      const s = scenarios[data.picks[index]]
      const e = effect(s)
      return (
        <>
          <p>
            {s.why}{' '}
            <strong>
              Die {s.curve === 'A' ? 'Angebotskurve' : 'Nachfragekurve'}{' '}
              verschiebt sich nach {s.dir > 0 ? 'rechts' : 'links'}.
            </strong>
          </p>
          <p>
            Gleichgewichtspreis {e.price > 0 ? 'steigt' : 'sinkt'},
            Gleichgewichtsmenge {e.qty > 0 ? 'steigt' : 'sinkt'}.
          </p>
          <Diagram curve={s.curve} dir={s.dir} />
        </>
      )
    },
  })),
}
