import { test, expect, Page } from '@playwright/test';
import { screenshotPath } from './screenshot';

// Ein Datenauskunftsbegehren an den Nachrichtendienst des Bundes stützt sich auf Art. 63 NDG
// statt auf das DSG und hat deshalb einen eigenen Grundbrief. Ausgelöst wird er über den
// Geschäftsbereich "intelligence" (Datenauskunftsbegehren-Data#119). Damit die Tests nicht vom
// heruntergeladenen Stand des Datensatzes abhängen, werden Typ und Organisation eingeschleust.

const NBSP = ' ';

const intelligence = {
  de: { label: 'Nachrichtendienst', org: 'Nachrichtendienst des Bundes NDB' },
  fr: { label: 'Service de renseignement', org: 'Service de renseignement de la Confédération SRC' },
};

async function addIntelligenceToDataset(page: Page) {
  await page.route(/\/data_(de|fr)\.json$/, async route => {
    const lang = route.request().url().endsWith('data_fr.json') ? 'fr' : 'de';
    const response = await route.fetch();
    const json = await response.json();
    json.types.push({
      handle: 'intelligence',
      label: intelligence[lang].label,
      serviceLabel: intelligence[lang].label,
      paragraphs: [],
    });
    json.orgs.push({
      name: intelligence[lang].org,
      address: 'Nachrichtendienst des Bundes\nDatenschutzberatung\nPapiermühlestrasse 20\n3003 Bern',
      types: ['intelligence'],
    });
    await route.fulfill({ json });
  });
}

function urlFor(userData: object) {
  return '#' + encodeURI(JSON.stringify({ v: 1, langUi: 'de', langCor: 'de', ...userData }));
}

test.beforeEach(async ({ page }) => {
  await addIntelligenceToDataset(page);
});

test('NDB aus der Liste wählen erzeugt den Brief nach NDG', async ({ page }, testInfo) => {
  await page.goto('');

  const searchInput = page.locator('[data-qa="org-search-input"]');
  await searchInput.click();
  await searchInput.fill('Nachrichtendienst');
  await page.locator('div.svelte-select-list [data-qa="org-option"]', { hasText: intelligence.de.org }).click();

  const stepUI = page.locator('div.step-ui');
  await expect(stepUI.getByRole('heading', { level: 2, name: `Mach noch einige Angaben für das Auskunftsbegehren «${intelligence.de.org}»` })).toBeVisible();
  await stepUI.locator('input#userName').fill('E2E Person');
  await stepUI.locator('textarea#userAddress').fill('E2E Strasse\n1000 E2EOrt');

  await page.screenshot({ path: screenshotPath(testInfo, '01-ndb-formular.png'), fullPage: true });

  await page.locator('button', { hasText: 'Brief generieren' }).click();

  const letter = page.locator('[data-qa="letter"]');
  await expect(letter).toContainText('Papiermühlestrasse 20');
  await expect(letter).toContainText('E2E Person');
  await expect(letter).toContainText(`Art.${NBSP}63 des Bundesgesetzes über den Nachrichtendienst (NDG) vom 25.${NBSP}September${NBSP}2015`);
  await expect(letter).toContainText(`Art.${NBSP}8 EMRK`);
  await expect(letter).toContainText('in den beim NDB geführten Datensystemen');
  await expect(letter).toContainText('bis und mit dem Datum, an dem das Gesuch bearbeitet wird');
  await expect(letter).toContainText('von Amtes wegen an die zuständigen Behörden weiterleiten');
  await expect(letter).toContainText('Die Ausweiskopie darf für keinen anderen Zweck verwendet werden.');

  // Der Fragenkatalog des DSG-Briefs entfällt, ebenso eine leere Überschrift für den Geschäftsbereich
  await expect(letter).not.toContainText('mitzuteilen, ob Daten über mich bearbeitet werden');
  await expect(letter).not.toContainText('Aufbewahrungsdauer der Personendaten');
  await expect(letter.locator('ol')).toHaveCount(0);
  await expect(letter.getByRole('heading', { level: 2 })).toHaveCount(0);

  await page.screenshot({ path: screenshotPath(testInfo, '02-ndb-brief.png'), fullPage: true });
});

test('Einstieg über den Geschäftsbereich Nachrichtendienst mit eigener Adresse', async ({ page }, testInfo) => {
  await page.goto('');

  await page.locator('button.one', { hasText: intelligence.de.label }).click();

  const stepUI = page.locator('div.step-ui');
  await stepUI.locator('input#userName').fill('E2E Person');
  await stepUI.locator('textarea#userAddress').fill('E2E Strasse\n1000 E2EOrt');
  await stepUI.locator('textarea#orgAddress').fill('E2E Nachrichtendienst\n3003 Bern');

  await page.locator('button', { hasText: 'Brief generieren' }).click();

  const letter = page.locator('[data-qa="letter"]');
  await expect(letter).toContainText('E2E Nachrichtendienst');
  await expect(letter).toContainText('Bundesgesetzes über den Nachrichtendienst (NDG)');
  await expect(letter).not.toContainText('Aufbewahrungsdauer der Personendaten');

  await page.screenshot({ path: screenshotPath(testInfo, '01-ndb-brief-geschaeftsbereich.png'), fullPage: true });
});

test('NDB-Brief auf Französisch', async ({ page }, testInfo) => {
  await page.goto(urlFor({
    langCor: 'fr',
    step: 'data_info_request',
    entry: 'org',
    org: intelligence.fr.org,
    types: ['intelligence'],
    name: 'E2E Person',
    address: 'E2E Rue\n1000 E2ELieu',
    date: '28.7.2025',
  }));

  const letter = page.locator('[data-qa="letter"]');
  await expect(letter).toContainText(`l'article${NBSP}63 de la Loi fédérale sur le renseignement (LRens)`);
  await expect(letter).toContainText('dans le système du SRC');
  await expect(letter).toContainText("Je pars du principe que la présente demande sera transmise à l'organe compétent");
  await expect(letter).not.toContainText("L'origine des données personnelles");

  await page.screenshot({ path: screenshotPath(testInfo, '01-ndb-brief-fr.png'), fullPage: true });
});

test('Briefe an andere Organisationen bleiben beim DSG-Brief', async ({ page }) => {
  await page.goto(urlFor({
    step: 'data_info_request',
    entry: 'org',
    org: 'Swisscom',
    types: ['mobile'],
    name: 'E2E Person',
    address: 'E2E Strasse\n1000 E2EOrt',
    date: '28.7.2025',
  }));

  const letter = page.locator('[data-qa="letter"]');
  await expect(letter).toContainText('mitzuteilen, ob Daten über mich bearbeitet werden');
  await expect(letter).toContainText('Aufbewahrungsdauer der Personendaten');
  await expect(letter).not.toContainText('Nachrichtendienst');
});
