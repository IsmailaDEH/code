import { specialist, Technology } from './Technology'
import { models, fmt, point } from '../models'
import { type Lesson } from '../course'
const z = (x: number) => Number(x.toFixed(3))
function scale(x: number, a: number, b: number, min: number, max: number) {
  return min + ((x - a) * (max - min)) / (b - a)
}
const labels: Record<string, string[]> = {
  logique: ['A et B', 'ET', 'Bit de sortie'],
  can: ['Signal', 'Quantification', 'Code binaire'],
  cna: ['Mot binaire', 'Pondération', 'Tension'],
  arduino: ['Horloge', 'Boucle', 'LED L'],
  esp32: ['Consigne', 'Impulsions', 'Moyenne'],
  capteur: ['Grandeur', 'Sonde', 'Lecture'],
  bus: ['Maître', 'SDA + SCL', 'Périphérique'],
  pcb: ['Pastille', 'Piste cuivre', 'Pastille'],
  moteur: ['Stator', 'Champ', 'Rotor'],
  solaire: ['Soleil', 'Cellules', 'Puissance'],
  batterie: ['Réserve', 'Conversion', 'Charge'],
  reseau: ['Production', 'Ligne', 'Récepteur'],
  protection: ['Aller', 'Comparaison', 'Retour'],
  detection: ['Pièce', 'Seuil', 'Présence'],
  action: ['Moteur', 'Tambour', 'Effort'],
  air: ['Air', 'Piston', 'Tige'],
  api: ['Entrées', 'Programme', 'Sorties'],
  ladder: ['M ou Q', 'NON arrêt', 'Bobine Q'],
  fbd: ['IN', 'TON', 'Q'],
  st: ['Demande', 'Limites', 'Sortie'],
  sfc: ['Étape 1', 'Condition', 'Étape 2'],
  grafcet: ['Départ', 'A et B', 'Convergence'],
  pid: ['Écart', 'P + I + D', 'Commande'],
  supervision: ['Procédé', 'Acquisition', 'Historique'],
  modbus: ['Registres', 'Décodage', 'Valeur'],
  arret: ['Détection', 'Retard', 'Freinage'],
  commande: ['Objectif', 'Correction', 'Position'],
  ros: ['Publication', 'Topic', 'Abonnement'],
  usine: ['Transfert', 'Prise', 'Dépose'],
  tapis: ['Cellule', 'Convoyeur', 'Arrivée'],
  transfo: ['Primaire', 'Flux variable', 'Secondaire'],
  buck: ['Source', 'Découpage', 'Filtrage'],
  aop: ['Entrée +', 'AOP', 'Sortie'],
  mos: ['Grille', 'Canal N', 'Charge'],
  alim: ['Alternatif', 'Redresseur', 'Réservoir'],
}
function Circuit({ id }: { id: string }) {
  const cap = ['rc', 'filtre', 'securite'].includes(id)
  const branch = ['noeud', 'mesure'].includes(id)
  const single = ['noeud', 'ohm', 'charge'].includes(id)
  return (
    <g>
      <path className="wire" d="M56 79V39H354V162H56V113M56 85V79M56 106V113M42 85h28m-21 21h14" />
      <text x="31" y="80">
        +
      </text>
      <text x="31" y="115">
        −
      </text>
      <text x="84" y="100">
        U
      </text>
      <path className="wire hot" d="M75 39h49l-8-5m8 5-8 5" />
      <text x="95" y="27">
        I
      </text>
      {!single && (
        <>
          <rect x="177" y="29" width="60" height="20" className="chip" />
          <text x="207" y="20">
            {id === 'pont' ? 'Rh' : 'R'}
          </text>
        </>
      )}
      {branch && (
        <>
          <path d="M195 39V162" className="wire" />
          <circle cx={195} cy={39} r={4} />
          <circle cx={195} cy={162} r={4} />
          {id === 'mesure' ? (
            <>
              <circle cx="195" cy="99" r="20" className="chip" />
              <text x="195" y="104">
                V
              </text>
            </>
          ) : (
            <>
              <rect x="185" y="75" width="20" height="48" className="chip" />
              <text x="165" y="105">
                A
              </text>
            </>
          )}
        </>
      )}
      {cap ? (
        <>
          <rect x={335} y={90} width={38} height={19} className="erase" />
          <path className="wire" d="M335 90h38m-38 19h38" />
          <text x="310" y="104">
            C
          </text>
        </>
      ) : id === 'diode' ? (
        <>
          <path d="M339 86h30l-15 25zM338 112h32" className="chip" />
          <text x="305" y="105">
            LED
          </text>
        </>
      ) : id === 'bobine' ? (
        <>
          <rect className="erase" x="347" y="68" width="20" height="64" />
          <path className="wire" d="M354 68q26 8 0 16t0 16t0 16t0 16" />
          <text x="311" y="105">
            L
          </text>
        </>
      ) : (
        <>
          <rect x={344} y={74} width={20} height={52} className="chip" />
          <text x="315" y="105">
            {id === 'noeud' ? 'B' : id === 'pont' ? 'Rb' : 'R'}
          </text>
        </>
      )}
      <text x={198} y="187">
        Retour
      </text>
    </g>
  )
}
function Visual({ id, a, b }: { id: string; a: number; b: number }) {
  if (specialist.includes(id)) return <Technology id={id} a={a} b={b} />
  if (['bras', 'servo', 'prise'].includes(id)) {
    const alpha = id === 'bras' ? a : 90 - a,
      beta = id === 'bras' ? b : 0
    const [x, y] = point(alpha, beta),
      elbow = point(alpha, 0).map((n) => (n * 2) / 3)
    return (
      <g>
        <circle cx={195} cy={99} r={87} className="dotted" />
        <path d="M195 5V193M74 99H299" className="axis" />
        <text x={58} y={103}>
          Base
        </text>
        <text x={330} y={96}>
          +x
        </text>
        <text x={223} y={14}>
          +y
        </text>
        <path
          d={`M195 99l${elbow[0] * 2.9} ${-elbow[1] * 2.9}L${195 + x * 2.9} ${99 - y * 2.9}`}
          stroke="var(--primary)"
          strokeWidth={10}
          strokeLinecap="round"
          fill="none"
        />
        {[[0, 0], elbow, [x, y]].map(([u, v], k) => (
          <circle key={k} className="chip" cx={195 + u * 2.9} cy={99 - v * 2.9} r={k === 0 ? 9 : 6} />
        ))}
        <text x={336} y={170}>
          {id === 'bras' ? 'y = ' + fmt(z(y)) : 'θ = ' + fmt(a) + '°'}
        </text>
      </g>
    )
  }
  if (id === 'mono' || id === 'tri' || id === 'esp32' || id === 'arduino') {
    const duty = id === 'esp32' ? a / 100 : a / (a + b)
    return (
      <g>
        <path d="M26 27V155M26 98H385" className="axis" />
        {Array.from({ length: id === 'tri' ? 3 : id === 'mono' ? 2 : 1 }, (_, i) => (
          <polyline
            key={i}
            fill="none"
            strokeWidth={2.8}
            stroke={['var(--primary)', '#009f88', '#e07e24'][i]}
            points={Array.from({ length: 361 }, (_, j) => [
              26 + j,
              98 -
                (id === 'esp32' || id === 'arduino'
                  ? j % 120 < 120 * duty
                    ? 55
                    : 0
                  : Math.sin(
                      (j * Math.PI) / 120 - (id === 'tri' ? (2 * Math.PI) / 3 : Math.acos(b)) * i,
                    ) * 54),
            ]).join(' ')}
          />
        ))}
        <text x="205" y="186">
          {id === 'tri'
            ? 'Phases · 0°, 120°, 240°'
            : id === 'mono'
              ? 'Tension et courant normalisés'
              : 'Temps haut · ' + fmt(100 * duty) + ' %'}
        </text>
        <text x="365" y="119">
          t →
        </text>
      </g>
    )
  }
  if (id === 'vision')
    return (
      <g>
        <path className="wire hot" d="M38 40L345 128M38 158L345 70" />
        <path className="wire" d="M38 40V158M243 48V148M345 70V128" />
        <text x="47" y="28">
          Objet
        </text>
        <text x="243" y="172">
          Foyer
        </text>
        <text x="346" y="150">
          Image
        </text>
      </g>
    )
  if (id === 'navigation')
    return (
      <g>
        <rect className="chip" x={147} y={45} width={110} height={110} rx={22} />
        <text x={202} y={83}>
          Avant
        </text>
        <path className="wire" d="M202 132V97l-6 7m6-7 6 7" />
        {[b, a].map((v, i) => (
          <g key={i}>
            <rect x={120 + i * 140} y={73} width={24} height={58} rx={6} />
            <path className="wire hot" d={'M' + (92 + i * 220) + ' 100v' + -v * 1.3} />
            <circle cx={92 + i * 220} cy={100 - v * 1.3} r={5} fill="var(--primary)" />
            <text x={122 + i * 160} y={183}>
              {(i ? 'D · ' : 'G · ') + v + ' cm/s'}
            </text>
          </g>
        ))}
      </g>
    )
  if (!labels[id]) return <Circuit id={id} />
  return (
    <g>
      {labels[id].map((label, i) => (
        <g key={i} transform={'translate(' + (9 + i * 139) + ',64)'}>
          <rect width={110} height={60} rx={11} className={i === 1 ? 'chip' : 'wire'} />
          <text x={55} y={35}>
            {label}
          </text>
          {i < 2 && <path d="M110 30h25l-6-5m6 5-6 5" className="wire hot" />}
        </g>
      ))}
      <text x={203} y={162}>
        {id === 'aop' ? 'Retour au − par le pont diviseur' : 'Lecture de gauche à droite'}
      </text>
    </g>
  )
}
export function Diagram({ lesson: l, a, b }: { lesson: Lesson; a: number; b: number }) {
  const m = models[l.id],
    [[x, unit, min, max, step], , name, out, , calc] = m
  const count = Math.round((max - min) / step)
  const points = Array.from({ length: count + 1 }, (_, i) => [
    min + i * step,
    calc(z(min + i * step), b),
  ])
  const reference = points.map(([v]) => [v, calc(z(v), m[1][5])])
  const values = [...points, ...reference].map((p) => p[1])
  const lo = Math.min(0, ...values),
    hi = Math.max(0, ...values) || 1
  const px = (v: number) => scale(v, min, max, 60, 384),
    py = (v: number) => scale(v, lo, hi, 151, 29)
  const stepped = ['detection', 'fbd', 'can', 'supervision', 'ros', 'usine'].includes(l.id)
  const trace = (data: number[][]) =>
    data
      .map(([v, w], i) => {
        const up = stepped && i > 0 ? z(px(v)) + ',' + z(py(data[i - 1][1])) + ' ' : ''
        return up + z(px(v)) + ',' + z(py(w))
      })
      .join(' ')
  return (
    <div className="figs">
      <figure>
        <svg
          viewBox="0 0 406 200"
          role="img"
          aria-label={'Illustration · ' + l.title + ' · ' + (labels[l.id]?.join(' vers ') || l.def)}
        >
          <Visual id={l.id} a={a} b={b} />
        </svg>
        <figcaption>
          Illustration · {labels[l.id] && !specialist.includes(l.id) ? 'Principe' : 'Schéma simplifié'}
        </figcaption>
      </figure>
      <figure>
        <svg
          viewBox="0 0 406 200"
          role="img"
          aria-label={name + ' en fonction de ' + x + ' · ' + fmt(calc(a, b)) + ' ' + out}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((j, i) => (
            <path
              key={i}
              className="axis"
              d={'M60 ' + (29 + j * 122) + 'H384M' + (60 + j * 324) + ' 29V151'}
            />
          ))}
          <text x="30" y="34">
            {fmt(hi)}
          </text>
          <text x="30" y="155">
            {fmt(lo)}
          </text>
          <text x="60" y="170">
            {fmt(min)}
          </text>
          <text x="378" y="170">
            {fmt(max)}
          </text>
          <text x="217" y="191">
            {x}
            {unit ? ' (' + unit + ')' : ''}
          </text>
          <text x="213" y="17">
            {name}
            {out ? ' (' + out + ')' : ''}
          </text>
          {b !== m[1][5] && <polyline className="dotted" points={trace(reference)} />}
          {count === 1 ? (
            points.map(([x, y]) => <circle key={x} cx={px(x)} cy={py(y)} r={4} fill="var(--primary)" />)
          ) : (
            <polyline strokeLinejoin="round" className="wire hot" points={trace(points)} />
          )}
          <path className="dotted" d={'M' + px(a) + ' 151V' + py(calc(a, b)) + 'H60'} />
          <circle
            cx={px(a)}
            cy={py(calc(a, b))}
            r={6}
            strokeWidth={3}
            stroke="var(--surface)"
            fill="var(--primary)"
          />
        </svg>
        <figcaption>
          Simulation · {fmt(a)} {unit} → {fmt(calc(a, b))} {out}
        </figcaption>
      </figure>
    </div>
  )
}
