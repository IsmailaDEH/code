import { server } from './server.mjs'
import { readFileSync, mkdirSync } from 'node:fs'
import { PDFDocument } from 'pdf-lib'
const { browser, stop } = await server()
mkdirSync('release', { recursive: true })
try {
  const page = await browser.newPage()
  const illus = readFileSync('public/ligne.webp').toString('base64')
  const logo = readFileSync('public/flux.svg').toString('base64')
  await page.setContent(`<!doctype html><html lang="fr"><head><meta charset="utf-8"><title>Flux · Mode d’emploi</title><style>
 @page{size:A4;margin:0}*{box-sizing:border-box}body{font:15px/1.53 Arial,sans-serif;margin:0;color:#171936;padding:51px 54px}
 h1,h2,p{margin:0}h1{font-size:35px;letter-spacing:-1.6px}
 .head{display:flex;justify-content:space-between;align-items:center;color:#5943d8;letter-spacing:1px;font-size:12px;font-weight:bold}
 .brand{display:flex;align-items:center;gap:8px;font-size:26px;letter-spacing:-1.3px;color:#151732}
 .hero{border-radius:18px;background:#e6e2fc;display:flex;align-items:center;justify-content:space-between;padding:15px 12px 15px 23px;margin:20px auto 23px}
 .hero img{width:285px;mix-blend-mode:multiply}
 .hero p{color:#504189;font-weight:bold} h2{font-size:18px;margin:17px 0 4px;letter-spacing:-.4px} h2 b{color:#5d47d6;margin-right:12px}p{color:#3f4259}
 .notice{border-left:4px solid #6250dd;background:#f3f1ff;padding:13px 15px;margin-top:22px;border-radius:4px;font-size:14px}
 .bottom{display:flex;justify-content:space-between;margin-top:20px;font-size:12px;color:#575c78}
 </style></head><body>
 <div class="head"><div class="brand"><img width="34" src="data:image/svg+xml;base64,${logo}" alt="">Flux</div>GUIDE DE DÉMARRAGE</div>
 <div class="hero"><div><h1>Prendre en main<br>la formation</h1><p>7 modules · 52 leçons · 25 h 30</p></div><img src="data:image/webp;base64,${illus}" alt="Illustration de la mini-usine"></div>
 <h2><b>01</b>Sur Mac, commence par le fichier autonome</h2>
 <p>Décompresse l’archive. Ouvre <strong>Flux.html</strong> avec Safari. La formation, les calculs et les fiches sont intégrés dans le fichier. Les ateliers externes utilisent des logiciels gratuits à ouvrir ou à installer séparément. Le code du site est dans <strong>src</strong>.</p>
 <h2><b>02</b>Sur iPhone, prépare la lecture hors ligne</h2>
 <p>Ouvre le site en HTTPS dans Safari. Utilise <strong>Partager → Sur l’écran d’accueil</strong>. Ouvre ensuite l’icône en ligne et attends la mention « Disponible hors ligne » dans le menu. Vérifie l’accès en mode avion. Pour la lecture seule, garde <strong>site/fiches/flux.pdf</strong> dans Fichiers ou Livres.</p>
 <h2><b>03</b>Prends le temps de faire un essai</h2>
 <p>Commence au module 00. Dans la première leçon, règle 20 mA et 5 secondes. Tu dois obtenir 100 mC. Double la durée et observe la charge. Déplie les corrections après ton essai, puis réussis le quiz pour valider la leçon. Utilise <strong>⌘ K</strong> pour retrouver un terme.</p>
 <h2><b>04</b>Retrouve tes résultats d’un appareil à l’autre</h2>
 <p>Dans <strong>Ma progression</strong>, exporte le fichier JSON. Envoie-le par AirDrop et importe-le dans Flux sur l’autre appareil. Les favoris et les leçons se réunissent. Le meilleur score de chaque examen est conservé. Le seuil de réussite est fixé à 70 %.</p>
 <h2><b>05</b>Teste la ligne automatisée</h2>
 <p>Dans <strong>Laboratoire → Mini-usine automatisée</strong>, démarre un cycle de 7 secondes. Masque la cellule et vérifie que le bras reste bloqué. Retire le défaut, réarme puis redémarre. Exporte le journal CSV avant de quitter l’atelier.</p>
 <div class="notice"><strong>Sécurité · Simulation uniquement.</strong> Aucun montage sur le secteur 230/400 V, aucune intervention sur une batterie, un actionneur ou une machine réelle. Les calculs ne valident pas une installation.</div>
 <div class="bottom"><span>Flux · De l’électronique à la robotique</span><span>Illustration · Cellule de tri</span></div>
 </body></html>`)
  const pdf = await page.pdf({
    path: 'release/Mode-emploi.pdf',
    preferCSSPageSize: true,
    printBackground: true,
  })
  if ((await PDFDocument.load(pdf)).getPageCount() !== 1) throw Error('Guide trop long')
} finally {
  await stop()
}
