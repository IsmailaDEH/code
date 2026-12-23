import { useState, type ReactNode } from 'react'
import {
  ArrowRight,
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  FileDown,
  FlaskConical,
  GraduationCap,
  RotateCcw,
  ShieldAlert,
  Lightbulb,
  BookOpen,
} from 'lucide-react'
import { lessons, group } from '../data'
import { models, alternative, fmt, type Axis } from '../models'
import { number, time, tools, titles, type Lesson } from '../course'
import { programs } from '../workshops'
import { Diagram } from './Figures'
import { Back, Meter } from './App'
import { solution, assumptions } from '../solutions'
import katex from 'katex'
const math = (id: string) => (
  <div
    className="formula"
    dangerouslySetInnerHTML={{
      __html: katex.renderToString(models[id][4], {
        output: 'htmlAndMathml',
        throwOnError: true,
        displayMode: true,
      }),
    }}
  />
)
const show = (x: Axis, v: number) => x[0] + ' = ' + fmt(v) + (x[1] ? ' ' + x[1] : '')
function inputs(id: string, a?: number, b?: number) {
  const m = models[id]
  return show(m[0], a ?? m[0][5]) + ' · ' + show(m[1], b ?? m[1][5])
}
function result(id: string, n: number) {
  return fmt(n) + (models[id][3] ? ' ' + models[id][3] : '')
}
function numeric(id: string) {
  const m = models[id],
    [a, b] = alternative(m)
  return [
    'Calcule « ' + m[2] + ' » avec ces valeurs. ' + inputs(id, a, b) + '.',
    'Avec les unités du simulateur, ' + solution(id),
  ]
}
function Question({ q, answer, head }: { q: string; answer: string; head: string }) {
  return (
    <details className="answer">
      <summary>
        <div>
          <small>{head}</small>
          <strong>{q}</strong>
        </div>
        <ChevronDown />
      </summary>
      <p>{answer}</p>
    </details>
  )
}
export function Lab({ lesson: l }: { lesson: Lesson }) {
  const m = models[l.id],
    axes = [m[0], m[1]]
  const defaults = [m[0][5], m[1][5]]
  const [values, set] = useState(defaults)
  const [a, b] = values
  return (
    <section className="box lab">
      <div className="flex items-center justify-between gap-3">
        <h2>
          <FlaskConical />
          Simulation
        </h2>
        <button className="back" onClick={() => set(defaults)}>
          <RotateCcw size={15} />
          Réinitialiser
        </button>
      </div>
      <Diagram lesson={l} a={a} b={b} />
      <div className="controls">
        {axes.map(([label, unit, min, max, step], i) => (
          <label key={i}>
            <span>
              {label}{' '}
              <strong>
                {fmt(values[i])} {unit}
              </strong>
            </span>
            <input
              aria-label={label}
              type="range"
              min={min}
              max={max}
              step={step}
              value={values[i]}
              onChange={(e) => set(i === 0 ? [e.target.valueAsNumber, b] : [a, e.target.valueAsNumber])}
            />
            <small>
              {fmt(min)} <span>{fmt(max)}</span>
            </small>
          </label>
        ))}
        <div className="readout">
          <small>{m[2]}</small>
          <output aria-live="polite">{result(l.id, m[5](a, b))}</output>
        </div>
      </div>
      <p className="note">
        Fais varier « {m[0][0]} » à « {m[1][0]} » fixe. Puis modifie le second paramètre. Le tracé en
        pointillés rappelle le réglage de départ.
      </p>
      {l.module === 6 && (
        <a href="#atelier" className="btn">
          Piloter la mini-usine <ArrowRight />
        </a>
      )}
    </section>
  )
}
function Snippet({ code }: { code: string }) {
  const [state, set] = useState('Copier')
  return (
    <div className="code">
      <button
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(code)
            set('Copié')
          } catch {
            set('Sélectionne le texte')
          }
          setTimeout(() => set('Copier'), 2200)
        }}
      >
        <Copy size={14} />
        {state}
      </button>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  )
}
function Workshop({ lesson: l }: { lesson: Lesson }) {
  const [key, ...steps] = l.lab,
    [title, url, info] = tools[key]
  return (
    <section className="box">
      <h2>À toi de manipuler</h2>
      <a className="back spaced" href={url} target="_blank" rel="noreferrer">
        {title} sur Mac <ExternalLink size={16} />
      </a>
      <p>{info}</p>
      {key === 'O' && (
        <a
          className="back"
          href="https://github.com/thiagoralves/OpenPLC_Editor"
          target="_blank"
          rel="noreferrer"
        >
          Éditeur classique et instructions pour macOS <ExternalLink size={16} />
        </a>
      )}
      <ol className="steps">
        {steps.map((s) => (
          <li key={s}>{s}</li>
        ))}
      </ol>
      {programs[l.id] && <Snippet code={programs[l.id]} />}
      {l.id === 'ros' && (
        <>
          <h3>Observer les messages dans ROS 2</h3>
          <p>
            Sur Mac, utilise une machine virtuelle Ubuntu 24.04 compatible avec ton processeur, par
            exemple dans UTM. Suis{' '}
            <a
              className="back"
              href="https://docs.ros.org/en/jazzy/Installation/Ubuntu-Install-Debs.html"
              target="_blank"
              rel="noreferrer"
            >
              l’installation officielle de ROS 2 Jazzy
            </a>{' '}
            avec ROS Base. Dans deux terminaux de la même machine, source l’environnement dans chacun.
            Lance la publication dans le premier, l’écoute dans le second.
          </p>
          <Snippet
            code={
              'source /opt/ros/jazzy/setup.bash\nros2 topic pub -r 20 /vitesse std_msgs/msg/Float32 "{data: 0.25}"'
            }
          />
          <Snippet code={'source /opt/ros/jazzy/setup.bash\nros2 topic echo /vitesse'} />
          <p>
            Observe la réception, arrête avec Ctrl+C puis mesure la fréquence reçue avec{' '}
            <code>ros2 topic hz /vitesse</code>. Les délais de l’hôte peuvent modifier la cadence.
          </p>
        </>
      )}
    </section>
  )
}
function mix<T>(a: T[], n: number) {
  return [...a.slice(n % a.length), ...a.slice(0, n % a.length)]
}
function Quiz({
  lesson: l,
  validate,
  complete,
}: {
  lesson: Lesson
  validate: () => void
  complete: boolean
}) {
  const [answer, set] = useState('')
  const [q, ok, no, other, why] = l.quiz
  return (
    <section className="box">
      <h2>
        <GraduationCap />
        Quiz de validation
      </h2>
      <p>{q}</p>
      <div className="options">
        {mix([ok, no, other], lessons.indexOf(l) + 1).map((s) => (
          <button
            key={s}
            onClick={() => {
              set(s)
              if (s === ok) validate()
            }}
            className={answer === s ? (s === ok ? 'good' : 'wrong') : ''}
          >
            {s}
          </button>
        ))}
      </div>
      <div role="status">
        {answer ? (
          <p>
            <b>{answer === ok ? 'Bonne réponse. Leçon validée !' : 'À revoir. '}</b> {why}
          </p>
        ) : complete ? (
          <p>Leçon déjà validée. Tu peux refaire le quiz.</p>
        ) : (
          <p className="note">Trouve la bonne réponse pour valider la leçon.</p>
        )}
      </div>
    </section>
  )
}
export function LessonView({
  lesson: l,
  fav,
  complete,
  validate,
}: {
  lesson: Lesson
  fav: ReactNode
  complete: boolean
  validate: () => void
}) {
  const idx = lessons.indexOf(l),
    m = models[l.id],
    prev = lessons[idx - 1],
    next = lessons[idx + 1],
    ex = numeric(l.id)
  return (
    <article className="article">
      <div className="flex items-center justify-between gap-2">
        <Back to={'module/' + l.module} label={titles[l.module]} />
        <div className="flex gap-2 items-center">
          {fav}
          <a className="back" href={'/fiches/' + l.id + '.pdf'} target="_blank" rel="noreferrer">
            <FileDown size={18} />
            Fiche PDF
          </a>
        </div>
      </div>
      <div className="intro">
        <small>
          LEÇON {number(idx + 1)} / 52 · {time(l.minutes)} {complete ? ' · VALIDÉE' : ''}
        </small>
        <h1>{l.title}</h1>
        <p>{l.lead}</p>
      </div>
      {(l.module >= 3 || l.id === 'securite') && (
        <div className="safety">
          <ShieldAlert />
          Simulation uniquement. Aucune intervention sur secteur 230/400 V, batterie ou machine réelle.
        </div>
      )}
      <section className="box">
        <h2>
          <BookOpen />
          Comprendre le principe
        </h2>
        <p>{l.body}</p>
        {math(l.id)}
        <p className="note">
          Les paramètres « {m[0][0]} » {m[0][1] ? '(' + m[0][1] + ')' : ''} et « {m[1][0]} »{' '}
          {m[1][1] ? '(' + m[1][1] + ')' : ''} déterminent la valeur « {m[2]} »
          {m[3] ? ' en ' + m[3] : ''}.
        </p>
        <div className="explained">
          <b>
            <Lightbulb size={18} />
            Exemple résolu
          </b>
          <p>{inputs(l.id)}</p>
          {m[7]}
        </div>
      </section>
      <Lab lesson={l} />
      <Workshop lesson={l} />
      <section className="box">
        <h2>Diagnostic et exercices</h2>
        <p>Essaie de répondre avant de déplier chaque correction.</p>
        <Question head="Panne à diagnostiquer" q={l.fault[0]} answer={l.fault[1]} />
        <Question head="Exercice 1 · Raisonnement" q={l.practice[0]} answer={l.practice[1]} />
        <Question head="Exercice 2 · Calcul" q={ex[0]} answer={ex[1]} />
      </section>
      <Quiz lesson={l} complete={complete} validate={validate} />
      <div className="actions">
        {prev && (
          <a className="back" href={'#lecon/' + prev.id}>
            <ArrowLeft size={17} />
            Précédente
          </a>
        )}
        {(!next || next.module !== l.module) && (
          <a className="back" href={'#examen/' + l.module}>
            Examen du module <GraduationCap size={19} />
          </a>
        )}
        {next ? (
          <a className="btn" href={'#lecon/' + next.id}>
            Leçon suivante <ArrowRight />
          </a>
        ) : (
          <a className="btn" href="#atelier">
            Passer à l’atelier <ArrowRight />
          </a>
        )}
      </div>
    </article>
  )
}
export function PrintSheet({ lesson: l }: { lesson: Lesson }) {
  const m = models[l.id]
  return (
    <div className="sheet">
      <div className="sheetmark">
        FLUX　 /　 {titles[l.module]}　 ·　 FICHE {number(lessons.indexOf(l) + 1)}
      </div>
      <h1>{l.title}</h1>
      <p>
        <strong>{l.term}.</strong> {l.def}
      </p>
      <p>{l.body}</p>
      {math(l.id)}
      <Diagram lesson={l} a={m[0][5]} b={m[1][5]} />
      <h3>Exemple résolu</h3>
      <p>
        {inputs(l.id)}. {m[7]}
      </p>
      {[l.fault, l.practice, numeric(l.id)].map(([a, b], i) => (
        <div key={a}>
          <h3>{['Diagnostic', 'Raisonnement', 'Application'][i]}</h3>
          <p>
            <strong>{a}</strong> {b}
          </p>
        </div>
      ))}
      <p className="sheetend">
        Simulation pédagogique uniquement · Aucune manipulation réelle sur secteur, batterie ou machine.
      </p>
    </div>
  )
}
function questions(i: number) {
  const rows = group(i).flatMap((l) => {
    const [q, ok, x, y, why] = l.quiz
    const m = models[l.id],
      [a, b, r] = alternative(m)
    const nums = [r, m[6], ...[0, 1, 2, -1, 0.5, 20, 10].map((n) => n * Math.max(1, Math.abs(r)))].map(
      (n) => result(l.id, n),
    )
    return [
      { l, q, ok, answers: [ok, x, y], why },
      {
        l,
        q: numeric(l.id)[0],
        ok: nums[0],
        answers: [...new Set(nums)].slice(0, 3),
        why: 'Applique la relation de la leçon à ' + inputs(l.id, a, b) + '.',
      },
    ]
  })
  return rows
    .map((t) => ({ ...t, answers: mix(t.answers, Math.floor(Math.random() * 3)), sort: Math.random() }))
    .sort((a, b) => a.sort - b.sort)
}
export function Exam({ i, save }: { i: number; save: (n: number) => void }) {
  const [qs, set] = useState(() => questions(i))
  const [answers, record] = useState<string[]>([])
  const idx = answers.length,
    item = qs[idx],
    n = answers.filter((v, j) => v === qs[j].ok).length
  const percent = Math.round((n * 100) / qs.length)
  return (
    <article className="article">
      <Back to="examens" label="Tous les examens" />
      <h1>{titles[i]}</h1>
      {item ? (
        <section className="box">
          <p>
            Question {idx + 1} sur {qs.length}
          </p>
          <Meter n={idx} total={qs.length} />
          <h2 className="spaced">{item.q}</h2>
          {item.q !== item.l.quiz[0] && assumptions[item.l.id] && <p>{assumptions[item.l.id]}</p>}
          <div className="options">
            {item.answers.map((v) => (
              <button
                key={v}
                onClick={() => {
                  record([...answers, v])
                  if (idx === qs.length - 1)
                    save(Math.round((100 * (n + Number(v === item.ok))) / qs.length))
                }}
              >
                {v}
              </button>
            ))}
          </div>
        </section>
      ) : (
        <>
          <div className="box">
            <h2>
              {percent >= 70 ? <Check /> : <RotateCcw />}
              {percent >= 70 ? 'Examen réussi' : 'Continue à t’entraîner'} · {percent} %
            </h2>
            <p>
              {n} bonnes réponses sur {qs.length}.
            </p>
            <button
              className="btn"
              onClick={() => {
                set(questions(i))
                record([])
              }}
            >
              Refaire l’examen
            </button>
          </div>
          {qs.map(({ l, q, ok, why }, k) => (
            <div key={q} className="box">
              <small>{answers[k] === ok ? 'CORRECT' : 'À REVOIR'}</small>
              <h3>{q}</h3>
              <p>Ta réponse · {answers[k]}</p>
              <p>
                <b>Réponse attendue · {ok}.</b> {why}
              </p>
              {q !== l.quiz[0] && math(l.id)}
              <a className="back" href={'#lecon/' + l.id}>
                Revoir la leçon <ArrowRight size={15} />
              </a>
            </div>
          ))}
        </>
      )}
    </article>
  )
}
