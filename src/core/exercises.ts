/* Übungskatalog für den Reiter „Training“: Muskelgruppen, Partien, Übungen je Ausrüstung,
   Wochen-Abdeckung („welche Partien fehlen diese Woche noch?“). Reine Logik, Daten aus dem früheren Prototyp.
   Abgehakte Übungen liegen als IDs in DayRecord.exercises (§3.3) – sie zählen nur für die Abdeckung,
   nicht für Kalorien (dafür gibt es die Trainingseinheit). */
import type { DayRecord, Equipment, ISODate } from '../types';
import { addDays } from './dates';

export type MuscleGroupId = 'ruecken' | 'brust' | 'bizeps' | 'trizeps' | 'schulter' | 'nacken' | 'core';
export type MusclePartId = `${MuscleGroupId}.${string}`;

export interface MusclePart {
  id: MusclePartId;
  name: string;
}

export interface MuscleGroup {
  id: MuscleGroupId;
  name: string;
  parts: MusclePart[];
}

export interface Exercise {
  id: string;
  name: string;
  /** Getroffene Partien; die erste ist die Hauptpartie */
  parts: MusclePartId[];
  /** gym = Studio, home = Zuhause mit Kurzhanteln, body = ohne Geräte */
  equipment: Equipment[];
  /** Empfehlung, z. B. „3 × 8–12“ */
  reps: string;
  cues: string[];
  alt?: string;
  /** Hinweis zur Darstellung, z. B. „von oben gesehen“ */
  note?: string;
  /** Nacken-Übung: Sicherheitshinweis anzeigen */
  neckTip?: boolean;
}

export const MUSCLE_GROUPS: MuscleGroup[] = [
  { id: 'ruecken', name: 'Rücken', parts: [{ id: 'ruecken.lat', name: 'Latissimus (Breite)' }, { id: 'ruecken.ob', name: 'Oberer Rücken (Dicke)' }, { id: 'ruecken.ur', name: 'Unterer Rücken' }] },
  { id: 'brust', name: 'Brust', parts: [{ id: 'brust.oben', name: 'Obere Brust' }, { id: 'brust.mitte', name: 'Mittlere Brust' }, { id: 'brust.unten', name: 'Untere Brust' }] },
  { id: 'bizeps', name: 'Bizeps', parts: [{ id: 'bizeps.lang', name: 'Langer Kopf (außen)' }, { id: 'bizeps.kurz', name: 'Kurzer Kopf (innen)' }, { id: 'bizeps.brach', name: 'Brachialis & Unterarm' }] },
  { id: 'trizeps', name: 'Trizeps', parts: [{ id: 'trizeps.lang', name: 'Langer Kopf' }, { id: 'trizeps.seit', name: 'Seitlicher Kopf' }, { id: 'trizeps.med', name: 'Innerer Kopf' }] },
  { id: 'schulter', name: 'Schulter', parts: [{ id: 'schulter.vorne', name: 'Vordere Schulter' }, { id: 'schulter.seit', name: 'Seitliche Schulter' }, { id: 'schulter.hinten', name: 'Hintere Schulter' }] },
  { id: 'nacken', name: 'Nacken & Hals', parts: [{ id: 'nacken.vorne', name: 'Halsbeuger (vorne)' }, { id: 'nacken.hinten', name: 'Nackenstrecker (hinten)' }, { id: 'nacken.seite', name: 'Seitliche Halsmuskeln' }, { id: 'nacken.trap', name: 'Oberer Trapez' }] },
  { id: 'core', name: 'Core & Bauch', parts: [{ id: 'core.oben', name: 'Gerade Bauchmuskeln oben' }, { id: 'core.unten', name: 'Untere Bauchmuskeln' }, { id: 'core.seite', name: 'Seitliche Bauchmuskeln' }, { id: 'core.tief', name: 'Tiefe Rumpfmuskeln' }] },
];

export const EXERCISES: Exercise[] = [
  { id: 'klimmzug', name: 'Klimmzug', parts: ['ruecken.lat', 'ruecken.ob'], equipment: ['gym'], reps: '3–4 × 6–10', cues: ['Hände etwas weiter als schulterbreit, Obergriff', 'Brust zur Stange ziehen, Ellbogen Richtung Hüfte', 'Kontrolliert ganz ablassen'], alt: 'Zu schwer? Mit Gummiband oder an der Klimmzug-Maschine.' },
  { id: 'latzug', name: 'Latzug zur Brust', parts: ['ruecken.lat'], equipment: ['gym'], reps: '3–4 × 8–12', cues: ['Stange weit greifen, Brust raus', 'Zur oberen Brust ziehen, Schulterblätter nach unten', 'Langsam nach oben führen, nicht mit Schwung'] },
  { id: 'kabelrudern', name: 'Kabelrudern sitzend', parts: ['ruecken.ob', 'ruecken.lat'], equipment: ['gym'], reps: '3–4 × 8–12', cues: ['Aufrecht sitzen, leichte Kniebeuge', 'Griff zum Bauchnabel ziehen, Schulterblätter zusammen', 'Oberkörper bleibt ruhig, kein Zurückwerfen'] },
  { id: 'hyperext', name: 'Hyperextension', parts: ['ruecken.ur'], equipment: ['gym'], reps: '3 × 12–15', cues: ['Hüfte knapp vor dem Polster', 'Mit geradem Rücken absenken', 'Nur bis zur Linie mit den Beinen hochkommen, nicht überstrecken'] },
  { id: 'kh-rudern', name: 'Einarmiges Kurzhantelrudern', parts: ['ruecken.ob', 'ruecken.lat'], equipment: ['gym', 'home'], reps: '3 × 8–12 pro Seite', cues: ['Knie und Hand auf der Bank, Rücken gerade', 'Hantel Richtung Hüfte ziehen, Ellbogen eng', 'Unten kurz dehnen, dann wieder hoch'] },
  { id: 'kh-pullover', name: 'Kurzhantel-Pullover', parts: ['ruecken.lat'], equipment: ['gym', 'home'], reps: '3 × 10–12', cues: ['Quer oder längs auf der Bank, Hantel mit beiden Händen', 'Mit leicht gebeugten Armen hinter den Kopf absenken', 'In einem Bogen zurück über die Brust führen'] },
  { id: 'superman', name: 'Superman', parts: ['ruecken.ur'], equipment: ['home', 'body'], reps: '3 × 12–15 (2 s halten)', cues: ['Bauchlage, Arme nach vorn gestreckt', 'Arme, Brust und Beine gleichzeitig leicht anheben', 'Blick zum Boden, Nacken lang'] },
  { id: 'tischrudern', name: 'Tischrudern', parts: ['ruecken.ob', 'ruecken.lat'], equipment: ['body'], reps: '3 × 8–12', cues: ['Unter einen stabilen Tisch legen, Kante greifen', 'Körper gerade halten, Brust zur Tischkante ziehen', 'Langsam ablassen. Tisch vorher auf Stabilität prüfen'] },
  { id: 'liegender-latzug', name: 'Liegender Latzug', parts: ['ruecken.lat'], equipment: ['body'], reps: '3 × 12–15', cues: ['Bauchlage, Arme in Y-Form nach vorn, leicht abheben', 'Ellbogen kraftvoll zu den Rippen ziehen', 'Oben kurz halten, Schulterblätter zusammen'], note: 'von oben gesehen' },
  { id: 'ytw', name: 'Y-T-W-Heben', parts: ['ruecken.ob', 'schulter.hinten'], equipment: ['home', 'body'], reps: '2–3 × 8 pro Buchstabe', cues: ['Bauchlage, Stirn auf einem Handtuch', 'Arme nacheinander als Y, T und W anheben', 'Daumen zeigen nach oben, langsam bewegen'], note: 'von oben gesehen' },
  { id: 'schraegbank', name: 'Schrägbankdrücken', parts: ['brust.oben'], equipment: ['gym'], reps: '3–4 × 6–10', cues: ['Bank auf 30–45 Grad, Schulterblätter zusammen', 'Stange zur oberen Brust absenken', 'Senkrecht nach oben drücken'] },
  { id: 'bankdruecken', name: 'Bankdrücken', parts: ['brust.mitte'], equipment: ['gym'], reps: '3–4 × 6–10', cues: ['Füße fest am Boden, leichtes Hohlkreuz, Schulterblätter zusammen', 'Stange zur Brustmitte absenken, Ellbogen ca. 45 Grad', 'Kraftvoll hochdrücken, mit Partner sichern'] },
  { id: 'kabel-flys', name: 'Butterfly am Kabelzug', parts: ['brust.mitte'], equipment: ['gym'], reps: '3 × 10–15', cues: ['Leicht vorgebeugt, Arme leicht gebeugt', 'Hände in einem Bogen vor der Brust zusammenführen', 'Langsam öffnen, bis du die Dehnung spürst'] },
  { id: 'dips', name: 'Dips', parts: ['brust.unten', 'trizeps.seit'], equipment: ['gym'], reps: '3 × 6–12', cues: ['Oberkörper leicht nach vorn neigen', 'Absenken, bis die Oberarme etwa waagerecht sind', 'Kraftvoll hochdrücken, Schultern weg von den Ohren'] },
  { id: 'kh-schraeg', name: 'Kurzhantel-Schrägbankdrücken', parts: ['brust.oben'], equipment: ['gym', 'home'], reps: '3 × 8–12', cues: ['Bank schräg stellen, zuhause geht auch eine stabile Lehne', 'Hanteln seitlich der oberen Brust absenken', 'Nach oben drücken, oben nicht zusammenschlagen'] },
  { id: 'kh-flys', name: 'Kurzhantel-Fliegende', parts: ['brust.mitte'], equipment: ['gym', 'home'], reps: '3 × 10–15', cues: ['Arme leicht gebeugt, Winkel bleibt gleich', 'Hanteln in einem weiten Bogen seitlich absenken', 'Über der Brust zusammenführen'], note: 'seitlich gesehen: die Arme öffnen sich zur Seite' },
  { id: 'floor-press', name: 'Kurzhantel-Bodendrücken', parts: ['brust.mitte', 'trizeps.med'], equipment: ['home'], reps: '3 × 8–12', cues: ['Rückenlage am Boden, Knie gebeugt', 'Ellbogen kurz auf dem Boden ablegen', 'Hanteln senkrecht über die Brust drücken'] },
  { id: 'liegestuetz', name: 'Liegestütz', parts: ['brust.mitte'], equipment: ['home', 'body'], reps: '3 × 10–20', cues: ['Hände etwas weiter als schulterbreit', 'Körper bildet eine Linie, Bauch fest', 'Brust fast bis zum Boden, dann hochdrücken'] },
  { id: 'decline-ls', name: 'Liegestütz mit erhöhten Füßen', parts: ['brust.oben'], equipment: ['home', 'body'], reps: '3 × 8–15', cues: ['Füße auf Stuhl oder Bank, Hände am Boden', 'Körper gerade, Brust Richtung Boden', 'Trifft vor allem die obere Brust'] },
  { id: 'incline-ls', name: 'Liegestütz mit erhöhten Händen', parts: ['brust.unten'], equipment: ['home', 'body'], reps: '3 × 10–20', cues: ['Hände auf Bank, Sofa oder Stuhl', 'Brust zur Kante führen, Körper gerade', 'Trifft vor allem die untere Brust'] },
  { id: 'lh-curl', name: 'Langhantel-Curl', parts: ['bizeps.lang', 'bizeps.kurz'], equipment: ['gym'], reps: '3 × 8–12', cues: ['Schulterbreiter Untergriff, Ellbogen am Körper', 'Stange ohne Schwung zur Schulter beugen', 'Langsam und vollständig ablassen'] },
  { id: 'scott', name: 'Scottcurl', parts: ['bizeps.kurz'], equipment: ['gym'], reps: '3 × 10–12', cues: ['Oberarme flach auf dem Polster', 'Hantel kontrolliert hochbeugen', 'Unten nicht ganz durchstrecken, Spannung halten'] },
  { id: 'bayesian', name: 'Kabel-Curl hinter dem Körper', parts: ['bizeps.lang'], equipment: ['gym'], reps: '3 × 10–15 pro Arm', cues: ['Mit dem Rücken zum Kabelzug, Arm hinter dem Körper', 'Ellbogen bleibt hinten, nur der Unterarm bewegt sich', 'Dehnt den langen Kopf besonders stark'] },
  { id: 'hammer', name: 'Hammercurl', parts: ['bizeps.brach'], equipment: ['gym', 'home'], reps: '3 × 10–12', cues: ['Neutraler Griff, Daumen zeigen nach oben', 'Ellbogen bleiben am Körper', 'Trifft Brachialis und Unterarm für dickere Arme'] },
  { id: 'kh-curl', name: 'Kurzhantel-Curl mit Drehung', parts: ['bizeps.lang', 'bizeps.kurz'], equipment: ['gym', 'home'], reps: '3 × 8–12', cues: ['Start mit Daumen nach vorn', 'Beim Hochbeugen Handfläche nach oben drehen', 'Oben kurz anspannen, langsam ablassen'] },
  { id: 'schraeg-curl', name: 'Schrägbank-Curl', parts: ['bizeps.lang'], equipment: ['gym', 'home'], reps: '3 × 10–12', cues: ['Rücken an der Schrägbank, Arme hängen hinter dem Körper', 'Ohne die Ellbogen nach vorn zu nehmen hochbeugen', 'Starke Dehnung unten für den langen Kopf'] },
  { id: 'konz-curl', name: 'Konzentrationscurl', parts: ['bizeps.kurz'], equipment: ['gym', 'home'], reps: '3 × 10–12 pro Arm', cues: ['Sitzen, Ellbogen an der Innenseite des Oberschenkels', 'Hantel zur Schulter beugen, Oberarm bleibt still', 'Oben kurz fest anspannen'] },
  { id: 'handtuch-curl', name: 'Handtuch-Curl', parts: ['bizeps.kurz', 'bizeps.lang'], equipment: ['body'], reps: '3 × 8–12 pro Seite', cues: ['Handtuch unter den Fuß, Enden greifen', 'Mit dem Fuß dagegen drücken und hochbeugen', 'So stark drücken, dass jede Wiederholung schwer ist'] },
  { id: 'tuer-curl', name: 'Türrahmen-Curl', parts: ['bizeps.brach', 'bizeps.kurz'], equipment: ['body'], reps: '3 × 10–15 pro Arm', cues: ['Füße nah am Türrahmen, Rahmen auf Brusthöhe greifen', 'Nach hinten lehnen, Arm fast gestreckt', 'Körper per Bizeps zum Rahmen ziehen'] },
  { id: 'tisch-untergriff', name: 'Tischrudern im Untergriff', parts: ['bizeps.lang', 'bizeps.kurz'], equipment: ['body'], reps: '3 × 8–12', cues: ['Wie Tischrudern, aber Handflächen zeigen zu dir', 'Ellbogen eng am Körper', 'Bizeps arbeitet hier stärker mit'] },
  { id: 'pushdown', name: 'Trizepsdrücken am Kabel', parts: ['trizeps.seit', 'trizeps.med'], equipment: ['gym'], reps: '3 × 10–15', cues: ['Ellbogen fest an den Seiten', 'Seil nach unten drücken, unten auseinanderziehen', 'Langsam bis Brusthöhe zurück'] },
  { id: 'kabel-overhead', name: 'Überkopf-Trizepsstrecken am Kabel', parts: ['trizeps.lang'], equipment: ['gym'], reps: '3 × 10–15', cues: ['Mit dem Rücken zum Kabel, Schrittstellung', 'Ellbogen zeigen nach vorn, bleiben neben dem Kopf', 'Arme über dem Kopf strecken, langsam zurück'] },
  { id: 'eng-bank', name: 'Enges Bankdrücken', parts: ['trizeps.med', 'trizeps.seit'], equipment: ['gym'], reps: '3 × 6–10', cues: ['Griff etwa schulterbreit', 'Ellbogen nah am Körper absenken', 'Zur unteren Brust führen, dann hochdrücken'] },
  { id: 'stirndruecken', name: 'Stirndrücken', parts: ['trizeps.lang', 'trizeps.med'], equipment: ['gym', 'home'], reps: '3 × 8–12', cues: ['Oberarme leicht nach hinten geneigt und fix', 'Hantel zur Stirn oder hinter den Kopf absenken', 'Nur die Ellbogen bewegen sich. Zuhause mit Kurzhanteln'] },
  { id: 'kh-overhead', name: 'Kurzhantel-Überkopfstrecken', parts: ['trizeps.lang'], equipment: ['gym', 'home'], reps: '3 × 10–12', cues: ['Eine Hantel mit beiden Händen über dem Kopf', 'Hinter den Kopf absenken, Ellbogen zeigen nach vorn', 'Ganz strecken, Bauch fest'] },
  { id: 'kickback', name: 'Kickbacks', parts: ['trizeps.seit'], equipment: ['gym', 'home'], reps: '3 × 12–15', cues: ['Oberkörper vorgebeugt, Oberarm parallel zum Körper', 'Unterarm nach hinten strecken', 'Oben 1 Sekunde halten'] },
  { id: 'stuhl-dips', name: 'Stuhl-Dips', parts: ['trizeps.seit'], equipment: ['home', 'body'], reps: '3 × 10–15', cues: ['Hände auf der Stuhlkante, Finger nach vorn', 'Körper nah am Stuhl absenken, bis die Oberarme waagerecht sind', 'Hochdrücken. Beine gestreckt macht es schwerer'] },
  { id: 'diamond', name: 'Diamond-Liegestütz', parts: ['trizeps.med', 'trizeps.seit'], equipment: ['home', 'body'], reps: '3 × 8–15', cues: ['Hände unter der Brust, Daumen und Zeigefinger bilden eine Raute', 'Ellbogen eng am Körper beugen', 'Zu schwer? Auf den Knien starten'] },
  { id: 'tisch-ext', name: 'Trizepsstrecken am Tisch', parts: ['trizeps.lang'], equipment: ['body'], reps: '3 × 8–12', cues: ['Hände auf eine stabile Tischkante, Körper schräg und gerade', 'Ellbogen beugen, Kopf unter die Kante', 'Nur aus dem Trizeps zurückdrücken'] },
  { id: 'schulterdruecken', name: 'Schulterdrücken mit Kurzhanteln', parts: ['schulter.vorne', 'schulter.seit'], equipment: ['gym', 'home'], reps: '3–4 × 8–12', cues: ['Aufrecht sitzen, Hanteln auf Schulterhöhe', 'Über den Kopf drücken, ohne die Ellbogen ganz zu blockieren', 'Bauch fest, kein Hohlkreuz'] },
  { id: 'seitheben', name: 'Seitheben', parts: ['schulter.seit'], equipment: ['gym', 'home'], reps: '3 × 12–15', cues: ['Arme leicht gebeugt, Oberkörper minimal vor', 'Seitlich bis Schulterhöhe heben, Ellbogen führt', 'Langsam ablassen, leichtes Gewicht reicht'] },
  { id: 'kabel-seitheben', name: 'Seitheben am Kabel', parts: ['schulter.seit'], equipment: ['gym'], reps: '3 × 12–15 pro Arm', cues: ['Seitlich zum Kabelzug, Kabel vor dem Körper', 'Arm seitlich bis Schulterhöhe heben', 'Gleichmäßige Spannung auch unten'] },
  { id: 'face-pull', name: 'Face Pull', parts: ['schulter.hinten', 'ruecken.ob'], equipment: ['gym'], reps: '3 × 12–15', cues: ['Seil auf Kopfhöhe, Daumen zeigen nach hinten', 'Zum Gesicht ziehen, Ellbogen hoch und weit', 'Hinten Schulterblätter zusammen, kurz halten'] },
  { id: 'reverse-fly', name: 'Vorgebeugtes Seitheben', parts: ['schulter.hinten', 'ruecken.ob'], equipment: ['gym', 'home'], reps: '3 × 12–15', cues: ['Weit vorgebeugt, Rücken gerade', 'Arme seitlich hochführen, leicht gebeugt', 'Schulterblätter am Ende zusammenziehen'], note: 'von vorn gesehen, Oberkörper weit vorgebeugt' },
  { id: 'frontheben', name: 'Frontheben', parts: ['schulter.vorne'], equipment: ['gym', 'home'], reps: '3 × 10–12', cues: ['Hanteln vor den Oberschenkeln', 'Gestreckt nach vorn bis Schulterhöhe heben', 'Kein Schwung aus dem Rücken'] },
  { id: 'pike', name: 'Pike-Liegestütz', parts: ['schulter.vorne', 'schulter.seit'], equipment: ['home', 'body'], reps: '3 × 6–12', cues: ['Umgekehrtes V: Hüfte hoch, Hände schulterbreit', 'Kopf zwischen den Händen Richtung Boden', 'Zurückdrücken. Füße erhöht macht es schwerer'] },
  { id: 'wand-seitheben', name: 'Seitheben gegen die Wand', parts: ['schulter.seit'], equipment: ['body'], reps: '3 × 20–30 s pro Seite', cues: ['Seitlich an die Wand, Arm leicht abgespreizt', 'Handrücken und Unterarm fest gegen die Wand drücken', 'Spannung halten, ruhig weiteratmen'] },
  { id: 'shrugs', name: 'Shrugs', parts: ['nacken.trap'], equipment: ['gym', 'home'], reps: '3 × 12–15', cues: ['Hanteln seitlich, Arme gestreckt', 'Schultern gerade Richtung Ohren ziehen', 'Oben kurz halten, nicht kreisen'] },
  { id: 'nacken-curl', name: 'Nacken-Curl mit Gewicht', parts: ['nacken.vorne'], equipment: ['gym', 'home'], reps: '2–3 × 15–20, leicht', cues: ['Rückenlage, Kopf über der Bankkante', 'Leichte Scheibe auf ein Handtuch auf der Stirn', 'Kinn langsam zur Brust, ohne Ruck'], neckTip: true },
  { id: 'nacken-ext', name: 'Nackenstrecken mit Gewicht', parts: ['nacken.hinten'], equipment: ['gym', 'home'], reps: '2–3 × 15–20, leicht', cues: ['Bauchlage, Kopf über der Bankkante', 'Leichte Scheibe am Hinterkopf festhalten', 'Kopf langsam heben bis zur Verlängerung des Rückens'], neckTip: true },
  { id: 'nacken-seit', name: 'Seitliches Nackenbeugen mit der Hand', parts: ['nacken.seite'], equipment: ['gym', 'home', 'body'], reps: '2–3 × 10–15 pro Seite', cues: ['Hand seitlich an den Kopf', 'Kopf gegen leichten Handdruck zur Schulter neigen', 'Langsam, ohne Ruck, dann Seite wechseln'], neckTip: true },
  { id: 'kopfheben-rl', name: 'Kopfheben in Rückenlage', parts: ['nacken.vorne'], equipment: ['body'], reps: '2–3 × 15–20', cues: ['Rückenlage, Knie gebeugt', 'Kinn zur Brust und Kopf leicht anheben', '2 Sekunden halten, langsam ablegen'], neckTip: true },
  { id: 'kopfheben-bl', name: 'Kopfheben in Bauchlage', parts: ['nacken.hinten'], equipment: ['body'], reps: '2–3 × 15–20', cues: ['Bauchlage, Arme neben dem Körper', 'Kopf langsam anheben, Blick bleibt Richtung Boden', 'Kurz halten, langsam ablegen'], neckTip: true },
  { id: 'handtuch-shrugs', name: 'Handtuch-Shrugs', parts: ['nacken.trap'], equipment: ['body'], reps: '3 × 10 × 5 s', cues: ['Auf die Mitte eines Handtuchs stellen, Enden greifen', 'Schultern kräftig gegen das Handtuch hochziehen', '5 Sekunden halten, lösen, wiederholen'] },
  { id: 'kabel-crunch', name: 'Kabel-Crunch kniend', parts: ['core.oben'], equipment: ['gym'], reps: '3 × 12–15', cues: ['Kniend, Seil neben dem Kopf', 'Oberkörper einrollen, Ellbogen Richtung Knie', 'Die Hüfte bleibt ruhig, nur der Bauch arbeitet'] },
  { id: 'beinheben-haengend', name: 'Hängendes Beinheben', parts: ['core.unten'], equipment: ['gym'], reps: '3 × 8–12', cues: ['An der Stange hängen, Schultern aktiv', 'Beine ohne Schwung nach vorn heben', 'Einfacher: Knie zur Brust ziehen'] },
  { id: 'holzhacker', name: 'Holzhacker am Kabel', parts: ['core.seite'], equipment: ['gym'], reps: '3 × 10–12 pro Seite', cues: ['Seitlich zum Kabel, Griff oben mit beiden Händen', 'Diagonal nach unten ziehen, Oberkörper dreht mit', 'Arme bleiben fast gestreckt, Bauch fest'] },
  { id: 'ab-roller', name: 'Ab-Roller', parts: ['core.tief', 'core.oben'], equipment: ['gym', 'home'], reps: '3 × 6–12', cues: ['Auf den Knien, Rolle unter den Schultern', 'Langsam nach vorn rollen, Rücken bleibt gerade', 'Nur so weit, wie du kein Hohlkreuz machst'] },
  { id: 'crunch', name: 'Crunch', parts: ['core.oben'], equipment: ['home', 'body'], reps: '3 × 15–20', cues: ['Rückenlage, Knie gebeugt, Arme vor der Brust', 'Schultern einrollen und anheben', 'Unterer Rücken bleibt am Boden. Zuhause mit Hantel auf der Brust'] },
  { id: 'reverse-crunch', name: 'Reverse Crunch', parts: ['core.unten'], equipment: ['home', 'body'], reps: '3 × 12–15', cues: ['Rückenlage, Beine angewinkelt in der Luft', 'Becken einrollen, Knie Richtung Brust', 'Langsam zurück, ohne die Füße abzulegen'] },
  { id: 'russian-twist', name: 'Russian Twist', parts: ['core.seite'], equipment: ['home', 'body'], reps: '3 × 20 (je 10 pro Seite)', cues: ['Sitzen, Oberkörper leicht zurück, Füße heben', 'Hände von Seite zu Seite führen', 'Die Drehung kommt aus dem Oberkörper. Zuhause mit Hantel'] },
  { id: 'seitstuetz', name: 'Seitstütz', parts: ['core.seite', 'core.tief'], equipment: ['gym', 'home', 'body'], reps: '3 × 20–45 s pro Seite', cues: ['Auf dem Unterarm, Ellbogen unter der Schulter', 'Hüfte hochdrücken, Körper bildet eine Linie', 'Halten oder langsam auf und ab bewegen'] },
  { id: 'plank', name: 'Unterarmstütz (Plank)', parts: ['core.tief'], equipment: ['gym', 'home', 'body'], reps: '3 × 30–60 s', cues: ['Ellbogen unter den Schultern', 'Körper bildet eine gerade Linie, Po nicht hoch', 'Bauch und Po anspannen, ruhig atmen'] },
  { id: 'dead-bug', name: 'Dead Bug', parts: ['core.tief', 'core.unten'], equipment: ['home', 'body'], reps: '3 × 8–10 pro Seite', cues: ['Rückenlage, Arme hoch, Knie im rechten Winkel', 'Gegenüberliegenden Arm und Bein langsam strecken', 'Unterer Rücken bleibt fest am Boden'] },
];

export const EXERCISE_BY_ID: ReadonlyMap<string, Exercise> = new Map(EXERCISES.map((e) => [e.id, e]));
export const PART_NAMES: ReadonlyMap<MusclePartId, string> = new Map(MUSCLE_GROUPS.flatMap((g) => g.parts.map((p) => [p.id, p.name] as const)));
export const PART_COUNT = PART_NAMES.size;

export const EQUIPMENT_LABELS: Record<Equipment, string> = { gym: 'Studio', home: 'Kurzhanteln', body: 'Ohne Geräte' };
export const EQUIPMENT_ORDER: Equipment[] = ['gym', 'home', 'body'];

export const NECK_TIP = 'Nacken nur mit wenig Gewicht und langsam trainieren, ohne Ruck. Bei Schmerzen, Schwindel oder Kribbeln sofort aufhören.';

export const groupOfPart = (part: MusclePartId): MuscleGroupId => part.split('.')[0] as MuscleGroupId;

/** Passt die Übung zur gewählten Ausrüstung? Zuhause mit Kurzhanteln schließt Übungen ohne Geräte ein. */
export function fitsEquipment(ex: Exercise, eq: Equipment): boolean {
  if (eq === 'gym') return ex.equipment.includes('gym');
  if (eq === 'home') return ex.equipment.includes('home') || ex.equipment.includes('body');
  return ex.equipment.includes('body');
}

/** Kürzeste Ausrüstung, mit der die Übung geht (für das Etikett auf der Karte) */
export function equipmentLabel(ex: Exercise): string {
  return EQUIPMENT_LABELS[ex.equipment.includes('body') ? 'body' : ex.equipment.includes('home') ? 'home' : 'gym'];
}

/** Übungen einer Muskelgruppe: zuerst die mit dieser Gruppe als Hauptpartie, dann Mitläufer */
export function exercisesForGroup(group: MuscleGroupId, eq: Equipment): Exercise[] {
  const list = EXERCISES.filter((e) => fitsEquipment(e, eq) && e.parts.some((p) => groupOfPart(p) === group));
  return [...list.filter((e) => groupOfPart(e.parts[0]) === group), ...list.filter((e) => groupOfPart(e.parts[0]) !== group)];
}

/** Bekannte, eindeutige Übungs-IDs (unbekannte aus älteren Versionen werden ignoriert) */
export function knownExerciseIds(ids: readonly string[] | undefined): string[] {
  return [...new Set((ids ?? []).filter((id) => typeof id === 'string' && EXERCISE_BY_ID.has(id)))];
}

/** Partie → letzter Tag, an dem sie in diesem Zeitraum trainiert wurde */
export type Coverage = Map<MusclePartId, ISODate>;

/** Abdeckung der Woche ab `weekStart` (Montag) bis einschließlich heute */
export function weekCoverage(days: readonly DayRecord[], weekStart: ISODate, today: ISODate): Coverage {
  const end = addDays(weekStart, 6) < today ? addDays(weekStart, 6) : today;
  const cov: Coverage = new Map();
  for (const d of days) {
    if (d.deleted || d.date < weekStart || d.date > end) continue;
    for (const id of knownExerciseIds(d.exercises)) {
      for (const p of EXERCISE_BY_ID.get(id)!.parts) {
        const prev = cov.get(p);
        if (!prev || prev < d.date) cov.set(p, d.date);
      }
    }
  }
  return cov;
}

/** Partien, die mit dieser Übung diese Woche neu dazukommen */
export function newlyCoveredParts(ex: Exercise, coverage: Coverage): MusclePartId[] {
  return ex.parts.filter((p) => !coverage.has(p));
}

/** Bis zu `max` Übungen für eine fehlende Partie – bevorzugt solche, die noch weitere fehlende Partien treffen */
export function suggestForPart(part: MusclePartId, list: readonly Exercise[], coverage: Coverage, max = 2): Exercise[] {
  return list
    .filter((e) => e.parts.includes(part))
    .map((e, i) => ({ e, i, missing: newlyCoveredParts(e, coverage).length }))
    .sort((a, b) => b.missing - a.missing || a.i - b.i)
    .slice(0, max)
    .map((x) => x.e);
}

/** Erste Muskelgruppe mit fehlender Partie (sonst die erste) – Startauswahl im Reiter */
export function firstOpenGroup(coverage: Coverage): MuscleGroupId {
  return (MUSCLE_GROUPS.find((g) => g.parts.some((p) => !coverage.has(p.id))) ?? MUSCLE_GROUPS[0]).id;
}

/** Etikett einer Partie auf der Karte; Arm-Partien in fremden Gruppen bekommen den Gruppennamen dazu */
export function partLabel(ex: Exercise, part: MusclePartId): string {
  const g = groupOfPart(part);
  const name = PART_NAMES.get(part) ?? part;
  if ((g === 'bizeps' || g === 'trizeps') && g !== groupOfPart(ex.parts[0])) return `${MUSCLE_GROUPS.find((x) => x.id === g)!.name} · ${name}`;
  return name;
}

/** Passende Trainingseinheit (Aktivitäts-ID aus core/activities.ts) zu den abgehakten Übungen */
export function strengthActivityFor(exerciseIds: readonly string[]): string {
  const groups = new Set(
    knownExerciseIds(exerciseIds)
      .flatMap((id) => EXERCISE_BY_ID.get(id)!.parts.map(groupOfPart))
      .filter((g) => g !== 'core' && g !== 'nacken'),
  );
  const only = (allowed: MuscleGroupId[]) => [...groups].every((g) => allowed.includes(g));
  if (!groups.size) return 'krafttraining';
  if (only(['bizeps', 'trizeps']) || (groups.has('bizeps') && groups.has('trizeps') && only(['bizeps', 'trizeps', 'schulter']))) return 'kraft_arme';
  if (only(['brust', 'schulter', 'trizeps'])) return 'kraft_push';
  if (only(['ruecken', 'bizeps'])) return 'kraft_pull';
  return 'kraft_oberkoerper';
}
