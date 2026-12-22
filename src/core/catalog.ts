// Grundkatalog: schreibgeschützte Richtwerte pro 100 g/ml (EU-Etikett-Logik: KH ohne Ballaststoffe).
// Wird ein Katalog-Eintrag verwendet, entsteht eine eigene Kopie in „Meine Lebensmittel“ (CLAUDE.md §3.1).
import type { BaseUnit, CatalogFood, Nutrients } from '../types';

type Per100 = [kcal: number, protein: number, carbs: number, fat: number, fiber?: number];
type Cat = CatalogFood['category'];

function c(
  id: string,
  name: string,
  category: Cat,
  v: Per100,
  aliases: string[],
  servings: [string, number][] = [],
  defaultServing?: string,
  baseUnit: BaseUnit = 'g',
): CatalogFood {
  const per100: Nutrients = { kcal: v[0], protein: v[1], carbs: v[2], fat: v[3] };
  if (v[4] !== undefined) per100.fiber = v[4];
  return { id, name, category, per100, aliases, servings: servings.map(([label, grams]) => ({ label, grams })), defaultServing, baseUnit };
}

const DRINK: [string, number][] = [['Glas', 200], ['Tasse', 150], ['Schuss', 30]];

export const CATALOG: CatalogFood[] = [
  // Eier & Milchprodukte
  c('ei', 'Ei (Hühnerei)', 'dairy', [143, 12.6, 0.7, 9.5], ['ei', 'eier', 'hühnerei', 'hühnereier', 'frühstücksei', 'gekochtes ei', 'gekochte eier', 'egg', 'eggs'], [['Stück', 60]], 'Stück'),
  c('eiklar', 'Eiklar', 'dairy', [52, 11, 0.7, 0.2], ['eiklar', 'eiweiß', 'eiweiss', 'egg white', 'flüssigeiweiß'], [['Stück', 33]]),
  c('mozzarella', 'Mozzarella', 'dairy', [240, 18, 1, 18], ['mozzarella', 'büffelmozzarella', 'mozzarella kugel'], [['Kugel', 125], ['Scheibe', 25]], 'Kugel'),
  c('mozzarella_light', 'Mozzarella light', 'dairy', [165, 19, 1, 9], ['mozzarella light', 'light mozzarella'], [['Kugel', 125]], 'Kugel'),
  c('magerquark', 'Magerquark', 'dairy', [67, 12, 4, 0.3], ['magerquark', 'quark', 'speisequark mager', 'magertopfen', 'topfen'], [['Becher', 250], ['EL', 30]], 'Becher'),
  c('skyr', 'Skyr natur', 'dairy', [63, 11, 4, 0.2], ['skyr', 'skyr natur'], [['Becher', 150]], 'Becher'),
  c('griech_joghurt', 'Griechischer Joghurt (10 %)', 'dairy', [126, 5, 4, 10], ['griechischer joghurt', 'greek yogurt', 'joghurt griechisch', 'griechischer jogurt'], [['Becher', 150], ['EL', 30]], 'Becher'),
  c('naturjoghurt', 'Naturjoghurt (3,5 %)', 'dairy', [65, 3.8, 4.6, 3.5], ['naturjoghurt', 'joghurt', 'jogurt', 'joghurt natur', 'joghurt 3,5'], [['Becher', 150], ['EL', 30]], 'Becher'),
  c('joghurt_fettarm', 'Joghurt (1,5 %)', 'dairy', [48, 4, 5, 1.5], ['joghurt 1,5', 'fettarmer joghurt', 'joghurt fettarm', 'magerjoghurt'], [['Becher', 150], ['EL', 30]], 'Becher'),
  c('milch_fettarm', 'Milch (1,5 %)', 'drinks', [47, 3.4, 4.9, 1.5], ['milch', 'fettarme milch', 'milch 1,5', 'h-milch', 'kuhmilch'], DRINK, 'Glas', 'ml'),
  c('vollmilch', 'Vollmilch (3,5 %)', 'drinks', [64, 3.3, 4.8, 3.5], ['vollmilch', 'milch 3,5'], DRINK, 'Glas', 'ml'),
  c('haferdrink', 'Haferdrink', 'drinks', [45, 0.8, 6.6, 1.5], ['haferdrink', 'hafermilch', 'oatly', 'haferdrink barista'], DRINK, 'Glas', 'ml'),
  c('sojadrink', 'Sojadrink', 'drinks', [39, 3.3, 2.5, 1.8], ['sojadrink', 'sojamilch'], DRINK, 'Glas', 'ml'),
  c('huettenkaese', 'Hüttenkäse', 'dairy', [98, 12.3, 2.6, 4.3], ['hüttenkäse', 'körniger frischkäse', 'cottage cheese'], [['Becher', 200]], 'Becher'),
  c('gouda', 'Gouda (48 %)', 'dairy', [352, 25, 0, 28], ['gouda', 'käse', 'schnittkäse', 'käsescheibe', 'emmentaler', 'bergkäse'], [['Scheibe', 25]], 'Scheibe'),
  c('butter', 'Butter', 'fats_nuts', [741, 0.7, 0.6, 82], ['butter', 'süßrahmbutter'], [['TL', 5], ['EL', 12], ['Portion', 20]], 'TL'),
  c('frischkaese', 'Frischkäse (Doppelrahm)', 'dairy', [225, 5.4, 4, 21], ['frischkäse', 'doppelrahmfrischkäse', 'philadelphia'], [['EL', 20], ['Portion', 30]], 'EL'),
  c('feta', 'Feta', 'dairy', [261, 14, 4, 21], ['feta', 'schafskäse', 'hirtenkäse'], [['Portion', 50], ['Packung', 200]], 'Portion'),
  c('parmesan', 'Parmesan', 'dairy', [401, 35, 0, 29], ['parmesan', 'grana padano', 'parmigiano'], [['EL', 10]], 'EL'),
  c('proteinpudding', 'Proteinpudding', 'dairy', [77, 10, 6, 1.5], ['proteinpudding', 'protein pudding', 'high protein pudding', 'eiweißpudding'], [['Becher', 200]], 'Becher'),

  // Fleisch & Fisch
  c('haehnchenbrust', 'Hähnchenbrust (roh)', 'meat', [108, 23.5, 0, 1.5], ['hähnchenbrust', 'hähnchen', 'hühnchen', 'hühnerbrust', 'hähnchenfilet', 'hähnchenbrustfilet', 'huhn', 'chicken', 'hühnchenbrust'], [['Stück', 150]], 'Stück'),
  c('putenbrust', 'Putenbrust (roh)', 'meat', [105, 24, 0, 1], ['putenbrust', 'pute', 'putenfilet', 'putenschnitzel', 'truthahn'], [['Stück', 150]], 'Stück'),
  c('putenaufschnitt', 'Putenbrust-Aufschnitt', 'meat', [105, 21, 1.5, 1.5], ['putenaufschnitt', 'putenbrustaufschnitt', 'geflügelaufschnitt', 'putenwurst'], [['Scheibe', 20]], 'Scheibe'),
  c('rinderhack', 'Rinderhackfleisch (20 % Fett)', 'meat', [250, 17.5, 0, 20], ['rinderhack', 'hackfleisch', 'hack', 'rinderhackfleisch', 'gehacktes', 'faschiertes'], [['Packung', 500]]),
  c('rindersteak', 'Rindersteak (Hüfte, roh)', 'meat', [116, 21.5, 0, 3.4], ['steak', 'rindersteak', 'hüftsteak', 'rumpsteak', 'rind'], [['Stück', 200]], 'Stück'),
  c('kochschinken', 'Kochschinken', 'meat', [111, 19, 1, 3.5], ['kochschinken', 'schinken', 'gekochter schinken'], [['Scheibe', 25]], 'Scheibe'),
  c('salami', 'Salami', 'meat', [380, 22, 1, 32], ['salami'], [['Scheibe', 10]], 'Scheibe'),
  c('bratwurst', 'Bratwurst', 'meat', [290, 13, 1, 26], ['bratwurst', 'rostbratwurst', 'würstchen'], [['Stück', 100]], 'Stück'),
  c('lachs', 'Lachs (roh)', 'fish', [200, 20, 0, 13], ['lachs', 'lachsfilet', 'salmon'], [['Stück', 125]], 'Stück'),
  c('thunfisch', 'Thunfisch (Dose, eigener Saft)', 'fish', [113, 26, 0, 1], ['thunfisch', 'thunfischdose', 'tuna', 'thunfisch natur'], [['Dose', 150]], 'Dose'),
  c('garnelen', 'Garnelen (roh)', 'fish', [80, 18, 0.5, 0.8], ['garnelen', 'shrimps', 'scampi', 'gambas', 'krabben'], [['Portion', 100]], 'Portion'),

  // Pflanzliche Proteine & Hülsenfrüchte
  c('tofu', 'Tofu natur', 'veggie_protein', [125, 13, 2, 7], ['tofu', 'tofu natur'], [['Packung', 200]]),
  c('linsen', 'Linsen (gekocht)', 'veggie_protein', [120, 9, 16.5, 0.4, 7.9], ['linsen', 'rote linsen', 'gekochte linsen', 'berglinsen'], [['Portion', 200]], 'Portion'),
  c('kichererbsen', 'Kichererbsen (Dose, abgetropft)', 'veggie_protein', [120, 7, 14, 2.5, 6], ['kichererbsen', 'kichererbse', 'chickpeas'], [['Dose', 240]]),
  c('kidneybohnen', 'Kidneybohnen (Dose, abgetropft)', 'veggie_protein', [95, 7, 12, 0.5, 6.5], ['kidneybohnen', 'rote bohnen', 'bohnen'], [['Dose', 250]]),

  // Getreide & Beilagen
  c('haferflocken', 'Haferflocken', 'grains', [372, 13.5, 58.7, 7, 10], ['haferflocken', 'hafer', 'oats', 'zarte haferflocken', 'kernige haferflocken'], [['Portion', 50], ['EL', 10]], 'Portion'),
  c('reis_gekocht', 'Reis (gekocht)', 'grains', [130, 2.7, 28, 0.3, 0.4], ['reis', 'gekochter reis', 'basmatireis', 'basmati', 'jasminreis', 'langkornreis'], [['Portion', 200], ['Tasse', 150]], 'Portion'),
  c('reis_roh', 'Reis (roh)', 'grains', [351, 8, 77, 0.6, 1.3], ['reis roh', 'reis ungekocht', 'roher reis', 'trockenreis'], [['Portion', 75]]),
  c('nudeln_gekocht', 'Nudeln (gekocht)', 'grains', [150, 5.5, 29, 0.9, 1.8], ['nudeln', 'pasta', 'spaghetti', 'penne', 'fusilli', 'makkaroni', 'tagliatelle', 'gekochte nudeln'], [['Portion', 250]], 'Portion'),
  c('nudeln_roh', 'Nudeln (roh)', 'grains', [359, 12.5, 71, 1.5, 3], ['nudeln roh', 'pasta roh', 'nudeln ungekocht', 'spaghetti roh'], [['Portion', 100]]),
  c('kartoffeln', 'Kartoffeln (gekocht)', 'grains', [72, 2, 15, 0.1, 1.7], ['kartoffeln', 'kartoffel', 'salzkartoffeln', 'pellkartoffeln', 'erdäpfel'], [['Stück', 120], ['Portion', 250]], 'Stück'),
  c('suesskartoffel', 'Süßkartoffel', 'grains', [86, 1.6, 18, 0.1, 3], ['süßkartoffel', 'süßkartoffeln', 'sweet potato'], [['Stück', 200]], 'Stück'),
  c('vollkornbrot', 'Vollkornbrot', 'grains', [210, 7.5, 37, 1.5, 7.5], ['vollkornbrot', 'brot', 'schwarzbrot', 'roggenbrot', 'graubrot', 'brotscheibe', 'mischbrot'], [['Scheibe', 50]], 'Scheibe'),
  c('toast', 'Toastbrot', 'grains', [265, 8, 48, 3.5, 2.5], ['toast', 'toastbrot', 'weißbrot', 'sandwichtoast'], [['Scheibe', 25]], 'Scheibe'),
  c('broetchen', 'Brötchen (Weizen)', 'grains', [270, 9, 53, 1.5, 3], ['brötchen', 'semmel', 'schrippe', 'weizenbrötchen', 'weckle', 'weck'], [['Stück', 55]], 'Stück'),
  c('vollkornbroetchen', 'Vollkornbrötchen', 'grains', [240, 9, 42, 3, 6.5], ['vollkornbrötchen', 'körnerbrötchen', 'dinkelbrötchen'], [['Stück', 60]], 'Stück'),
  c('wrap', 'Wrap (Weizentortilla)', 'grains', [310, 8.5, 51, 7.5, 3], ['wrap', 'wraps', 'tortilla', 'tortillas', 'weizentortilla'], [['Stück', 60]], 'Stück'),
  c('muesli', 'Müsli (ungezuckert)', 'grains', [370, 10, 60, 8, 8], ['müsli', 'früchtemüsli', 'basismüsli', 'bircher müsli'], [['Portion', 50]], 'Portion'),
  c('granola', 'Granola / Knuspermüsli', 'grains', [445, 9, 60, 18, 6], ['granola', 'knuspermüsli', 'crunchy müsli', 'schokomüsli'], [['Portion', 50]], 'Portion'),
  c('cornflakes', 'Cornflakes', 'grains', [378, 7, 84, 0.9, 3], ['cornflakes', 'corn flakes'], [['Portion', 30]], 'Portion'),
  c('quinoa', 'Quinoa (roh)', 'grains', [360, 14, 58, 6, 7], ['quinoa'], [['Portion', 60]]),
  c('couscous', 'Couscous (roh)', 'grains', [354, 12.8, 72, 0.6, 5], ['couscous', 'bulgur'], [['Portion', 70]]),
  c('reiswaffeln', 'Reiswaffeln', 'grains', [380, 8, 80, 2.8, 2], ['reiswaffel', 'reiswaffeln', 'reiscracker'], [['Stück', 8]], 'Stück'),
  c('knaeckebrot', 'Knäckebrot', 'grains', [330, 10, 60, 1.5, 15], ['knäckebrot', 'knäcke'], [['Scheibe', 10]], 'Scheibe'),

  // Gemüse
  c('tomate', 'Tomate', 'vegetables', [18, 0.9, 2.6, 0.2, 1.2], ['tomate', 'tomaten', 'cherrytomaten', 'cocktailtomaten', 'rispentomaten'], [['Stück', 100]], 'Stück'),
  c('gurke', 'Gurke', 'vegetables', [12, 0.6, 1.8, 0.1, 0.5], ['gurke', 'gurken', 'salatgurke', 'snackgurken'], [['Stück', 400]], 'Stück'),
  c('paprika', 'Paprika', 'vegetables', [31, 1, 4.8, 0.3, 2], ['paprika', 'paprikaschote', 'rote paprika', 'gelbe paprika', 'grüne paprika'], [['Stück', 160]], 'Stück'),
  c('brokkoli', 'Brokkoli', 'vegetables', [35, 3, 2.7, 0.4, 3], ['brokkoli', 'broccoli'], [['Portion', 200]], 'Portion'),
  c('spinat', 'Spinat', 'vegetables', [23, 2.7, 0.6, 0.4, 2.6], ['spinat', 'blattspinat', 'babyspinat'], [['Portion', 100]], 'Portion'),
  c('karotte', 'Karotte', 'vegetables', [39, 0.9, 7, 0.2, 2.8], ['karotte', 'karotten', 'möhre', 'möhren', 'mohrrübe', 'rüebli'], [['Stück', 80]], 'Stück'),
  c('zwiebel', 'Zwiebel', 'vegetables', [33, 1.2, 5.5, 0.2, 1.8], ['zwiebel', 'zwiebeln', 'rote zwiebel'], [['Stück', 80]], 'Stück'),
  c('salat', 'Blattsalat', 'vegetables', [15, 1.2, 1.6, 0.2, 1.5], ['salat', 'blattsalat', 'eisbergsalat', 'kopfsalat', 'rucola', 'feldsalat', 'römersalat', 'salatmix'], [['Portion', 50], ['Schale', 100]], 'Portion'),
  c('champignons', 'Champignons', 'vegetables', [22, 3, 0.3, 0.3, 2], ['champignons', 'champignon', 'pilze'], [['Portion', 150]], 'Portion'),
  c('zucchini', 'Zucchini', 'vegetables', [19, 1.6, 2.1, 0.4, 1.1], ['zucchini', 'zucchinis'], [['Stück', 250]], 'Stück'),
  c('mais', 'Mais (Dose, abgetropft)', 'vegetables', [85, 2.9, 15, 1.2, 2.5], ['mais', 'maiskörner', 'zuckermais'], [['Dose', 140], ['EL', 20]]),
  c('passierte_tomaten', 'Passierte Tomaten', 'vegetables', [30, 1.4, 5, 0.2, 1], ['passierte tomaten', 'tomatensauce', 'tomatensoße', 'stückige tomaten', 'pastasauce'], [['Portion', 125], ['Packung', 500]], 'Portion'),
  c('gemuese_tk', 'Gemüsemischung (TK)', 'vegetables', [40, 2.5, 5, 0.4, 3], ['gemüse', 'gemüsemischung', 'tk gemüse', 'mischgemüse', 'pfannengemüse', 'wokgemüse'], [['Portion', 200]], 'Portion'),
  c('avocado', 'Avocado', 'fruit', [160, 2, 2, 15, 6.7], ['avocado', 'avocados', 'avo'], [['Stück', 140]], 'Stück'),

  // Obst
  c('banane', 'Banane', 'fruit', [93, 1.1, 20, 0.2, 1.8], ['banane', 'bananen'], [['Stück', 120]], 'Stück'),
  c('apfel', 'Apfel', 'fruit', [54, 0.3, 11.4, 0.2, 2], ['apfel', 'äpfel'], [['Stück', 150]], 'Stück'),
  c('birne', 'Birne', 'fruit', [57, 0.5, 12.4, 0.3, 3], ['birne', 'birnen'], [['Stück', 160]], 'Stück'),
  c('orange', 'Orange', 'fruit', [47, 1, 9, 0.2, 2], ['orange', 'orangen', 'apfelsine'], [['Stück', 150]], 'Stück'),
  c('mandarine', 'Mandarine / Clementine', 'fruit', [47, 0.8, 10, 0.3, 1.7], ['mandarine', 'mandarinen', 'clementine', 'clementinen'], [['Stück', 70]], 'Stück'),
  c('kiwi', 'Kiwi', 'fruit', [51, 1, 9.1, 0.6, 3], ['kiwi', 'kiwis'], [['Stück', 75]], 'Stück'),
  c('heidelbeeren', 'Heidelbeeren', 'fruit', [45, 0.6, 7.4, 0.6, 4.9], ['heidelbeeren', 'blaubeeren', 'blueberries'], [['Handvoll', 60], ['Schale', 125]], 'Handvoll'),
  c('erdbeeren', 'Erdbeeren', 'fruit', [32, 0.7, 5.5, 0.4, 2], ['erdbeeren', 'erdbeere'], [['Handvoll', 80], ['Schale', 250]], 'Handvoll'),
  c('beeren_tk', 'Beerenmischung (TK)', 'fruit', [40, 1, 6.5, 0.4, 4], ['beeren', 'beerenmischung', 'tk beeren', 'himbeeren', 'beerenmix', 'waldbeeren'], [['Handvoll', 60], ['Portion', 100]], 'Handvoll'),
  c('trauben', 'Weintrauben', 'fruit', [70, 0.7, 16, 0.2, 1.5], ['trauben', 'weintrauben', 'weintraube'], [['Handvoll', 80]], 'Handvoll'),

  // Fette, Nüsse, Saucen
  c('olivenoel', 'Olivenöl', 'fats_nuts', [900, 0, 0, 100], ['olivenöl', 'öl', 'speiseöl', 'bratöl'], [['EL', 10], ['TL', 4]], 'EL'),
  c('rapsoel', 'Rapsöl', 'fats_nuts', [900, 0, 0, 100], ['rapsöl', 'sonnenblumenöl', 'pflanzenöl'], [['EL', 10], ['TL', 4]], 'EL'),
  c('erdnussbutter', 'Erdnussbutter', 'fats_nuts', [610, 25, 12, 50, 7], ['erdnussbutter', 'erdnussmus', 'erdnusscreme', 'peanut butter'], [['EL', 15], ['TL', 7]], 'EL'),
  c('mandeln', 'Mandeln', 'fats_nuts', [600, 21, 5.7, 52, 12], ['mandeln', 'mandel', 'almonds'], [['Handvoll', 30], ['Stück', 1.2]]),
  c('walnuesse', 'Walnüsse', 'fats_nuts', [686, 15, 7, 65, 6.7], ['walnüsse', 'walnuss', 'walnusskerne'], [['Handvoll', 30], ['Stück', 5]]),
  c('cashews', 'Cashewkerne', 'fats_nuts', [590, 18, 26, 46, 3], ['cashews', 'cashewkerne', 'cashew', 'cashewnüsse'], [['Handvoll', 30], ['Stück', 1.5]]),
  c('nussmix', 'Nussmischung', 'fats_nuts', [620, 18, 12, 54, 7], ['nüsse', 'nussmix', 'nussmischung'], [['Handvoll', 30]], 'Handvoll'),
  c('chiasamen', 'Chiasamen', 'fats_nuts', [430, 17, 2, 31, 34], ['chia', 'chiasamen', 'chia samen'], [['EL', 12]], 'EL'),
  c('leinsamen', 'Leinsamen', 'fats_nuts', [450, 24, 1.6, 31, 35], ['leinsamen', 'geschrotete leinsamen'], [['EL', 10]], 'EL'),
  c('hummus', 'Hummus', 'fats_nuts', [275, 7, 12, 21, 6], ['hummus', 'humus'], [['EL', 20], ['Portion', 50]], 'EL'),
  c('pesto', 'Pesto (grün)', 'fats_nuts', [450, 5, 6, 45, 2], ['pesto', 'basilikumpesto', 'pesto genovese'], [['EL', 15]], 'EL'),
  c('mayonnaise', 'Mayonnaise', 'fats_nuts', [680, 1, 3, 74], ['mayo', 'mayonnaise', 'majo'], [['EL', 15], ['TL', 5]], 'EL'),
  c('ketchup', 'Ketchup', 'other', [100, 1.2, 23, 0.1], ['ketchup', 'tomatenketchup'], [['EL', 15], ['TL', 5]], 'EL'),

  // Süßes & Snacks
  c('honig', 'Honig', 'sweets', [320, 0.4, 80, 0], ['honig'], [['TL', 8], ['EL', 20]], 'TL'),
  c('zucker', 'Zucker', 'sweets', [400, 0, 100, 0], ['zucker', 'rohrzucker'], [['TL', 4], ['EL', 12], ['Stück', 3]], 'TL'),
  c('marmelade', 'Marmelade / Konfitüre', 'sweets', [245, 0.3, 60, 0.1], ['marmelade', 'konfitüre', 'fruchtaufstrich', 'gelee'], [['TL', 10], ['EL', 20]], 'TL'),
  c('nussnougat', 'Nuss-Nougat-Creme', 'sweets', [539, 6.3, 57.5, 30.9], ['nutella', 'nuss nougat creme', 'nougatcreme', 'schokocreme', 'schokoaufstrich'], [['TL', 7], ['EL', 15]], 'TL'),
  c('zartbitter', 'Zartbitterschokolade (70 %)', 'sweets', [550, 9, 34, 42], ['zartbitterschokolade', 'dunkle schokolade', 'bitterschokolade', 'zartbitter'], [['Stück', 5], ['Riegel', 20], ['Tafel', 100]], 'Stück'),
  c('vollmilchschokolade', 'Vollmilchschokolade', 'sweets', [535, 7, 57, 30], ['schokolade', 'vollmilchschokolade', 'milchschokolade', 'schoki'], [['Stück', 5], ['Riegel', 20], ['Tafel', 100]], 'Stück'),
  c('fruchtgummi', 'Fruchtgummi', 'sweets', [343, 6.9, 77, 0.5], ['gummibärchen', 'gummibären', 'fruchtgummi', 'weingummi', 'haribo'], [['Handvoll', 25], ['Tüte', 200]], 'Handvoll'),
  c('chips', 'Kartoffelchips', 'sweets', [536, 6, 50, 34, 4], ['chips', 'kartoffelchips', 'crisps'], [['Handvoll', 25], ['Tüte', 175]], 'Handvoll'),
  c('kekse', 'Butterkekse', 'sweets', [450, 7.5, 72, 13, 2.5], ['kekse', 'keks', 'butterkekse', 'cookies'], [['Stück', 6]], 'Stück'),
  c('speiseeis', 'Speiseeis (Milcheis)', 'sweets', [200, 3.5, 24, 10], ['eis', 'eiscreme', 'speiseeis', 'eiskugel', 'milcheis'], [['Kugel', 60]], 'Kugel'),

  // Gerichte & Fast Food
  c('pizza', 'Pizza Margherita (TK)', 'meals', [245, 10, 30, 9, 2], ['pizza', 'pizza margherita', 'tiefkühlpizza', 'tk pizza', 'margherita'], [['Pizza', 350], ['Stück', 90]], 'Pizza'),
  c('doener', 'Döner Kebab', 'meals', [215, 11, 21, 9.5, 1.5], ['döner', 'döner kebab', 'kebab', 'dürüm'], [['Stück', 400]], 'Stück'),
  c('pommes', 'Pommes frites', 'meals', [290, 3.4, 36, 14.5, 3], ['pommes', 'pommes frites', 'fritten', 'fries'], [['Portion', 150]], 'Portion'),
  c('burger', 'Cheeseburger', 'meals', [263, 13, 28, 11, 1.5], ['cheeseburger', 'burger', 'hamburger'], [['Stück', 120]], 'Stück'),
  c('sushi', 'Sushi (Maki/Nigiri)', 'meals', [150, 6, 27, 2, 0.5], ['sushi', 'maki', 'nigiri'], [['Stück', 30]], 'Stück'),
  c('lasagne', 'Lasagne', 'meals', [150, 8, 13, 7, 1], ['lasagne', 'lasagna'], [['Portion', 350]], 'Portion'),

  // Getränke
  c('bier', 'Bier (Pils)', 'drinks', [42, 0.5, 3, 0], ['bier', 'pils', 'helles', 'weizen', 'weißbier', 'weizenbier'], [['Flasche', 500], ['Glas', 300], ['Dose', 500]], 'Flasche', 'ml'),
  c('wein', 'Wein', 'drinks', [83, 0.1, 2.6, 0], ['wein', 'rotwein', 'weißwein', 'rosé', 'rose'], [['Glas', 200]], 'Glas', 'ml'),
  c('cola', 'Cola / Limonade', 'drinks', [42, 0, 10.6, 0], ['cola', 'coca cola', 'coke', 'limo', 'limonade', 'fanta', 'sprite'], [['Glas', 250], ['Dose', 330], ['Flasche', 500]], 'Glas', 'ml'),
  c('cola_zero', 'Cola Zero / Light', 'drinks', [0.3, 0, 0, 0], ['cola zero', 'coke zero', 'cola light', 'pepsi max', 'zero'], [['Glas', 250], ['Dose', 330], ['Flasche', 500]], 'Glas', 'ml'),
  c('orangensaft', 'Orangensaft', 'drinks', [43, 0.7, 9, 0.2], ['orangensaft', 'o-saft', 'saft', 'apfelsaft', 'multivitaminsaft'], [['Glas', 200]], 'Glas', 'ml'),
  c('kaffee', 'Kaffee (schwarz)', 'drinks', [2, 0.2, 0.3, 0], ['kaffee', 'espresso', 'americano', 'filterkaffee', 'schwarzer kaffee'], [['Tasse', 150]], 'Tasse', 'ml'),
  c('cappuccino', 'Cappuccino / Milchkaffee', 'drinks', [38, 2, 3, 2], ['cappuccino', 'latte macchiato', 'milchkaffee', 'latte', 'flat white', 'cafe latte'], [['Tasse', 200], ['Becher', 300]], 'Tasse', 'ml'),
  c('tee', 'Tee (ungesüßt)', 'drinks', [1, 0, 0.2, 0], ['tee', 'grüner tee', 'schwarzer tee', 'kräutertee', 'früchtetee'], [['Tasse', 250]], 'Tasse', 'ml'),
  c('wasser', 'Wasser', 'drinks', [0, 0, 0, 0], ['wasser', 'mineralwasser', 'sprudel', 'leitungswasser', 'sprudelwasser'], [['Glas', 250], ['Flasche', 500]], 'Glas', 'ml'),

  // Supplements
  c('whey', 'Whey Protein (Pulver)', 'supplements', [380, 76, 6, 5.5], ['whey', 'proteinpulver', 'eiweißpulver', 'proteinshake', 'protein shake', 'eiweißshake', 'whey protein', 'protein'], [['Scoop', 30]], 'Scoop'),
  c('proteinriegel', 'Proteinriegel', 'supplements', [350, 33, 28, 11, 5], ['proteinriegel', 'protein riegel', 'eiweißriegel', 'protein bar'], [['Riegel', 60]], 'Riegel'),
];

const catalogById = new Map(CATALOG.map((f) => [f.id, f]));

export function getCatalogFood(id: string): CatalogFood | undefined {
  return catalogById.get(id);
}
