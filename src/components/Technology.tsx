import { fmt } from '../models'
export const specialist = [
  'ladder',
  'fbd',
  'st',
  'sfc',
  'grafcet',
  'pid',
  'modbus',
  'logique',
  'detection',
  'aop',
  'air',
  'transfo',
  'pcb',
  'protection',
]
type Props = { id: string; a: number; b: number }
function Ladder({ a, b }: Props) {
  return (
    <g>
      <path
        className="wire"
        d="M17 28V166M389 28V166M17 90H50V58H85M85 44V72M99 44V72M99 58H149V123H99M99 108V138M85 108V138M85 123H50V90M149 90H202M202 75V105M216 75V105M196 107L222 73M216 90H295M305 70Q285 90 305 110M329 70Q349 90 329 110M339 90H389"
      />
      <text x="92" y="34">
        Marche
      </text>
      <text x="92" y="158">
        Maintien Q
      </text>
      <text x="209" y="57">
        Arrêt
      </text>
      <text x="317" y="53">
        Bobine Q
      </text>
      <text x="205" y="185">
        Branche = {a}　·　Arrêt = {b}　·　Q⁺ = {a * (1 - b)}
      </text>
    </g>
  )
}
function Sequential({ id, a, b }: Props) {
  if (id === 'grafcet')
    return (
      <g>
        <path
          d="M202 9V48M194 26H210M95 48H309M95 53H309M96 53V149M308 53V149M95 149H309M95 154H309M202 154V192M194 170H210"
          className="wire"
        />
        <rect className="chip" x={47} y={71} width={98} height={52} rx={4} />
        <rect className="chip" x={259} y={71} width={98} height={52} rx={4} />
        <text x={94} y={102}>
          A · {a} s
        </text>
        <text x={308} y={102}>
          B · {b} s
        </text>
        <text x={282} y={29}>
          Départ
        </text>
        <text x={290} y={180}>
          Fin à {Math.max(a, b)} s
        </text>
      </g>
    )
  if (id === 'sfc')
    return (
      <g>
        <path className="wire" d="M101 57V149M80 101H122" />
        <rect className={a ? 'chip' : 'wire'} x="78" y="13" width="46" height="44" />
        <rect x="83" y="18" width="36" height="34" className="wire" />
        <text x="101" y="39">
          1
        </text>
        <rect x="78" y="149" width="46" height="42" className={a * b ? 'chip' : 'wire'} />
        <text x="101" y="176">
          2
        </text>
        <text x="245" y="39">
          Attente · X = {a}
        </text>
        <text x="245" y="106">
          Départ · r = {b}
        </text>
        <text x="245" y="175">
          Avance si X et r
        </text>
      </g>
    )
  return (
    <g>
      <rect x="124" y="38" width="157" height="124" rx={6} className="chip" />
      <path className="wire" d="M68 85h56M68 138h56M281 85h47M281 138h47" />
      <text x="202" y="64">
        TON
      </text>
      <text x="153" y="90">
        IN
      </text>
      <text x="40" y="90">
        1
      </text>
      <text x="153" y="143">
        PT
      </text>
      <text x="38" y="143">
        {b}
      </text>
      <text x="256" y="90">
        Q
      </text>
      <text x="255" y="143">
        ET
      </text>
      <text x="363" y="90">
        {Number(a >= b)}
      </text>
      <text x="363" y="143">
        {Math.min(a, b)}
      </text>
      <text x="202" y="186">
        Délais en ms · IN est maintenue à 1
      </text>
    </g>
  )
}
export function Technology({ id, a, b }: Props) {
  if (id === 'ladder') return <Ladder id={id} a={a} b={b} />
  if (['grafcet', 'sfc', 'fbd'].includes(id)) return <Sequential id={id} a={a} b={b} />
  if (id === 'logique')
    return (
      <g>
        <path d="M146 48H208A52 52 0 0 1 208 152H146Z" className="chip" />
        <path className="wire" d="M72 71H146M72 129H146M260 100H333" />
        <text x="43" y="76">
          A = {a}
        </text>
        <text x="43" y="134">
          B = {b}
        </text>
        <text x="206" y="105">
          ET
        </text>
        <text x="365" y="105">
          S = {a * b}
        </text>
      </g>
    )
  if (id === 'pid')
    return (
      <g>
        <circle className="wire" cx="98" cy="89" r="15" />
        <rect x="155" y="65" width="72" height="48" rx="8" className="chip" />
        <rect x="264" y="65" width="87" height="48" rx="8" className="wire" />
        <path
          className="wire"
          d="M19 89H83M113 89H155M227 89H264M351 89H385M367 89V150H98V104M21 89H76l-7-5M98 104l-6 7"
        />
        <text x="49" y="61">
          Cible
        </text>
        <text x="82" y="79">
          +
        </text>
        <text x="81" y="123">
          −
        </text>
        <text x="191" y="94">
          PID
        </text>
        <text x="307" y="94">
          Procédé
        </text>
        <text x="215" y="174">
          Retour de la mesure
        </text>
        <text x="200" y="38">
          Proportionnel · {fmt(a * b)} %
        </text>
      </g>
    )
  if (id === 'modbus')
    return (
      <g>
        {[a, b].map((v, j) => (
          <g key={j} transform={'translate(' + (15 + j * 191) + ',68)'}>
            <rect rx="7" width="181" height="61" className="chip" />
            <text x="90" y="-13">
              {j ? 'Mot bas' : 'Mot haut'} · {v}
            </text>
            <text x="90" y="36" fontFamily="monospace">
              {v.toString(2).padStart(16, '0')}
            </text>
            <text x="90" y="90">
              {j ? 'Bits 15 à 0' : 'Bits 31 à 16'}
            </text>
          </g>
        ))}
      </g>
    )
  if (id === 'st')
    return (
      <g>
        <path className="wire" d="M110 100H362M110 100V53M362 100V53" />
        <path className="wire hot" d={'M110 100H' + (110 + b * 1.68)} />
        <circle cx={110 + 1.68 * a} cy="65" r="6" />
        <circle fill="var(--primary)" cx={110 + 1.68 * Math.min(b, Math.max(a, 0))} cy="100" r="6" />
        <text x={200} y={35}>
          Demande · {a} %
        </text>
        <text x={110} y={127}>
          0
        </text>
        <text x={200} y={162}>
          Plafond · {b} %
        </text>
      </g>
    )
  if (id === 'detection')
    return (
      <g>
        <rect x={16} y={72} width={50} height={54} rx={5} className="chip" />
        <rect x={66} y={82} width={2.8 * b} height={34} fill="#47afac55" />
        <path d="M66 99H346" className="dotted" />
        <rect
          x={66 + 2.8 * a}
          y={66}
          width={30}
          height={68}
          rx={3}
          fill={a <= b ? 'var(--green)' : 'var(--dim)'}
        />
        <text x={50} y={54}>
          Cellule
        </text>
        <text x="201" y="166">
          Portée · {b} mm　/　Pièce · {a} mm
        </text>
      </g>
    )
  if (id === 'aop')
    return (
      <g>
        <path className="chip" d="M137 28V130L243 79Z" />
        <path
          className="wire"
          d="M51 57H137M137 104H100V161H288V79M243 79H335M100 161H37V177M26 177H48M31 182H43"
        />
        <rect className="chip" x="169" y="151" width="52" height="20" />
        <rect className="chip" x="49" y="151" width="38" height="20" />
        <text x="154" y="62">
          +
        </text>
        <text x="154" y="107">
          −
        </text>
        <text x="74" y="44">
          {fmt(a)} V
        </text>
        <text x="346" y="65">
          Sortie
        </text>
        <text x="68" y="141">
          Rg
        </text>
        <text x="195" y="141">
          Rf · {b} kΩ
        </text>
      </g>
    )
  if (id === 'air')
    return (
      <g>
        <rect x="46" y="60" width="260" height="88" className="wire" />
        <rect x="47" y="61" width="130" height="86" fill="#569bfa" opacity={0.06 + a / 11} />
        <rect className="chip" x="177" y="62" width="15" height="84" />
        <rect x="192" y="96" width="173" height="16" className="chip" />
        <path className="wire hot" d="M311 76h62l-8-7m8 7-8 7" />
        <text x="116" y="108">
          {fmt(a)} bar
        </text>
        <text x="181" y="40">
          Piston · Ø {b} mm
        </text>
        <text x="283" y="172">
          Sortie de tige
        </text>
      </g>
    )
  if (id === 'transfo')
    return (
      <g>
        <path
          className="wire"
          d="M60 36h100q27 16 0 32q27 16 0 32q27 16 0 32q27 16 0 32H60M346 36H246q-27 16 0 32q-27 16 0 32q-27 16 0 32q-27 16 0 32H346"
        />
        <path className="wire hot" d="M197 27V173M209 27V173" />
        <text x="88" y="99">
          Primaire
        </text>
        <text x="89" y="121">
          {a} tours
        </text>
        <text x="304" y="99">
          Secondaire
        </text>
        <text x="304" y="121">
          {b} tours
        </text>
      </g>
    )
  if (id === 'pcb')
    return (
      <g>
        <rect x="25" y="30" width="356" height="135" fill="#178769" rx="10" />
        <path d="M64 98H338" stroke="#fdc589" strokeWidth={b * 10 + 2} />
        {[64, 338].map((cx) => (
          <circle key={cx} cx={cx} cy="98" r="15" stroke="#ffcb82" strokeWidth="8" fill="#292a40" />
        ))}
        <text fill="white" x="202" y="64">
          Longueur · {a} mm
        </text>
        <text fill="white" x="202" y="145">
          Largeur · {fmt(b)} mm
        </text>
      </g>
    )
  return (
    <g>
      <path d="M37 68H365l-6-6m6 6-6 6M365 129H37l6-6m-6 6 6 6" className="wire" />
      <ellipse cx="198" cy="99" rx="37" ry="76" stroke="var(--primary)" strokeWidth="5" fill="none" />
      <text x="81" y="49">
        {a} mA
      </text>
      <text x="81" y="156">
        {b} mA
      </text>
      <text x="303" y="103">
        Δ = {Math.abs(a - b)} mA
      </text>
    </g>
  )
}
