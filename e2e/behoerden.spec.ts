import { test, expect } from '@playwright/test';
import { screenshotPath } from './screenshot';

// Behörden und Polizeibehörden stützen sich auf die einschlägige Datenschutzgesetzgebung statt auf das
// DSG und haben deshalb einen eigenen Grundbrief (Datenauskunftsbegehren#239, #240). Die Nachfassbriefe
// für Behörden gibt es nur auf Deutsch. Typen und Organisationen stammen aus dem Datensatz.

const person = '"name":"E2E Person","date":"28.7.2025","address":"E2E Absender"';

function urlFor(fields: string) {
  return `#{"v":1,${person},${fields}}`;
}

const POLICE = 'Kantonspolizei Bern';
const AUTHORITY = 'Migrationsamt des Kantons Zürich';
const PRIVATE_ORG = 'Agrisano';

test('Polizei: Grundbrief für Behörden mit Polizei-Absatz', async ({ page }, testInfo) => {
  await page.goto(urlFor(`"step":"data_info_request","org":"${POLICE}","types":["police"]`));

  const letter = page.locator('[data-qa="letter"]');
  await expect(letter).toContainText('einschlägige Datenschutzgesetzgebung');
  await expect(letter).toContainText('in Ihrer Behörde bearbeitet werden');
  await expect(letter).toContainText('Bearbeitungszweck resp. gesetzliche Grundlage');
  await expect(letter).toContainText('Journal und in der Datenbank über Gewaltschutzmassnahmen');
  await expect(letter).toContainText('von Amtes wegen an die zuständigen Behörden weiterleiten');
  await expect(letter).not.toContainText('Datenschutz (DSG)');

  await page.screenshot({ path: screenshotPath(testInfo, '01-polizei-brief.png'), fullPage: true });
});

test('Polizei aus der Liste wählen: kein abwählbarer Dienst, Polizei-Absatz gilt immer', async ({ page }) => {
  await page.goto('');

  const searchInput = page.locator('[data-qa="org-search-input"]');
  await searchInput.click();
  await searchInput.fill('Kantonspolizei Bern');
  await page.locator('div.svelte-select-list [data-qa="org-option"]', { hasText: POLICE }).click();

  const stepUI = page.locator('div.step-ui');
  await expect(stepUI.getByRole('heading', { name: 'Welche Dienste nutzt Du?' })).toHaveCount(0);
  await expect(stepUI.locator('input[type="checkbox"]')).toHaveCount(0);

  await stepUI.locator('input#userName').fill('E2E Person');
  await stepUI.locator('textarea#userAddress').fill('E2E Strasse\n1000 E2EOrt');
  await page.locator('button', { hasText: 'Brief generieren' }).click();

  await expect(page.locator('[data-qa="letter"]')).toContainText('Gewaltschutzmassnahmen');
});

test('Gespeicherter Link ohne Typ zeigt den Polizei-Absatz', async ({ page }) => {
  await page.goto(urlFor(`"step":"data_info_request","org":"${POLICE}"`));
  await expect(page.locator('[data-qa="letter"]')).toContainText('Gewaltschutzmassnahmen');
});

test('Behörde ohne Polizei: Grundbrief ohne Polizei-Absatz', async ({ page }) => {
  await page.goto(urlFor(`"step":"data_info_request","org":"${AUTHORITY}"`));

  const letter = page.locator('[data-qa="letter"]');
  await expect(letter).toContainText('in Ihrer Behörde bearbeitet werden');
  await expect(letter).toContainText('Bearbeitungszweck resp. gesetzliche Grundlage');
  await expect(letter).not.toContainText('Gewaltschutzmassnahmen');
});

test('Privates Unternehmen behält den DSG-Brief', async ({ page }) => {
  await page.goto(urlFor(`"step":"data_info_request","org":"${PRIVATE_ORG}"`));

  const letter = page.locator('[data-qa="letter"]');
  await expect(letter).toContainText('Bundesgesetzes über den Datenschutz (DSG)');
  await expect(letter).not.toContainText('in Ihrer Behörde');
});

test('Französisch: Grundbrief für Behörden', async ({ page }) => {
  await page.goto(`#{"v":1,"langUi":"fr","langCor":"fr",${person},"step":"data_info_request","org":"Police cantonale bernoise","types":["police"]}`);

  const letter = page.locator('[data-qa="letter"]');
  await expect(letter).toContainText('au sein de la présente administration');
  await expect(letter).toContainText('Toutes les données traitées telles qu\'elles sont en votre possession');
  await expect(letter).toContainText('la base légale pour le traitement des données personnelles');
  await expect(letter).toContainText('mesures de prévention de la violence');
  await expect(letter).not.toContainText('LPD');
});

test('Ausbleibende Auskunft: Polizei erhält den Behördenbrief, Privatunternehmen den bisherigen', async ({ page }) => {
  const url = (org: string) => urlFor(`"step":"unanswered","entry":"followup","desire":"unanswered","dataInfoRequestDate":"15.1.2025","org":"${org}"`);

  await page.goto(url(POLICE));
  const letter = page.locator('[data-qa="letter"]');
  await expect(letter).toContainText('Rechtsverweigerungs- bzw. Rechtsverzögerungsbeschwerde');
  await expect(letter).toContainText('einschlägigen Datenschutzgesetzgebung');
  await expect(letter).not.toContainText('EDÖB');

  await page.goto(url(PRIVATE_ORG));
  await page.reload();
  await expect(letter).toContainText('Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB)');
  await expect(letter).not.toContainText('Rechtsverweigerungs-');
});

test('Ausbleibende Auskunft auf Französisch bleibt beim bisherigen Brief', async ({ page }) => {
  await page.goto(`#{"v":1,"langUi":"fr","langCor":"fr",${person},"step":"unanswered","entry":"followup","desire":"unanswered","dataInfoRequestDate":"15.1.2025","org":"Police cantonale bernoise"}`);

  const letter = page.locator('[data-qa="letter"]');
  await expect(letter).not.toContainText('Rechtsverweigerungs-');
  await expect(letter).not.toContainText('einschlägigen');
});

test('Unvollständige Auskunft: Konstellation 1 und 2 für Behörden', async ({ page }, testInfo) => {
  const fields = `"step":"entry","entry":"followup","desire":"incomplete_answer","org":"${POLICE}"`;
  await page.goto(urlFor(fields));

  const choice = page.locator('[data-qa="restriction-justified"]');
  await expect(choice).toBeVisible();
  // Standard ist Konstellation 2: die Einschränkung ist unbegründet
  await expect(choice.getByRole('button', { name: 'Die Einschränkung ist unbegründet' })).toHaveAttribute('aria-pressed', 'true');
  await page.screenshot({ path: screenshotPath(testInfo, '01-konstellation-auswahl.png'), fullPage: true });

  await page.goto(urlFor(`"step":"incomplete_answer","entry":"followup","desire":"incomplete_answer","org":"${POLICE}"`));
  // Ein reiner Hash-Wechsel lädt die Seite nicht neu; erst nach dem Neuladen gilt der neue Stand
  await page.reload();
  const letter = page.locator('[data-qa="letter"]');
  await expect(letter).toContainText('Angaben geliefert werden, wieso eine Auskunft eingeschränkt wurde');
  await expect(letter).toContainText('anfechtbaren Verfügung');
  await expect(letter).not.toContainText('EDÖB');

  await page.goto(urlFor(`"step":"incomplete_answer","entry":"followup","desire":"incomplete_answer","org":"${POLICE}","restrictionJustified":true`));
  await page.reload();
  await expect(letter).toContainText('Ich bitte Sie entsprechend, vollständig Auskunft zu erteilen.');
  await expect(letter).not.toContainText('Angaben geliefert werden');
  await expect(letter).toContainText('anfechtbaren Verfügung');

  await page.screenshot({ path: screenshotPath(testInfo, '02-konstellation-1.png'), fullPage: true });
});

test('Unvollständige Auskunft: keine Konstellationsauswahl bei Privaten und auf Französisch', async ({ page }) => {
  await page.goto(urlFor(`"step":"entry","entry":"followup","desire":"incomplete_answer","org":"${PRIVATE_ORG}"`));
  await expect(page.locator('div.step-ui')).toBeVisible();
  await expect(page.locator('[data-qa="restriction-justified"]')).toHaveCount(0);

  await page.goto(`#{"v":1,"langUi":"fr","langCor":"fr",${person},"step":"entry","entry":"followup","desire":"incomplete_answer","org":"Police cantonale bernoise"}`);
  await expect(page.locator('div.step-ui')).toBeVisible();
  await expect(page.locator('[data-qa="restriction-justified"]')).toHaveCount(0);

  await page.goto(`#{"v":1,"langUi":"fr","langCor":"fr",${person},"step":"incomplete_answer","entry":"followup","desire":"incomplete_answer","org":"Police cantonale bernoise"}`);
  await expect(page.locator('[data-qa="letter"]')).not.toContainText('anfechtbaren Verfügung');
});

test('Nachfassen aus dem Brief über den Typ Polizei bietet je einen Knopf pro Konstellation', async ({ page }, testInfo) => {
  await page.goto(urlFor('"step":"data_info_request","entry":"type","types":["police"]'));
  await page.locator('button', { hasText: 'Nachfassen' }).click();

  const justified = page.locator('[data-qa="incomplete-justified"]');
  const unjustified = page.locator('[data-qa="incomplete-unjustified"]');
  await expect(justified).toHaveText('Ich erhielt eine unvollständige Antwort (Einschränkung begründet)');
  await expect(unjustified).toHaveText('Ich erhielt eine unvollständige Antwort (Einschränkung unbegründet)');
  await page.screenshot({ path: screenshotPath(testInfo, '01-nachfass-knoepfe.png'), fullPage: true });

  const letter = page.locator('[data-qa="letter"]');
  await justified.click();
  await expect(letter).toContainText('Ich bitte Sie entsprechend, vollständig Auskunft zu erteilen.');
  await expect(letter).not.toContainText('Angaben geliefert werden');
  await expect(letter).toContainText('anfechtbaren Verfügung');

  // Zurück zum Brief und die andere Konstellation wählen
  await page.goto(urlFor('"step":"data_info_request","entry":"type","types":["police"]'));
  await page.reload();
  await page.locator('button', { hasText: 'Nachfassen' }).click();
  await unjustified.click();
  await expect(letter).toContainText('Angaben geliefert werden, wieso eine Auskunft eingeschränkt wurde');
  await expect(letter).toContainText('anfechtbaren Verfügung');
});

test('Nachfassen aus dem Brief: Private und Französisch haben nur den einen Knopf', async ({ page }) => {
  await page.goto(urlFor(`"step":"data_info_request","org":"${PRIVATE_ORG}"`));
  await page.locator('button', { hasText: 'Nachfassen' }).click();
  await expect(page.locator('button', { hasText: 'Ich erhielt eine unvollständige Antwort' })).toHaveCount(1);
  await expect(page.locator('[data-qa="incomplete-justified"]')).toHaveCount(0);

  await page.goto(`#{"v":1,"langUi":"de","langCor":"fr",${person},"step":"data_info_request","org":"Police cantonale bernoise","types":["police"]}`);
  await page.locator('button', { hasText: 'Nachfassen' }).click();
  await expect(page.locator('[data-qa="incomplete-justified"]')).toHaveCount(0);
});

test('Nachfassbriefe an den Nachrichtendienst bleiben unverändert', async ({ page }) => {
  // Typ und Organisation werden eingeschleust, damit der Test nicht vom Datensatzstand abhängt
  await page.route(/\/data_(de|fr)\.json$/, async route => {
    const response = await route.fetch();
    const json = await response.json();
    if (!json.types.some((type: { handle: string }) => type.handle === 'intelligence')) {
      json.types.push({ handle: 'intelligence', label: 'Nachrichtendienst', serviceLabel: 'Nachrichtendienst', paragraphs: [] });
    }
    await route.fulfill({ json });
  });

  await page.goto(urlFor('"step":"incomplete_answer","entry":"followup","desire":"incomplete_answer","types":["intelligence"],"orgAddressEntry":"E2E NDB"'));
  const letter = page.locator('[data-qa="letter"]');
  await expect(letter).toContainText('Datenauskunftsbegehren / Unvollständige Auskunft');
  await expect(page.locator('[data-qa="restriction-justified"]')).toHaveCount(0);
  await expect(letter).not.toContainText('anfechtbaren Verfügung');
  await expect(letter).toContainText('EDÖB');

  await page.goto(urlFor('"step":"unanswered","entry":"followup","desire":"unanswered","dataInfoRequestDate":"15.1.2025","types":["intelligence"],"orgAddressEntry":"E2E NDB"'));
  await page.reload();
  await expect(letter).not.toContainText('Rechtsverweigerungs-');
});

test('Löschbrief an die Polizei bleibt unverändert', async ({ page }) => {
  await page.goto(urlFor(`"step":"data_deletion","entry":"followup","desire":"data_deletion","org":"${POLICE}"`));
  await expect(page.locator('[data-qa="letter"]')).toContainText('Löschung');
});
