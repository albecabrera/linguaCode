import assert from 'node:assert/strict';
import { missions, teacherNotes, sources } from '../pages/mission-fitness/content.mjs';

assert.equal(missions.length, 6, 'Es müssen sechs Missionen vorliegen.');
assert.deepEqual(missions.map(({ id }) => id), ['nutrition', 'energy', 'fitness', 'sports-kitchen', 'regeneration', 'myths']);
assert.deepEqual(missions.map(({ title }) => title), [
  'Mission 1 – Das Ernährungslabor',
  'Mission 2 – Die Energiezentrale',
  'Mission 3 – Das Fitnesslabor',
  'Mission 4 – Die Sportlerküche',
  'Mission 5 – Die Regenerationskammer',
  'Mission 6 – Der Raum der Fitnessmythen'
]);
assert.deepEqual(missions.map(({ minutes }) => minutes), [5, 6, 7, 6, 6, 5]);
assert.equal(missions.reduce((total, { minutes }) => total + minutes, 0), 35);

for (const mission of missions) {
  assert.ok(mission.title && mission.description && Number.isInteger(mission.minutes));
  assert.equal(mission.hints.length, 2);
  assert.ok(mission.hints.every((hint) => typeof hint === 'string' && hint.length > 20));
  assert.ok(mission.scientificFeedback.length > 40);
  assert.ok(mission.activities.length > 0);
  for (const activity of mission.activities) {
    assert.ok(['sort', 'choice', 'simulation', 'controls', 'timeline', 'plan', 'meal-builder', 'flexible-daily-plan', 'breathing', 'myth'].includes(activity.type));
    assert.ok(activity.prompt.length > 20);
    if (activity.options) assert.ok(activity.options.length >= 2);
  }
}

const allText = JSON.stringify(missions);
for (const term of ['Kohlenhydrat', 'Protein', 'ATP', 'gleichzeitig', 'Superkompensation', 'Pre-Workout', 'Post-Workout', 'Regeneration', 'Belastungsintensität', 'Belastungsdauer']) {
  assert.match(allText, new RegExp(term, 'i'), `Fehlender Lerninhalt: ${term}`);
}
assert.match(allText, /vereinfach(tes|te).*Modell/i);
assert.match(allText, /interaktiver Energiegenerator/i);
assert.match(allText, /freiwillig.*keinen Einfluss auf den Spielerfolg|keinen Einfluss auf den Spielerfolg.*freiwillig/i);
assert.match(teacherNotes, /WHO.*Erwachsene|Erwachsene.*WHO/i);
assert.match(teacherNotes, /17.?19|Jugendliche|Altersgruppe/i);
assert.doesNotMatch(teacherNotes, /Probedurchlauf.*35 Minuten|35-Minuten.*Probedurchlauf/i);
assert.ok(allText.includes('WHO') || teacherNotes.includes('WHO'));
assert.ok(sources.some((source) => /DGE.*Kohlenhydrat/i.test(source)));
assert.ok(sources.some((source) => /DGE.*Protein/i.test(source)));
assert.ok(sources.some((source) => /DGE.*Flüssigkeit|DGE.*Trinken/i.test(source)));
assert.ok(sources.some((source) => /WHO.*physical activity/i.test(source)));

const nutrition = missions.find(({ id }) => id === 'nutrition');
assert.equal(nutrition.nutrientClasses.length, 7);
assert.deepEqual(nutrition.nutrientClasses.map(({ name }) => name), ['Kohlenhydrate', 'Proteine', 'Fette', 'Vitamine', 'Mineralstoffe', 'Wasser', 'Ballaststoffe']);
assert.ok(nutrition.nutrientClasses.every(({ function: nutrientFunction }) => nutrientFunction.length > 20));
assert.ok(nutrition.activities.some(({ type }) => type === 'choice' && nutrition.activities.find(({ type: activityType }) => activityType === 'choice').rationale));

const energy = missions.find(({ id }) => id === 'energy');
const scenarios = energy.activities.find(({ type }) => type === 'simulation').scenarios;
assert.deepEqual(scenarios.map(({ name }) => name), ['30-Meter-Sprint', '400-Meter-Lauf', '30-minütiger Dauerlauf', 'Hochintensive Dance-HIIT-Intervalle', '90-minütige Radtour']);
assert.ok(energy.activities.find(({ type }) => type === 'controls').controls.some(({ id }) => id === 'intensity'));
assert.ok(energy.activities.find(({ type }) => type === 'controls').controls.some(({ id }) => id === 'duration'));
assert.equal(energy.activities.filter(({ type }) => type === 'choice').length, 2);

const fitness = missions.find(({ id }) => id === 'fitness');
assert.ok(fitness.trainingPrinciples?.length >= 4);
assert.ok(fitness.activities.some(({ type }) => type === 'plan' && fitness.activities.find(({ type: activityType }) => activityType === 'plan').cards.length >= 5));
assert.match(JSON.stringify(fitness), /Superkompensation/i);

const kitchen = missions.find(({ id }) => id === 'sports-kitchen');
assert.ok(kitchen.activities.some(({ type }) => type === 'meal-builder' && kitchen.activities.find(({ type: activityType }) => activityType === 'meal-builder').ingredients.length >= 6));
assert.ok(kitchen.activities.some(({ type }) => type === 'myth' && /Proteinshake/i.test(JSON.stringify(kitchen))));
assert.ok(kitchen.activities.find(({ type }) => type === 'meal-builder').validCombinations.length >= 2);

const regeneration = missions.find(({ id }) => id === 'regeneration');
assert.match(JSON.stringify(regeneration), /fiktive Schülerin.*fünf Stunden.*schulischen Stress.*fast täglich intensiv/i);
assert.ok(regeneration.shortTermActions?.length >= 2 && regeneration.longTermActions?.length >= 2);
assert.ok(regeneration.activities.some(({ type }) => type === 'flexible-daily-plan'));

const myths = missions.find(({ id }) => id === 'myths');
assert.equal(myths.activities.length, 6, 'Die Mythensammlung braucht sechs Aussagen.');
assert.deepEqual(new Set(myths.activities.map(({ classification }) => classification)), new Set(['Wissenschaftlich zutreffend', 'Wissenschaftlich nicht zutreffend', 'Nur unter bestimmten Bedingungen zutreffend']));
assert.ok(myths.activities.every((activity) => activity.type === 'myth' && activity.rationale.length > 50));
const simulation = energy.activities.find(({ type }) => type === 'simulation');
assert.ok(simulation.modelCaveat?.length > 40);
assert.ok(teacherNotes.length > 100);
console.log(`OK: ${missions.length} Missionen, ${myths.activities.length} Mythen und prüfbare Aktivitätsdaten validiert.`);
