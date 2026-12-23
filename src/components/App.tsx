import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  LayoutDashboard,
  BookOpen,
  FlaskConical,
  GraduationCap,
  Bookmark,
  FileText,
  BookA,
  Search,
  Sun,
  Moon,
  ArrowRight,
  LayoutGrid,
  List,
  Clock3,
  Layers3,
  ChevronRight,
  Menu,
  X,
  CloudCheck,
  CloudOff,
  LoaderCircle,
  Download,
  Check,
  ChartNoAxesCombined,
  Play,
  ArrowLeft,
  ShieldCheck,
  CheckCircle2,
  PanelLeft,
  FileDown,
  Info,
  Award,
} from 'lucide-react'
import { lessons, group, byId } from '../data'
import { titles, number, time, matches, summaries, simplify, type Lesson } from '../course'
import { LessonView, PrintSheet, Exam, Lab } from './Learning'
import { Factory } from './Factory'
import { Transfer } from './Transfer'
import { boot } from '../offline'

const navigation = [
  { label: 'Tableau de bord', id: 'accueil', icon: LayoutDashboard },
  { label: 'Mon parcours', id: 'parcours', icon: BookOpen },
  { label: 'Laboratoire', id: 'labo', icon: FlaskConical },
  { label: 'Examens', id: 'examens', icon: GraduationCap },
  { label: 'Favoris', id: 'favoris', icon: Bookmark },
  { label: 'Fiches PDF', id: 'fiches', icon: FileText },
  { label: 'Glossaire', id: 'glossaire', icon: BookA },
]
const duration = (list: Lesson[]) => time(list.reduce((t, l) => t + l.minutes, 0))
function stored<T>(key: string, initial: T): T {
  try {
    return JSON.parse(localStorage.getItem('flux-' + key) ?? 'null') ?? initial
  } catch {
    return initial
  }
}
function useLocal<T>(key: string, initial: T) {
  const [value, set] = useState<T>(() => stored(key, initial))
  useEffect(() => {
    try {
      localStorage.setItem('flux-' + key, JSON.stringify(value))
    } catch {}
  }, [key, value])
  return [value, set] as const
}
export function Back({ to, label }: { to: string; label: string }) {
  return (
    <a className="back" href={'#' + to}>
      <ArrowLeft size={17} />
      {label}
    </a>
  )
}
function Modal({ close, children, label }: { close: () => void; children: ReactNode; label: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const d = ref.current!
    d.showModal()
    d.querySelector('input')?.focus()
    return () => d.close()
  }, [])
  return (
    <dialog
      aria-label={label}
      ref={ref}
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close()
      }}
    >
      <div className="modalbody">{children}</div>
    </dialog>
  )
}
function SearchPanel({ close }: { close: () => void }) {
  const [query, set] = useState('')
  const results = lessons.filter((l) => matches(l, query))
  return (
    <Modal label="Rechercher dans les cours" close={close}>
      <div className="find">
        <Search />
        <input
          autoComplete="off"
          type="search"
          aria-label="Recherche"
          placeholder="Rechercher dans les leçons…"
          value={query}
          onChange={(e) => set(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && results.length) {
              location.hash = 'lecon/' + results[0].id
              close()
            }
          }}
        />
        <button className="icon" aria-label="Fermer" onClick={close}>
          <X />
        </button>
      </div>
      <div className="results">
        <p>
          {results.length} résultat{results.length === 1 ? '' : 's'}
        </p>
        {results.length ? (
          results.map((l) => (
            <a key={l.id} onClick={close} href={'#lecon/' + l.id}>
              <div>
                <small>{titles[l.module]}</small>
                <b>{l.title}</b>
              </div>
              <ChevronRight size={17} />
            </a>
          ))
        ) : (
          <p>Essaie « moteur », « tension » ou « robot ».</p>
        )}
      </div>
    </Modal>
  )
}
export function Meter({ n, total }: { n: number; total: number }) {
  return (
    <div
      className="meter"
      role="progressbar"
      aria-label="Progression"
      aria-valuenow={n}
      aria-valuemin={0}
      aria-valuemax={total}
    >
      <div style={{ width: (n / total) * 100 + '%' }} />
    </div>
  )
}
function Illustration({ i }: { i: number }) {
  return (
    <div role="img" aria-label={'Illustration · ' + titles[i]} className={'art art' + i}>
      <div
        className="artphoto"
        style={i < 6 ? { backgroundPosition: (i % 3) * 50 + '% ' + (i < 3 ? 0 : 100) + '%' } : {}}
      />
    </div>
  )
}
function App() {
  const [path, route] = useState(location.hash.slice(1))
  const [mode, param] = path.split('/')
  const [theme, setTheme] = useState(() => {
    try {
      return localStorage.getItem('flux-theme') || 'light'
    } catch {
      return 'light'
    }
  })
  const [dialog, open] = useState('')
  const [small, collapse] = useLocal('collapse', false)
  const [mobile, menu] = useState(false)
  useEffect(() => {
    const screen = matchMedia('(min-width:981px)')
    const sync = () => {
      if (screen.matches) menu(false)
    }
    screen.addEventListener('change', sync)
    return () => screen.removeEventListener('change', sync)
  }, [])
  const [offline, cache] = useState('Préparation hors ligne')
  const [list, switchList] = useLocal('list', false)
  const [done, update] = useLocal<string[]>('done', [])
  const [saved, save] = useLocal<string[]>('saved', [])
  const [last, resume] = useLocal('last', '')
  const [scores, score] = useLocal<Record<string, number>>('exam', {})
  const [query, setQuery] = useState('')
  const [selection, select] = useState(-1)
  function toggleSave(id: string) {
    save(saved.includes(id) ? saved.filter((v) => v !== id) : [...saved, id])
  }
  useEffect(() => {
    const hash = () => {
      route(location.hash.slice(1))
      menu(false)
      open('')
      select(-1)
      setQuery('')
      window.scrollTo(0, 0)
      requestAnimationFrame(() => document.querySelector('main')?.focus({ preventScroll: true }))
    }
    const keys = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        open('search')
      }
      if (e.key === 'Escape') menu(false)
    }
    window.addEventListener('hashchange', hash)
    window.addEventListener('keydown', keys)
    if (!location.hash.startsWith('#imprimer')) boot(cache)
    return () => {
      window.removeEventListener('hashchange', hash)
      window.removeEventListener('keydown', keys)
    }
  }, [])
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try {
      localStorage.setItem('flux-theme', theme)
    } catch {}
  }, [theme])
  const current = byId(param),
    total = lessons.length
  const active =
    mode === 'module' || mode === 'lecon'
      ? 'parcours'
      : mode === 'examen'
        ? 'examens'
        : mode === 'simulation' || mode === 'atelier'
          ? 'labo'
          : mode || 'accueil'
  const moduleNo = Number.isInteger(+param) && titles[+param] ? +param : 0
  const mod = group(moduleNo)
  const pct = Math.round((done.length * 100) / total)
  const choice =
    last && !done.includes(last)
      ? byId(last)
      : (lessons.find((l) => !done.includes(l.id)) ?? lessons[0])
  const heading =
    navigation.find((n) => n.id === active)?.label ??
    (mode === 'progression' ? 'Ma progression' : 'Tableau de bord')
  useEffect(() => {
    if (mode === 'lecon') resume(current.id)
    document.title =
      (mode === 'lecon' ? current.title : mode === 'module' ? titles[moduleNo] : heading) + ' · Flux'
  }, [path])
  if (mode === 'imprimer') return <PrintSheet lesson={current} />
  const fav = (l: Lesson) => (
    <button
      className="icon plain"
      title={saved.includes(l.id) ? 'Retirer des favoris' : 'Ajouter aux favoris'}
      aria-label={
        (saved.includes(l.id) ? 'Retirer des favoris · ' : 'Ajouter aux favoris · ') + l.title
      }
      aria-pressed={saved.includes(l.id)}
      onClick={() => toggleSave(l.id)}
    >
      <Bookmark size={19} fill={saved.includes(l.id) ? 'currentColor' : 'none'} />
    </button>
  )
  const count = (i: number) => group(i).filter((l) => done.includes(l.id)).length
  const hero = (
    <section className="hero">
      <div
        className="heroimage"
        role="img"
        aria-label="Illustration · bras robotisé au-dessus d’une puce"
      />
      <div className="heroinside">
        <div className="eyebrow">
          <span className="live" />
          Formation interactive
        </div>
        <h1>
          De l’électronique
          <br />à la <em>robotique</em>
        </h1>
        <div className="stats">
          <span>
            <Layers3 />
            {titles.length} modules
          </span>
          <span>
            <BookOpen />
            {total} leçons
          </span>
          <span>
            <Clock3 />
            {duration(lessons)}
          </span>
        </div>
        <a href={'#lecon/' + choice.id} className="btn mainbtn">
          {done.length === total
            ? 'Revoir le parcours'
            : last || done.length
              ? 'Reprendre le parcours'
              : 'Commencer le parcours'}
          <ArrowRight size={18} />
        </a>
      </div>
    </section>
  )
  const modGrid = (
    <>
      <div className="sectiontitle">
        <h2>{mode === 'parcours' ? 'Tous les modules' : 'Modules de formation'}</h2>
        <div className="switch">
          <button aria-label="Vue en grille" aria-pressed={!list} onClick={() => switchList(false)}>
            <LayoutGrid />
          </button>
          <button aria-label="Vue en liste" aria-pressed={list} onClick={() => switchList(true)}>
            <List />
          </button>
        </div>
      </div>
      <div className={'modules ' + (list ? 'rows' : '')}>
        {titles.map((title, i) => {
          const items = group(i),
            per = Math.round((count(i) / items.length) * 100)
          return (
            <a key={title} className={'module color' + i} href={'#module/' + i}>
              <Illustration i={i} />
              <span className="tag">{i === 6 ? 'Projet final' : 'Module ' + number(i)}</span>
              <div className="modulecontent">
                <div className="flex items-center justify-between gap-1">
                  <h3>{title}</h3>
                  <ChevronRight className="next" size={18} />
                </div>
                <div className="stats">
                  <span>
                    <BookOpen />
                    {items.length} leçons
                  </span>
                  <span>
                    <Clock3 />
                    {duration(items)}
                  </span>
                </div>
                <div className="barrow">
                  <Meter n={count(i)} total={items.length} />
                  <span>{per} %</span>
                </div>
              </div>
            </a>
          )
        })}
      </div>
    </>
  )
  const filtered = lessons.filter(
    (l) => (selection === -1 || l.module === selection) && matches(l, query),
  )
  const filter = (
    <div className="filters">
      <label>
        <Search size={18} />
        <input
          aria-label="Rechercher"
          placeholder="Filtrer par mot-clé…"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      <select aria-label="Module" value={selection} onChange={(e) => select(+e.target.value)}>
        <option value="-1">Tous les modules</option>
        {titles.map((t, i) => (
          <option value={i} key={t}>
            {t}
          </option>
        ))}
      </select>
    </div>
  )
  function rows(items: Lesson[]) {
    return (
      <div className="lessons">
        {!items.length && (
          <p className="box">Aucune leçon trouvée. Modifie le filtre pour élargir ta recherche.</p>
        )}
        {items.map((l) => (
          <div key={l.id} className={'lessonrow color' + l.module}>
            <a
              href={
                mode === 'fiches'
                  ? '/fiches/' + l.id + '.pdf'
                  : mode === 'labo'
                    ? '#simulation/' + l.id
                    : '#lecon/' + l.id
              }
              target={mode === 'fiches' ? '_blank' : undefined}
              rel="noreferrer"
            >
              <span className="tile">
                {done.includes(l.id) ? (
                  <CheckCircle2 size={21} />
                ) : mode === 'labo' ? (
                  <FlaskConical size={20} />
                ) : mode === 'fiches' ? (
                  <FileText size={20} />
                ) : (
                  number(lessons.indexOf(l) + 1)
                )}
              </span>
              <div className="grow">
                <small>{mode === 'module' ? time(l.minutes) : titles[l.module]}</small>
                <b>{l.title}</b>
              </div>
              {mode === 'fiches' ? <Download size={18} /> : <ChevronRight size={17} />}
            </a>
            {fav(l)}
          </div>
        ))}
      </div>
    )
  }
  const factoryLink = (
    <a className="feature" href="#atelier">
      <span>
        <b>Mini-usine automatisée</b> Pilote le tapis, injecte des pannes et exporte le journal.
      </span>
      <ArrowRight />
    </a>
  )
  const progress = (
    <>
      <section className="box">
        <h2>{pct} % du parcours</h2>
        <p>
          {done.length} {done.length === 1 ? 'leçon validée' : 'leçons validées'} sur {total} ·{' '}
          {Object.values(scores).filter((s) => s >= 70).length} examens réussis sur 7
        </p>
        <Meter n={done.length} total={total} />
        <p>Une leçon est validée quand tu réussis son quiz. Les résultats restent sur ce navigateur.</p>
        <a className="btn" href={'#lecon/' + choice.id}>
          Ouvrir la prochaine leçon <ArrowRight />
        </a>
      </section>
      <h2 className="spaced">Détail par module</h2>
      <div className="lessons">
        {titles.map((t, i) => (
          <a key={i} className="progressrow" href={'#module/' + i}>
            <b>{t}</b>
            <span>
              {count(i)} / {group(i).length} leçons
            </span>
            <span>{i in scores ? 'Examen · ' + scores[i] + ' %' : 'Examen à passer'}</span>
            <ChevronRight size={16} />
          </a>
        ))}
      </div>
      <Transfer
        data={{ done, saved, scores, last }}
        restore={(s) => {
          update(s.done)
          save(s.saved)
          score(s.scores)
          resume(s.last)
        }}
      />
    </>
  )
  function body() {
    switch (mode) {
      case 'progression':
        return progress
      case 'parcours':
        return (
          <>
            <section className="box">
              <h2>Mon parcours</h2>
              <p>
                {done.length} / {total} leçons validées · {pct} %
              </p>
              <Meter n={done.length} total={total} />
              <div className="actions">
                <a className="btn" href={'#lecon/' + choice.id}>
                  <Play size={16} /> {last ? 'Reprendre' : 'Commencer'}
                </a>
                <a href="#progression" className="back">
                  Voir ma progression <ChevronRight size={16} />
                </a>
              </div>
            </section>
            {modGrid}
          </>
        )
      case 'module':
        return (
          <>
            <Back to="parcours" label="Tous les modules" />
            <div className={'modhead box color' + moduleNo}>
              <Illustration i={moduleNo} />
              <div>
                <small>
                  MODULE {number(moduleNo)} · {mod.length} LEÇONS · {duration(mod)}
                </small>
                <h1>{titles[moduleNo]}</h1>
                <p>{summaries[moduleNo]}</p>
                <Meter n={count(moduleNo)} total={mod.length} />
              </div>
            </div>
            {moduleNo === 6 && factoryLink}
            {rows(mod)}
            <a className="btn" href={'#examen/' + moduleNo}>
              <GraduationCap />
              Passer l’examen
            </a>
          </>
        )
      case 'lecon':
        return (
          <LessonView
            key={current.id}
            lesson={current}
            fav={fav(current)}
            complete={done.includes(current.id)}
            validate={() =>
              update((prev) => (prev.includes(current.id) ? prev : [...prev, current.id]))
            }
          />
        )
      case 'simulation':
        return (
          <>
            <Back to="labo" label="Laboratoire" />
            <h1>{current.title}</h1>
            <Lab lesson={current} key={current.id} />
            <a href={'#lecon/' + current.id} className="btn">
              Ouvrir la leçon <ArrowRight />
            </a>
          </>
        )
      case 'atelier':
        return (
          <>
            <Back to="module/6" label="Projet final" />
            <Factory />
          </>
        )
      case 'labo':
        return (
          <>
            <h1>Simulations interactives</h1>
            <p>Modifie les paramètres et compare les résultats à l’exemple guidé.</p>
            {factoryLink}
            {filter}
            {rows(filtered)}
          </>
        )
      case 'favoris':
        return saved.length ? (
          rows(saved.map(byId))
        ) : (
          <div className="box">
            <Bookmark className="purple" />
            <h2>Garde tes leçons à portée de main</h2>
            <p>Sélectionne le marque-page d’une leçon pour la retrouver ici.</p>
            <a className="btn" href="#parcours">
              Explorer les cours <ArrowRight />
            </a>
          </div>
        )
      case 'examens':
        return (
          <>
            <h1>Examens par module</h1>
            <p>
              Applique les notions et vérifie tes calculs. Obtiens au moins 70 % pour réussir. Ton
              meilleur score est conservé.
            </p>
            <div className="lessons">
              {titles.map((t, i) => (
                <a className={'testrow color' + i} key={t} href={'#examen/' + i}>
                  <span className="tile">
                    <Award />
                  </span>
                  <div className="grow">
                    <small>
                      {group(i).length * 2} questions ·{' '}
                      {i in scores ? 'Record ' + scores[i] + ' %' : 'À passer'}
                    </small>
                    <b>{t}</b>
                  </div>
                  <ArrowRight size={18} />
                </a>
              ))}
            </div>
          </>
        )
      case 'examen':
        return (
          <Exam
            key={moduleNo}
            i={moduleNo}
            save={(n) => score((prev) => ({ ...prev, [moduleNo]: Math.max(n, prev[moduleNo] || 0) }))}
          />
        )
      case 'fiches':
        return (
          <>
            <h1>Fiches de révision</h1>
            <p>Une page A4 par leçon, avec schéma, calcul, diagnostic et exercices corrigés.</p>
            <a className="btn" href="/fiches/flux.pdf" download>
              <FileDown />
              Télécharger les 52 fiches
            </a>
            {filter}
            {rows(filtered)}
          </>
        )
      case 'glossaire':
        return (
          <>
            <h1>Glossaire technique</h1>
            {filter}
            <div className="glossary">
              {filtered
                .sort((a, b) => simplify(a.term).localeCompare(simplify(b.term), 'fr'))
                .map((l) => (
                  <article className="box" key={l.id}>
                    <h3>{l.term}</h3>
                    <p>{l.def}</p>
                    <a className="back" href={'#lecon/' + l.id}>
                      {l.title} <ArrowRight size={16} />
                    </a>
                  </article>
                ))}
              {!filtered.length && <p>Aucun terme ne correspond à ce filtre.</p>}
            </div>
          </>
        )
      default:
        return (
          <>
            {hero}
            {modGrid}
          </>
        )
    }
  }
  const isDark = theme === 'dark'
  return (
    <div className={'shell ' + (small ? 'compact ' : '') + (mobile ? 'opened' : '')}>
      <a
        className="skip"
        href="#main"
        onClick={(e) => {
          e.preventDefault()
          document.getElementById('main')?.focus()
        }}
      >
        Aller au contenu
      </a>
      {mobile && <button className="scrim" onClick={() => menu(false)} aria-label="Fermer le menu" />}
      <aside>
        <div className="brandline">
          <a href="#accueil" className="brand">
            <img src="/flux.svg" width="38" height="38" alt="" />
            <span>Flux</span>
          </a>
          <button aria-label="Fermer" onClick={() => menu(false)} className="mobile icon">
            <X />
          </button>
        </div>
        <nav aria-label="Navigation principale">
          {navigation.map(({ label, id, icon: Icon }, i) => (
            <div key={id}>
              {(i === 0 || i === 4) && (
                <p className="navtitle">{i === 0 ? 'Formation' : 'Ressources'}</p>
              )}
              <a
                className="navitem"
                aria-label={label}
                title={label}
                href={'#' + id}
                aria-current={active === id ? 'page' : undefined}
                onClick={() => menu(false)}
              >
                <Icon />
                <span>{label}</span>
                {id === 'favoris' && saved.length > 0 && <small>{saved.length}</small>}
              </a>
            </div>
          ))}
        </nav>
        <div className="sidebottom">
          <a href="#progression" className="sideprogress" aria-label="Ma progression">
            <div>
              <ChartNoAxesCombined size={18} />
              <b>Ma progression</b>
            </div>
            <span className="sidepct">{pct} %</span>
            <Meter n={done.length} total={total} />
            <small>
              {done.length} sur {total} leçons terminées
            </small>
          </a>
          <button
            className="offline"
            title={offline}
            aria-label={offline}
            onClick={() => open('offline')}
          >
            {offline === 'Disponible hors ligne' ? (
              <CloudCheck color="var(--green)" />
            ) : offline.startsWith('Pré') ? (
              <LoaderCircle className="spin" />
            ) : (
              <CloudOff />
            )}
            <span>{offline}</span>
            <Info size={14} />
          </button>
        </div>
      </aside>
      <div className="right" inert={mobile}>
        <header>
          <div className="top">
            <button
              className="icon mobile"
              aria-label="Menu"
              onClick={() => {
                menu(true)
                requestAnimationFrame(() =>
                  document.querySelector<HTMLElement>('aside .mobile')?.focus(),
                )
              }}
            >
              <Menu />
            </button>
            <button
              className="icon desktop plain"
              onClick={() => collapse(!small)}
              title="Réduire ou étendre la barre latérale"
              aria-label="Barre latérale"
            >
              <PanelLeft size={20} />
            </button>
            <span className="headtitle">{heading}</span>
            <button className="searchbutton" aria-label="Rechercher" onClick={() => open('search')}>
              <Search size={18} />
              <span>Rechercher…</span>
              <kbd>⌘ K</kbd>
            </button>
            <button
              className="icon theme"
              aria-label={isDark ? 'Mode clair' : 'Mode sombre'}
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
            >
              {isDark ? <Sun /> : <Moon />}
            </button>
            <a
              className="avatar"
              href="#progression"
              title="Ma progression"
              aria-label="Consulter ma progression"
            >
              <GraduationCap />
            </a>
          </div>
        </header>
        <main data-route={path} id="main" tabIndex={-1} key={path}>
          {body()}
          <footer>
            <ShieldCheck size={16} /> Travaux virtuels uniquement · Schémas et visuels d’illustration
          </footer>
        </main>
      </div>
      {dialog === 'search' && <SearchPanel close={() => open('')} />}
      {dialog === 'offline' && (
        <Modal close={() => open('')} label="Mode hors ligne">
          <article className="box">
            <h2>{offline}</h2>
            <p>
              {location.protocol === 'file:'
                ? 'Ce fichier contient la formation complète. Conserve-le dans le Finder.'
                : 'Ouvre Flux une première fois en ligne et laisse le téléchargement finir.'}{' '}
              Les cours, simulations, examens et PDF sont mis en cache sur cet appareil. Si le
              navigateur libère cet espace, reconnecte-toi pour les récupérer.
            </p>
            <p>
              Sur iPhone, ouvre Flux dans Safari, utilise Partager puis Sur l’écran d’accueil et ouvre
              l’application une première fois avec une connexion. Les sites externes restent en ligne.
            </p>
            <button className="btn" onClick={() => open('')}>
              <Check />
              Compris
            </button>
          </article>
        </Modal>
      )}
    </div>
  )
}
export default App
