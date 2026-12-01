import { test, expect } from '@playwright/test';
import { screenshotPath } from './screenshot';

const baseUrl = '#{"v":1,"step":"data_info_request","name":"E2E Person","date":"28.7.2025","orgAddressEntry":"E2E Empfänger","address":"E2E Absender"}';
const printUrl = '#{"v":1,"step":"print","name":"E2E Person","date":"28.7.2025","orgAddressEntry":"E2E Empfänger","address":"E2E Absender"}';

test('Nachfassen Button erscheint bei direktem URL-Aufruf mit step=print', async ({ page }, testInfo) => {
  await page.goto(printUrl);

  const nachfassenButton = page.locator('button', { hasText: 'Nachfassen' });
  await expect(nachfassenButton).toBeVisible();

  await page.screenshot({ path: screenshotPath(testInfo, '01-nachfassen-button-print-url.png'), fullPage: true });
});

test('Nachfassen bei ausbleibender Antwort', async ({ page }, testInfo) => {
  await page.goto(baseUrl);

  await page.screenshot({ path: screenshotPath(testInfo, '01-brief-ansicht.png'), fullPage: true });

  // Nachfassen und erhielt keine Antwort auswählen
  const nachfassenButton = page.locator('button', { hasText: 'Nachfassen' });
  await nachfassenButton.click();

  await page.screenshot({ path: screenshotPath(testInfo, '02-nachfassen-auswahl.png'), fullPage: true });

  // Die Nachfassen-Auswahl darf nicht die Option für das ursprüngliche Auskunftsbegehren zeigen
  const briefAuskunftsbegehrenButton = page.locator('button', { hasText: 'Brief Auskunftsbegehren' });
  await expect(briefAuskunftsbegehrenButton).toHaveCount(0);

  const keineAntwortButton = page.locator('button', { hasText: 'Ich erhielt keine Antwort' });
  await keineAntwortButton.click();

  // Prüfen, dass es sich um die Vorlage ausbleibende Auskunft handelt
  const letterSection = await page.locator('[data-qa="letter"]');
  const sectionText = await letterSection.textContent();
  expect(sectionText).toContain('Datenauskunftsbegehren / Ausbleibende Auskunft');
  expect(sectionText).toContain('E2E Person');
  expect(sectionText).toContain('E2E Absender');
  expect(sectionText).toContain('E2E Empfänger');
  expect(sectionText).toContain('28.7.2025');

  await page.screenshot({ path: screenshotPath(testInfo, '03-brief-ausbleibende-auskunft.png'), fullPage: true });
  // Datum-Platzhalter für das ursprüngliche Begehren
  expect(sectionText).toContain('TT.MM.JJJJ');
});

test('Nachfassen bei ausbleibender Antwort mit Datum im URL', async ({ page }) => {
  const url = '#{"v":1,"step":"unanswered","entry":"followup","desire":"unanswered","name":"E2E Person","date":"28.7.2025","dataInfoRequestDate":"15.1.2025","orgAddressEntry":"E2E Empfänger","address":"E2E Absender"}';
  await page.goto(url);

  const letterSection = await page.locator('[data-qa="letter"]');
  const sectionText = await letterSection.textContent();
  expect(sectionText).toContain('15.1.2025');
});

test('Nachfassen unvollständige Antwort', async ({ page }, testInfo) => {
  await page.goto(baseUrl);

  // Nachfassen und unvollständige Antwort auswählen
  const nachfassenButton = page.locator('button', { hasText: 'Nachfassen' });
  await nachfassenButton.click();
  // Neuere Datensätze beschriften den Knopf mit "Ich erhielt eine unvollständige Antwort"
  const keineAntwortButton = page.locator('button', { hasText: /Ich erhielt (eine )?unvollständige Antwort/ });
  await keineAntwortButton.click();

  // Prüfen, dass es sich um die Vorlage unvollständige Antwort handelt
  const letterSection = await page.locator('[data-qa="letter"]');
  const sectionText = await letterSection.textContent();
  expect(sectionText).toContain('Datenauskunftsbegehren / Unvollständige Auskunft');
  expect(sectionText).toContain('Ich gehe davon aus, dass insbesondere folgende Informationen fehlen');
  expect(sectionText).toContain('E2E Person');
  expect(sectionText).toContain('E2E Absender');
  expect(sectionText).toContain('E2E Empfänger');
  expect(sectionText).toContain('28.7.2025');

  await page.screenshot({ path: screenshotPath(testInfo, '01-brief-unvollstaendige-antwort.png'), fullPage: true });
  // Beide Datums-Platzhalter (Begehren + Antwort) müssen erscheinen
  expect(sectionText?.match(/TT\.MM\.JJJJ/g)?.length).toBeGreaterThanOrEqual(2);
});

// Rechtsverweise und Datumsangaben dürfen nicht umbrechen: Abkürzung, Nummer
// bzw. Tag, Monat und Jahr sind mit geschützten Leerzeichen (U+00A0) verbunden.
const NBSP = '\u00A0';

test('Rechtsverweise und Datum bleiben dank geschützter Leerzeichen am Stück', async ({ page }) => {
  const followUpUrl = (desire: string) =>
    `#{"v":1,"step":"${desire}","entry":"followup","desire":"${desire}","name":"E2E Person","date":"28.7.2025","orgAddressEntry":"E2E Empfänger","address":"E2E Absender"}`;

  for (const desire of ['unanswered', 'incomplete_answer']) {
    await page.goto(followUpUrl(desire));
    const letterText = await page.locator('[data-qa="letter"]').textContent();

    expect(letterText).toContain(`31.${NBSP}August${NBSP}2022`);
    expect(letterText).not.toContain('31. August 2022');

    expect(letterText).toContain(`Art.${NBSP}18 der Verordnung`);
    expect(letterText).not.toContain('Art. 18 der Verordnung');

    expect(letterText).toContain(`Art.${NBSP}60${NBSP}DSG`);
    expect(letterText).not.toContain('Art. 60 DSG');
  }
});

test('Nachfassen Daten korrigieren lassen', async ({ page }, testInfo) => {
  await page.goto(baseUrl);

  // Nachfassen und Daten korrigieren auswählen
  const nachfassenButton = page.locator('button', { hasText: 'Nachfassen' });
  await nachfassenButton.click();
  const keineAntwortButton = page.locator('button', { hasText: 'Ich möchte Daten korrigieren lassen' });
  await keineAntwortButton.click();

  // Prüfen, dass es sich um die Vorlage Daten korrigieren handelt
  const letterSection = await page.locator('[data-qa="letter"]');
  const sectionText = await letterSection.textContent();
  expect(sectionText).toContain('Datenauskunftsbegehren / Berichtigung');
  expect(sectionText).toContain('Aufgrund Ihrer Auskunft stellte ich fest, dass von Ihnen bearbeitete Personendaten unrichtig sind.');
  expect(sectionText).toContain('E2E Person');
  expect(sectionText).toContain('E2E Absender');
  expect(sectionText).toContain('E2E Empfänger');
  expect(sectionText).toContain('28.7.2025');

  await page.screenshot({ path: screenshotPath(testInfo, '01-brief-daten-korrigieren.png'), fullPage: true });
  // Datums-Platzhalter für das Antwort-Datum
  expect(sectionText).toContain('TT.MM.JJJJ');
});

test('Nachfassen Daten löschen lassen', async ({ page }, testInfo) => {
  await page.goto(baseUrl);

  // Nachfassen und Daten löschen
  const nachfassenButton = page.locator('button', { hasText: 'Nachfassen' });
  await nachfassenButton.click();
  const keineAntwortButton = page.locator('button', { hasText: 'Ich möchte Daten löschen lassen' });
  await keineAntwortButton.click();

  // Prüfen, dass es sich um die Vorlage Daten löschen handelt
  const letterSection = await page.locator('[data-qa="letter"]');
  const sectionText = await letterSection.textContent();
  expect(sectionText).toContain('Datenauskunftsbegehren / Löschung');
  expect(sectionText).toContain('Aufgrund Ihrer Auskunft ersuche ich Sie, folgende Personendaten zu löschen:');
  expect(sectionText).toContain('E2E Person');
  expect(sectionText).toContain('E2E Absender');
  expect(sectionText).toContain('E2E Empfänger');
  expect(sectionText).toContain('28.7.2025');

  await page.screenshot({ path: screenshotPath(testInfo, '01-brief-daten-loeschen.png'), fullPage: true });
  // Datums-Platzhalter für das Antwort-Datum
  expect(sectionText).toContain('TT.MM.JJJJ');
});

test('Nachfassen bietet Datenaushändigung nicht mehr an', async ({ page }) => {
  await page.goto(baseUrl);

  // Nachfassen öffnen
  const nachfassenButton = page.locator('button', { hasText: 'Nachfassen' });
  await nachfassenButton.click();

  // Der Herausgabe-Wunsch darf nicht mehr auswählbar sein
  const herausgabeButton = page.locator('button', { hasText: 'Ich möchte Daten ausgehändigt bekommen' });
  await expect(herausgabeButton).toHaveCount(0);

  // Direkter URL-Aufruf mit desire=data_handover darf keinen Brief erzeugen
  const url = '#{"v":1,"step":"data_handover","entry":"followup","desire":"data_handover","name":"E2E Person","date":"28.7.2025","dataInfoResponseDate":"3.3.2025","orgAddressEntry":"E2E Empfänger","address":"E2E Absender"}';
  await page.goto(url);
  await expect(page.locator('[data-qa="letter"]')).toHaveCount(0);
});

test('Vorausgewählte Organisation aus URL wird in der Auswahl angezeigt', async ({ page }, testInfo) => {
  const url = '#{"v":1,"entry":"followup","desire":"unanswered","step":"entry","name":"E2E Person","address":"E2E Absender","org":"Agrisano","date":"9.6.2026"}';
  await page.goto(url);

  // Die in der URL gewählte Organisation muss in der svelte-select Auswahl sichtbar sein
  const selectedItem = page.locator('.org-selection .selected-item');
  await expect(selectedItem).toHaveText('Agrisano');

  await page.screenshot({ path: screenshotPath(testInfo, '01-org-aus-url-vorausgewaehlt.png'), fullPage: true });
});

test('Unbekannte Organisation aus URL wird zurückgesetzt und meldet einen Fehler', async ({ page }, testInfo) => {
  const url = '#{"v":1,"entry":"followup","desire":"unanswered","step":"entry","name":"E2E Person","address":"E2E Absender","org":"NichtExistierendeOrg12345"}';
  await page.goto(url);

  // Die Fehlermeldung zur zurückgesetzten Organisation muss erscheinen
  const messages = page.locator('.messages');
  await expect(messages).toContainText('Die Organisation NichtExistierendeOrg12345 ist nicht (mehr) im Datensatz vorhanden. Deine Eingabe wurde zurückgesetzt.');

  // Die Organisationsauswahl darf keine vorausgewählte Organisation anzeigen
  await expect(page.locator('.org-selection .selected-item')).toHaveCount(0);

  await page.screenshot({ path: screenshotPath(testInfo, '01-unbekannte-org-zurueckgesetzt.png'), fullPage: true });
});

test('Hinweis erscheint, wenn die gewählte Organisation aus der Liste entfernt wurde', async ({ page }, testInfo) => {
  // MS Direct AG hat im Datensatz einen "removed"-Eintrag (05.06.2021). Mit
  // step=data_info_request bleibt die Organisation erhalten (Validierung greift
  // nicht), sodass der Entfernungs-Hinweis angezeigt wird.
  const url = '#{"v":1,"step":"data_info_request","name":"E2E Person","date":"28.7.2025","orgAddressEntry":"E2E Empfänger","address":"E2E Absender","org":"MS Direct AG"}';
  await page.goto(url);

  const messages = page.locator('.messages');
  await expect(messages).toContainText('Die Organisation MS Direct AG wurde am 05.06.2021 aus der Liste entfernt. Die MS Direct AG pflegt keine eigenen Datenbestände.');

  await page.screenshot({ path: screenshotPath(testInfo, '01-org-aus-liste-entfernt.png'), fullPage: true });
});

test('Fehlermeldung zur unbekannten Organisation wird übersetzt (FR)', async ({ page }) => {
  const url = '#{"v":1,"langUi":"fr","entry":"followup","desire":"unanswered","step":"entry","name":"E2E Person","address":"E2E Absender","org":"NichtExistierendeOrg12345"}';
  await page.goto(url);

  const messages = page.locator('.messages');
  await expect(messages).toContainText("L'organisation NichtExistierendeOrg12345 ne fait plus partie du jeu de données. Votre saisie a été réinitialisée.");
});

test('Französische Nachfassbriefe verweisen auf die OPDo', async ({ page }) => {
  const followUpUrl = (desire: string) =>
    `#{"v":1,"langUi":"fr","langCor":"fr","step":"${desire}","entry":"followup","desire":"${desire}","name":"E2E Person","date":"28.7.2025","orgAddressEntry":"E2E Empfänger","address":"E2E Absender"}`;

  for (const desire of ['unanswered', 'incomplete_answer']) {
    await page.goto(followUpUrl(desire));
    const letter = page.locator('[data-qa="letter"]');

    await expect(letter).toContainText(/art\.\s18\sOPDo/);
    await expect(letter).not.toContainText('oLPD');
    await expect(letter).not.toContainText('donnnées');
  }
});
