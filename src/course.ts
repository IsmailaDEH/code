import { models } from './models'
export const titles = [
  'Bases et mesures',
  'Électronique analogique',
  'Électronique numérique',
  'Énergie électrique',
  'Automatisme',
  'Robotique',
  'Mini-usine automatisée',
]
export const summaries = [
  'Lis un schéma, suis le trajet des charges et apprends à interpréter une mesure en sécurité.',
  'Comprends les composants qui transforment un signal continu, de la résistance à l’amplificateur.',
  'Passe d’une tension à une donnée, programme un microcontrôleur puis dessine une carte.',
  'Suis l’énergie de sa production à son utilisation et repère les pertes à chaque conversion.',
  'Fais dialoguer capteurs, automate et actionneurs pour maîtriser une séquence de production.',
  'Relie les angles, les images et les commandes aux déplacements d’un robot.',
  'Intègre un convoyeur et un bras robotisé. Supervise les cycles, teste les pannes et valide la cadence.',
]
export type Lesson = {
  id: string
  module: number
  title: string
  minutes: number
  term: string
  def: string
  lab: string[]
  quiz: string[]
  fault: string[]
  practice: string[]
  lead: string
  body: string
}
export function readLesson(raw: string): Lesson {
  const [, front, content] = raw.trim().split(/^---$/m)
  const data = Object.fromEntries(
    front
      .trim()
      .split('\n')
      .map((line) => [line.split(':')[0], JSON.parse(line.slice(line.indexOf(':') + 1))]),
  )
  const [lead, body] = content.trim().split('\n\n')
  if (
    !models[data.id] ||
    !titles[data.module] ||
    !data.title ||
    !data.minutes ||
    !lead ||
    !body ||
    !data.term ||
    !data.def ||
    data.lab.length !== 4 ||
    data.quiz.length !== 5 ||
    data.fault.length !== 2 ||
    data.practice.length !== 2
  )
    throw Error('Leçon incomplète ' + data.id)
  return { ...data, lead, body } as Lesson
}
export function time(minutes: number) {
  return minutes < 60
    ? minutes + ' min'
    : Math.floor(minutes / 60) +
        ' h' +
        (minutes % 60 ? ' ' + String(minutes % 60).padStart(2, '0') : '')
}
export const number = (n: number) => String(n).padStart(2, '0')
export const simplify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/’/g, '')
export function matches(l: Lesson, s: string) {
  return simplify(
    [
      l.title,
      titles[l.module],
      l.term,
      l.def,
      l.lead,
      l.body,
      l.lab.slice(1).join(' '),
      l.quiz[0],
      ...l.fault,
    ].join(' '),
  ).includes(simplify(s.trim()))
}
export const tools: Record<string, string[]> = {
  F: [
    'Falstad CircuitJS',
    'https://www.falstad.com/circuit/',
    'Dans le navigateur, ouvre un circuit vierge depuis File pour un nouveau montage ou choisis un exemple dans Circuits. Le menu Draw ajoute les composants. Glisse entre deux points de la grille pour tracer un fil. Un clic secondaire ouvre Edit ou View in Scope.',
  ],
  W: [
    'Wokwi',
    'https://wokwi.com/',
    'Depuis le navigateur, choisis une nouvelle simulation avec la carte indiquée, par défaut Arduino Uno. Remplace le contenu de sketch.ino, ajoute les composants virtuels demandés avec + et lance la lecture. Il n’est pas nécessaire de téléverser le programme vers un appareil.',
  ],
  K: [
    'KiCad',
    'https://www.kicad.org/download/macos/',
    'Installe la version macOS et les bibliothèques proposées. Dans le schéma, A ajoute un symbole et W trace un fil. Dans l’éditeur de PCB, X démarre une piste.',
  ],
  O: [
    'OpenPLC Editor',
    'https://autonomylogic.com/products/openplc',
    'Choisis la version macOS de l’éditeur. Pour les schémas graphiques, utilise l’édition classique fondée sur Beremiz si la version récente ne propose pas le langage indiqué. Crée un projet IEC 61131-3 et un programme, sélectionne le langage indiqué, puis utilise le mode de simulation local avec les variables internes. N’utilise aucune sortie physique.',
  ],
  B: [
    'Webots',
    'https://cyberbotics.com/',
    'Dans Webots pour macOS, crée un projet et un monde vide. Ajoute un nœud Robot dans l’arbre. Crée un contrôleur Python avec le menu Wizards, associe-le au champ controller du robot puis remplace son fichier Python par le code fourni. Exécute et lis la console. Le modèle numérique ne déplace pas de solide dans Webots.',
  ],
}
