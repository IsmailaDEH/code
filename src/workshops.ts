const uno = (s: string) => `void setup() {
  Serial.begin(9600);
  ${s.trim().replaceAll('\n', '\n  ')}
}
void loop() {}`
const web = (s: string) => `from controller import Robot
from math import *
robot = Robot()
robot.step(int(robot.getBasicTimeStep()))

${s}`
export const programs: Record<string, string> = {
  can: `void setup() { Serial.begin(9600); }
void loop() {
  Serial.println(analogRead(A0));
  delay(200);
}`,
  cna: uno(`float reference = 4;
int codes[] = {0, 128, 255};
for (int k : codes)
  Serial.println(k * reference / 256, 4);`),
  arduino: `void setup() { pinMode(LED_BUILTIN, OUTPUT); }
void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(100);
  digitalWrite(LED_BUILTIN, LOW);
  delay(150);
}`,
  esp32: `void setup() { pinMode(18, OUTPUT); }
void loop() {
  digitalWrite(18, HIGH);
  delayMicroseconds(600);
  digitalWrite(18, LOW);
  delayMicroseconds(400);
}`,
  capteur: uno(`float mesures[] = {0.5, 2.5, 4.5};
for (float u : mesures)
  Serial.println((u - 0.5) * 100 / 4);`),
  bus: `#include <Wire.h>
void setup() {
  Serial.begin(9600);
  Wire.begin();
  Wire.setClock(100000);
  Wire.beginTransmission(0x27);
  for (int i=0; i<3; ++i) Wire.write(0);
  Serial.println(Wire.endTransmission());
}
void loop() {}`,
  moteur: uno(`float f=50, p=2;
float champ=60*f/p;
Serial.println(champ);
Serial.println(champ*0.96);`),
  solaire: uno(`float rendement=0.20, energie=0;
int soleil[] = {300, 800, 500};
for (int g : soleil) {
  float puissance = g*2*rendement;
  Serial.println(puissance);
  energie += puissance * 1.0; // 1 heure
}
Serial.println(energie);`),
  batterie: uno(`float wh=96, charge=30;
while (wh>=charge) {
  wh -= charge;
  Serial.println(wh);
}
Serial.println(wh/charge); // fraction`),
  protection: uno(`int aller[] = {8000,500};
int retour[] = {8000,460};
for (int i=0;i<2;++i) {
  int ecart=abs(aller[i]-retour[i]);
  Serial.println(ecart>=30);
}`),
  detection: uno(`int distances[]={24,19,20,21,19,24};
bool actif=false;
for (int d : distances) {
  actif = d<=20;
  Serial.println(actif);
}`),
  action: uno(`float rayons[]={0.03,0.05,0.10};
for (float r : rayons)
  Serial.println(2.0/r);`),
  air: uno(`float d=20, tige=10, pression=0.5; // N/mm²
float facteur=pression*PI/4;
Serial.println(facteur*d*d);
Serial.println(facteur*(d*d-tige*tige));`),
  api: uno(`int largeur=5, vues=0;
for(int phase=0;phase<20;++phase)
  if(phase<largeur) vues++;
Serial.println(vues);`),
  pid: uno(`float t=20, somme=0, avant=0;
float kp=4, ki=0.2, kd=0.5;
for (int i=0;i<160;++i) {
  float e=25-t;
  somme+=e;
  float u=kp*e+ki*somme+kd*(e-avant);
  t+=0.02*u-0.05*(t-20);
  avant=e;
  Serial.println(t);
}`),
  supervision: uno(`for (int t=5;t<=30;t+=5) {
  if (t==15 || t==20) continue;
  Serial.print(t);
  Serial.println(" s, 21 C");
}`),
  modbus: uno(`uint32_t h=1, l=42;
Serial.println((h<<16) | l);
Serial.println((l<<16) | h);`),
  arret: uno(`bool verrou=true, marche=false;
char suite[]={'A','F','R','M'};
for (char ordre : suite) {
  if (ordre=='A') { verrou=true; marche=false; }
  // F : disparition du défaut, sans marche
  if (ordre=='R') verrou=false;
  if (ordre=='M' && !verrou) marche=true;
  Serial.println(marche);
}`),
  servo: `#include <Servo.h>
Servo axe;
void setup() { axe.attach(9); }
void loop() {
  int largeurs[] = {1000,1500,2000};
  for (int w : largeurs) {
    axe.writeMicroseconds(w);
    delay(1000);
  }
}`,
  bras: web(`a = radians(0)
for angle in (0, 60, 90):
    b = radians(angle)
    x = 20*cos(a) + 10*cos(a+b)
    y = 20*sin(a) + 10*sin(a+b)
    print(angle, x, y)`),
  commande: web(`erreur, gain = 40, 0.5
for pas in range(4):
    erreur -= gain*erreur
    print(pas+1, erreur)`),
  vision: web(`for z in (25, 50, 100):
    w = 600*5/z
    estime = 600*5/w
    print(z, w, estime)`),
  navigation: web(`d, g, dt = 30, 10, 0.1
x = y = cap = 0
for i in range(10):
    x += (d+g)/2 * cos(cap)*dt
    y += (d+g)/2 * sin(cap)*dt
    cap += (d-g)/20*dt
    print(i+1, x, y, cap)`),
  ros: web(`from collections import deque
file = deque(maxlen=2)
for t in range(0,120,50):
    file.append(t)
    print("Publication", t)
print("File à la reprise", list(file))`),
  tapis: web(`v = 20
for i in range(0,ceil(600/v)+1):
    t = i/10
    print(t, min(60,v*t))`),
  prise: web(`trajet = 90/60
t = 0
for action, duree in [
    ('Fermeture',0.5), ('Rotation',trajet),
    ('Ouverture',0.5), ('Retour',trajet)]:
    t += duree
    print(action,t)`),
  usine: web(`cycle = 3+4
for i in range(1,11):
    print(i, cycle*i)
print("En une heure", 3600//cycle)`),
}
