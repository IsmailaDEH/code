// Essais de calcul sur l’hôte. Les objets des logiciels tiers sont des doublures.
import { execFileSync } from 'node:child_process'
import { writeFileSync, mkdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { strict as assert } from 'node:assert'
import { programs } from '../src/workshops'
const dir = resolve('test-results/ateliers')
mkdirSync(dir, { recursive: true })
const cpp = `#include <iostream>
#include <cmath>
#include <cstdint>
using namespace std;
struct Console {
  void begin(int){}
  template<class T> void println(T n,int digits=2) {cout<<n<<endl;}
  template<class T> void print(T n) {cout<<n;}
} Serial;
struct Bus {
  void begin(){}
  void setClock(int){}
  void beginTransmission(int){}
  void write(int){}
  int endTransmission(){return 0;}
} Wire;
struct Servo {void attach(int){} void writeMicroseconds(int i){cout<<i<<endl;}};
const int OUTPUT=1, LED_BUILTIN=13, HIGH=1, LOW=0,A0=0;
const double PI=acos(-1);
void pinMode(int,int){}
void digitalWrite(int,int){}
int analogRead(int){return 512;}
void delay(int i){cout<<i<<endl;}
void delayMicroseconds(int i){cout<<i<<endl;}
`
const assertions: Record<string, string[]> = {
  can: ['512'],
  cna: ['2', '3.98438'],
  arduino: ['100', '150'],
  esp32: ['600', '400'],
  capteur: ['50', '100'],
  bus: ['0'],
  moteur: ['1500', '1440'],
  solaire: ['640'],
  batterie: ['0.2'],
  protection: ['0\n1'],
  detection: ['0\n1\n1\n0'],
  action: ['40'],
  air: ['157.08', '117.81'],
  api: ['5'],
  pid: ['25'],
  supervision: ['10 s', '25 s'],
  modbus: ['65578', '2752513'],
  arret: ['0\n0\n0\n1'],
  servo: ['1000', '1500', '2000'],
  bras: ['60 25.0'],
  commande: ['4 2.5'],
  vision: ['50 60.0 50.0'],
  navigation: ['0.99999'],
  ros: ['[50, 100]'],
  tapis: ['3.0 60'],
  prise: ['Retour 4.0'],
  usine: ['10 70', '514'],
}
let source = cpp,
  main = 'int main(){'
for (const [id, p] of Object.entries(programs)) {
  if (p.startsWith('from controller')) {
    const py = p.replace(
      'from controller import Robot',
      'class Robot:\n    def step(self, t): return 0\n    def getBasicTimeStep(self): return 32',
    )
    writeFileSync(dir + '/' + id + '.py', py)
    const log = execFileSync('python3', [dir + '/' + id + '.py'], { encoding: 'utf8' })
    writeFileSync(dir + '/' + id + '.log', log)
    for (const s of assertions[id]) assert.ok(log.includes(s), id + ' ' + s)
  } else {
    source += '\nnamespace job_' + id + ' {\n' + p.replace(/^#include.*$/gm, '') + '\n}\n'
    main += 'cout<<"#' + id + '"<<endl; job_' + id + '::setup(); job_' + id + '::loop();\n'
  }
}
writeFileSync(dir + '/test.cpp', source + main + '}')
execFileSync(process.env.CXX || 'c++', ['-std=c++17', dir + '/test.cpp', '-o', dir + '/test'])
const output = execFileSync(dir + '/test', { encoding: 'utf8' })
for (const part of output.split('#').slice(1)) {
  const [id, ...lines] = part.trim().split('\n')
  const log = lines.join('\n')
  writeFileSync(dir + '/' + id + '.log', log)
  for (const s of assertions[id])
    assert.ok(log.includes(s), id + ' attend ' + s + ' · ' + log.slice(-80))
}
console.log(
  'Calculs de 19 programmes Arduino/ESP32 et 8 contrôleurs Python exécutés avec périphériques simulés.',
)
