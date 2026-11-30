import { Exercise } from '@/data/types'
import {
  faPause,
  faPlay,
  faRotateLeft,
  type IconDefinition,
} from '@fortawesome/free-solid-svg-icons'

interface DATA {
  animation: number
  text: number
  context: number
  mirror: boolean
}
const names = ['elastischer Stoß', 'vollständig unelastischer Stoß', 'Rückstoß']
const descriptions = [
  [
    'Zwei Messwagen stoßen mit idealen Federpuffern zusammen. Danach fahren sie getrennt weiter; die gesamte Bewegungsenergie ist gleich groß wie zuvor.',
    'Zwei Pucks stoßen auf einem Luftkissentisch zusammen. Im idealisierten Modell geht keine Bewegungsenergie in Wärme oder Verformung über.',
    'Zwei Stahlkugeln prallen in einer geraden Führungsrinne aufeinander. Sie trennen sich wieder, und ihre gesamte Bewegungsenergie bleibt erhalten.',
    'Zwei Modellwagen prallen an idealen elastischen Puffern ab. Der Gesamtimpuls und die gesamte Bewegungsenergie ändern sich dabei nicht.',
  ],
  [
    'Zwei Güterwagen rollen aufeinander zu. Beim Kontakt rasten ihre Kupplungen ein; danach rollen sie als Einheit weiter.',
    'Zwei Knetkugeln treffen aufeinander und bleiben aneinander haften. Sie besitzen danach eine gemeinsame Geschwindigkeit.',
    'Ein bewegter Messwagen trifft auf einen zweiten Wagen. Klettstreifen halten beide Wagen nach dem Kontakt zusammen.',
    'Ein horizontal geworfener Sandsack landet auf einem Rollwagen und bleibt darauf liegen. Danach bewegen sich Sack und Wagen gemeinsam.',
  ],
  [
    'Eine Person auf einem zunächst ruhenden Rollbrett wirft einen schweren Ball nach vorn und rollt dabei selbst nach hinten.',
    'Zwei zunächst ruhende Personen auf Rollschuhen stoßen sich gegenseitig ab und rollen in entgegengesetzte Richtungen.',
    'Zwischen zwei ruhenden Wagen wird eine gespannte Feder gelöst. Anschließend fahren die Wagen auseinander.',
    'Aus einem zunächst ruhenden Boot wird ein Paket waagerecht geworfen. Das Boot bewegt sich danach entgegengesetzt.',
  ],
]

function motion(kind: number, time: number) {
  if (kind === 0) {
    const t = Math.min(time, 1.8),
      after = Math.max(0, time - 1.8)
    return {
      x1: 70 + 50 * t - 40 * after,
      x2: 272 - 40 * t + 50 * after,
      v1: time < 1.8 ? 50 : -40,
      v2: time < 1.8 ? -40 : 50,
      contact: time >= 1.8,
    }
  }
  if (kind === 1) {
    const t = Math.min(time, 2.4),
      after = Math.max(0, time - 2.4)
    return {
      x1: 50 + 60 * t + 30 * after,
      x2: 234 + 30 * after,
      v1: time < 2.4 ? 60 : 30,
      v2: time < 2.4 ? 0 : 30,
      contact: time >= 2.4,
    }
  }
  const after = Math.max(0, time - 1.4)
  return {
    x1: 150 - 30 * after,
    x2: 230 + 60 * after,
    v1: time < 1.4 ? 0 : -30,
    v2: time < 1.4 ? 0 : 60,
    contact: time >= 1.4,
  }
}

function ControlIcon({ icon }: { icon: IconDefinition }) {
  return (
    <svg
      viewBox={`0 0 ${icon.icon[0]} ${icon.icon[1]}`}
      className="h-4 w-4"
      aria-hidden="true"
      focusable="false"
    >
      <path
        fill="currentColor"
        d={Array.isArray(icon.icon[4]) ? icon.icon[4][0] : icon.icon[4]}
      />
    </svg>
  )
}

function Motion({
  kind,
  mirror,
  context,
}: {
  kind: number
  mirror: boolean
  context: number
}) {
  const duration = 4.4
  const impact = [1.8, 2.4, 1.4][kind]
  const states = [motion(kind, 0), motion(kind, impact), motion(kind, duration)]
  const sx = (x: number) => (mirror ? 440 - x : x)
  const phase = (after: boolean) => (
    <animate
      attributeName="opacity"
      values={after ? '0;1;1' : '1;0;0'}
      keyTimes={`0;${impact / duration};1`}
      calcMode="discrete"
      dur={`${duration}s`}
      begin="indefinite"
      fill="freeze"
    />
  )
  const velocity = (v: number) => {
    if (!v) return null
    const start = 0,
      end = (mirror ? -1 : 1) * v * 0.4
    const sign = end > start ? 1 : -1
    return (
      <path
        d={`M${start},75H${end}l${-7 * sign},-4m${7 * sign},4l${-7 * sign},4`}
        stroke="#334155"
        fill="none"
        strokeWidth="2"
      />
    )
  }
  return (
    <div className="my-4" data-collision-animation>
      <svg
        viewBox="0 0 440 195"
        className="w-full"
        role="img"
        aria-label="Animation der Bewegung zweier Körper vor und nach einer Wechselwirkung"
      >
        <rect width="440" height="195" fill="#f8fafc" />
        <text x="18" y="26" fontSize="15">
          {kind === 2 ? 'Anfangszustand' : 'Vorher'}
          {phase(false)}
        </text>
        <text x="18" y="26" fontSize="15" opacity="0">
          Nachher
          {phase(true)}
        </text>
        <path d="M15,160H423l-7,-4m7,4l-7,4" fill="none" stroke="#64748b" />
        <text x="425" y="182" fontSize="14">
          x
        </text>
        {kind === 2 && (
          <path
            d="M170,124l5,-7l7,14l7,-14l7,14l7,-14l7,7"
            transform={mirror ? 'translate(440,0) scale(-1,1)' : undefined}
            fill="none"
            stroke="#64748b"
            strokeWidth="2"
          >
            {phase(false)}
          </path>
        )}
        {(['x1', 'x2'] as const).map((key, i) => (
          <g key={key} transform={`translate(${sx(states[0][key])} 0)`}>
            <animateTransform
              attributeName="transform"
              type="translate"
              values={states.map(s => `${sx(s[key])} 0`).join(';')}
              keyTimes={`0;${impact / duration};1`}
              dur={`${duration}s`}
              begin="indefinite"
              fill="freeze"
            />
            {kind === 1 && i === 0 && (
              <rect
                x={mirror ? -63 : -23}
                y="103"
                width="86"
                height="44"
                rx="4"
                fill="none"
                stroke="#15803d"
                strokeWidth="3"
                opacity="0"
              >
                {phase(true)}
              </rect>
            )}
            {context % 2 === 1 ? (
              <circle cx="0" cy="126" r="20" fill={i ? '#c2410c' : '#2563eb'} />
            ) : (
              <>
                <rect
                  x="-20"
                  y="108"
                  width="40"
                  height="30"
                  rx="3"
                  fill={i ? '#c2410c' : '#2563eb'}
                />
                <circle cx="-12" cy="144" r="6" fill="#334155" />
                <circle cx="12" cy="144" r="6" fill="#334155" />
              </>
            )}
            <text x="0" y="131" textAnchor="middle" fill="white" fontSize="17">
              {i + 1}
            </text>
            <g>
              {velocity(i ? states[0].v2 : states[0].v1)}
              {phase(false)}
            </g>
            <g opacity="0">
              {velocity(i ? states[1].v2 : states[1].v1)}
              {phase(true)}
            </g>
          </g>
        ))}
      </svg>
      <div className="mt-2 flex items-center gap-3">
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded border border-gray-400"
          title="Animation starten oder fortsetzen"
          aria-label="Animation starten oder fortsetzen"
          onClick={event => {
            const svg = event.currentTarget
              .closest('[data-collision-animation]')
              ?.querySelector('svg')
            if (!svg) return
            if (
              svg.dataset.started !== 'true' ||
              svg.getCurrentTime() >= duration
            ) {
              svg.setCurrentTime(0)
              svg.unpauseAnimations()
              svg
                .querySelectorAll<SVGAnimationElement>(
                  'animate, animateTransform',
                )
                .forEach(animation => animation.beginElement())
              svg.dataset.started = 'true'
            } else {
              svg.unpauseAnimations()
            }
          }}
        >
          <ControlIcon icon={faPlay} />
        </button>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded border border-gray-400"
          title="Animation pausieren"
          aria-label="Animation pausieren"
          onClick={event =>
            event.currentTarget
              .closest('[data-collision-animation]')
              ?.querySelector('svg')
              ?.pauseAnimations()
          }
        >
          <ControlIcon icon={faPause} />
        </button>
        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded border border-gray-400"
          title="Animation zurücksetzen"
          aria-label="Animation zurücksetzen"
          onClick={event => {
            const svg = event.currentTarget
              .closest('[data-collision-animation]')
              ?.querySelector('svg')
            if (!svg) return
            svg.setCurrentTime(0)
            svg.pauseAnimations()
            svg.dataset.started = 'false'
          }}
        >
          <ControlIcon icon={faRotateLeft} />
        </button>
      </div>
    </div>
  )
}
function explanation(kind: number) {
  return kind === 0
    ? 'Die Körper prallen ab und bewegen sich danach getrennt. Im idealen Modell der Animation bleibt auch die gesamte Bewegungsenergie erhalten.'
    : kind === 1
      ? 'Die Körper bewegen sich nach dem Kontakt zusammen mit gleicher Geschwindigkeit. Ein Teil der Bewegungsenergie wird in andere Energieformen umgewandelt.'
      : 'Die Körper bewegen sich zunächst nicht aufeinander zu, sondern werden aus der Ruhe durch eine innere Wechselwirkung auseinandergetrieben.'
}

export const exercise8028: Exercise<DATA> = {
  title: 'Stoßarten und Rückstoß erkennen',
  useCalculator: false,
  duration: 6,
  originalData: { animation: 0, text: 1, context: 0, mirror: false },
  generator: rng => {
    const kinds = rng.shuffleArray([0, 1, 2])
    return {
      animation: kinds[0],
      text: kinds[1],
      context: rng.randomIntBetween(0, 3),
      mirror: rng.randomBoolean(),
    }
  },
  constraint: ({ data: d }) =>
    [d.animation, d.text].every(k => [0, 1, 2].includes(k)) &&
    d.animation !== d.text &&
    [0, 1, 2, 3].includes(d.context) &&
    typeof d.mirror === 'boolean',
  intro: () => (
    <p>
      Betrachte ideale geradlinige Vorgänge. Äußere Kraftstöße in
      Bewegungsrichtung werden vernachlässigt. Wähle jeweils: elastischer Stoß,
      vollständig unelastischer Stoß oder Rückstoß. In der Animation bedeutet
      getrenntes Abprallen einen ideal elastischen Stoß.
    </p>
  ),
  tasks: [
    {
      task: ({ data: d }) => (
        <>
          <p>
            Starte die Animation und ordne den Vorgang zu. Begründe mit der
            Bewegung vor und nach der Wechselwirkung.
          </p>
          <Motion
            key={`${d.animation}-${d.mirror}-${d.context}`}
            kind={d.animation}
            mirror={d.mirror}
            context={d.context}
          />
        </>
      ),
      solution: ({ data }) => (
        <>
          <p>
            <strong>Es handelt sich um: {names[data.animation]}.</strong>
          </p>
          <p>{explanation(data.animation)}</p>
          {data.animation === 0 && (
            <p>
              Getrenntes Abprallen allein wäre in der Realität noch kein Beweis
              für einen elastischen Stoß. Hier gilt die im Modell genannte
              Idealisierung.
            </p>
          )}
        </>
      ),
    },
    {
      task: ({ data }) => (
        <>
          <p>{descriptions[data.text][data.context]}</p>
          <p>Ordne den Vorgang zu und begründe.</p>
        </>
      ),
      solution: ({ data }) => (
        <>
          <p>
            <strong>Es handelt sich um: {names[data.text]}.</strong>
          </p>
          <p>
            {data.text === 0
              ? 'Die gesamte Bewegungsenergie bleibt laut Beschreibung erhalten. Zusammen mit der Impulserhaltung kennzeichnet dies den ideal elastischen Stoß.'
              : explanation(data.text)}
          </p>
        </>
      ),
    },
  ],
}
