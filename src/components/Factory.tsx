import { useEffect, useReducer } from 'react'
import { machine, initial, stages, delay, type Machine } from '../machine'
import { fmt } from '../models'
import { OctagonPause, Play, Download, RotateCcw, StepForward } from 'lucide-react'
function Plant({ s }: { s: Machine }) {
  const k = s.phase,
    t = s.step / delay(s),
    r = k === 3 ? t : k === 4 ? 1 : k === 5 ? 1 - t : 0
  const x = 330 + 282 * r,
    y = 163 - 90 * Math.sin(Math.PI * r),
    px = k === 1 ? 52 + 278 * t : k < 2 ? 52 : k === 5 ? 612 : x
  const grip = k === 2 ? 10 * t : k === 3 ? 10 : k === 4 ? 10 * (1 - t) : 0
  return (
    <svg viewBox="0 0 720 300" role="img" aria-label={'Illustration animée de la ligne · ' + stages[k]}>
      <defs>
        <pattern id="grid" width="25" height="25" patternUnits="userSpaceOnUse">
          <path d="M25 0H0V25" stroke="#424268" fill="none" />
        </pattern>
      </defs>
      <rect width="720" height="300" fill="#171830" />
      <rect width="720" height="300" fill="url(#grid)" opacity=".55" />
      <g fill="#e2e4ff" textAnchor="middle" fontSize="16">
        <text x="88" y="46">
          01 · Transfert
        </text>
        <text x="326" y="46">
          02 · Prise
        </text>
        <text x="617" y="46">
          03 · Dépose
        </text>
      </g>
      <path d="M60 224V266M315 224V266M473 196V260M610 218V266" stroke="#767ca3" strokeWidth="19" />
      <rect x={20} y={204} width={349} height={35} rx={15} fill="#8589ae" />
      {Array.from({ length: 10 }, (_, i) => (
        <g
          key={i}
          transform={'translate(' + (39 + i * 34.7) + ',221) rotate(' + (k === 1 ? t * 900 : 0) + ')'}
        >
          <circle r={13} fill="#333951" />
          <path d="M-8 0h16M0-8V8" stroke="#c6cef2" strokeWidth="3" />
        </g>
      ))}
      <path d="M548 200v23h136v-23" strokeWidth="10" stroke="#76ddbc" fill="none" />
      <path
        d="M330 116V205"
        strokeWidth="3"
        strokeDasharray="5 6"
        stroke={s.missing ? '#ff8b89' : '#76ddbc'}
      />
      {k !== 6 && (
        <g transform={'translate(' + px + ',' + (k === 3 ? y : 163) + ')'}>
          <rect x={-23} y={0} width={46} height={40} rx={5} fill="#ffb562" />
          <path d="M-7 0H7V14H-7Z" fill="#ffdcaa" />
        </g>
      )}
      <path
        d={'M473 219L' + (425 + r * 86) + ' 86L' + x + ' ' + (y - 22) + 'V' + (y - 6)}
        stroke="#b6afff"
        strokeWidth="25"
        strokeLinejoin="round"
        fill="none"
      />
      <circle cx={425 + r * 86} cy={86} r={21} stroke="#e8eaff" strokeWidth={8} fill="#6861db" />
      <path
        d={'M' + (x - 37 + grip) + ' ' + (y + 19) + 'v-25h' + (74 - grip * 2) + 'v25'}
        stroke="#ebeaff"
        strokeWidth={7}
        fill="none"
      />
      <circle cx="473" cy="219" r="20" fill="#e7e5ff" />
      <circle cx={473} cy="219" r="10" fill={k === 6 ? '#eb4b6c' : s.run ? '#17bc99' : '#6664f0'} />
    </svg>
  )
}
function csv(log: string[]) {
  const url = URL.createObjectURL(
    new Blob(
      ['\ufeffTemps (s);État;Cycles terminés;Tapis (s);Bras (s)\n' + [...log].reverse().join('\n')],
      { type: 'text/csv;charset=utf-8' },
    ),
  )
  const a = document.createElement('a')
  a.href = url
  a.download = 'flux-recette.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 2000)
}
export function Factory() {
  const [s, send] = useReducer(machine, initial)
  useEffect(() => {
    if (!s.run) return
    const t = setInterval(() => send('tick'), 100)
    return () => clearInterval(t)
  }, [s.run])
  return (
    <article className="article">
      <h1>Mini-usine automatisée</h1>
      <p>
        Objectif de recette · 500 pièces/h. Le modèle avance par pas de 0,1 s. Un arrêt interrompt le
        cycle et le réarmement écarte la pièce en cours.
      </p>
      <div className="box plant">
        <Plant s={s} />
        <div className="telemetry">
          <div>
            État<b role="status">{stages[s.phase]}</b>
          </div>
          <div>
            Temps simulé<b>{fmt(s.tick / 10)} s</b>
          </div>
          <div>
            Cycles terminés<b>{s.count}</b>
          </div>
          <div>
            Cadence idéale<b>{Math.floor(3600 / (s.belt + s.arm))} p/h</b>
          </div>
        </div>
        {s.alarm && (
          <p className="safety" role="alert">
            {s.alarm}. Retire les défauts, réarme puis redémarre.
          </p>
        )}
        <div className="actions">
          <button className="btn" disabled={s.run || s.phase === 6} onClick={() => send('start')}>
            <Play size={16} />
            Marche
          </button>
          <button className="btn subtle" disabled={s.phase === 6} onClick={() => send('step')}>
            <StepForward size={16} />
            {s.run ? 'Pause' : 'Pas à pas'}
          </button>
          <button className="btn red" onClick={() => send('stop')} disabled={s.phase === 6}>
            <OctagonPause size={18} />
            Arrêt
          </button>
          <button
            className="btn subtle"
            disabled={s.phase !== 6 || s.grip || s.missing}
            onClick={() => send('reset')}
          >
            <RotateCcw size={16} />
            Réarmer
          </button>
        </div>
      </div>
      <div className="box">
        <h2>Réglages et défauts</h2>
        <p>
          Modifie les temps à l’état « Prête ». La cellule est lue à la fin du transfert et la pince à
          la fin de la fermeture.
        </p>
        <div className="controls duo">
          {(['belt', 'arm'] as const).map((key) => (
            <label key={key}>
              {key === 'belt' ? 'Transfert' : 'Bras'} · {s[key]} s
              <input
                type="range"
                min={key === 'belt' ? 1 : 2}
                max={20}
                step={1}
                value={s[key]}
                disabled={s.phase !== 0}
                onChange={(e) =>
                  send(key === 'belt' ? { belt: +e.target.value } : { arm: +e.target.value })
                }
              />
            </label>
          ))}
        </div>
        <div className="actions">
          <label>
            <input type="checkbox" checked={s.missing} onChange={() => send('missing')} /> Cellule
            masquée
          </label>
          <label>
            <input type="checkbox" checked={s.grip} onChange={() => send('grip')} /> Défaut de pince
          </label>
        </div>
      </div>
      <div className="box">
        <h2>Journal de recette</h2>
        <p>
          Historique de cette session, du plus récent au plus ancien. Exporte-le avant de quitter
          l’atelier.
        </p>
        {s.log.length > 0 ? (
          <>
            <button className="btn subtle" onClick={() => csv(s.log)}>
              <Download size={17} />
              Exporter en CSV
            </button>
            <div className="log">
              {s.log.slice(0, 30).map((value, k) => {
                const [t, event, n] = value.split(';')
                return (
                  <p key={k}>
                    {fmt(+t)} s · {event} · {n} cycle(s)
                  </p>
                )
              })}
            </div>
          </>
        ) : (
          <p>Démarre la ligne pour enregistrer son premier événement.</p>
        )}
      </div>
    </article>
  )
}
