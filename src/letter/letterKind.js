// Which basic letter applies depends on who is addressed:
//  - intelligence: the Federal Intelligence Service (NDG)
//  - authority: authorities and police (the relevant public data protection legislation)
//  - private: everybody else (DSG)
const AUTHORITY_HANDLES = ['authority', 'police']
// Sectors that determine the letter. They are no services the user can deselect.
export const LETTER_DEFINING_HANDLES = ['intelligence', ...AUTHORITY_HANDLES]

/**
 * @param {Array<{handle: string}>} selectedTypes types chosen by the user
 * @param {{types: Array<{handle: string}>} | undefined} org the selected organisation, if any
 * @returns {'intelligence' | 'authority' | 'private'}
 */
export function getLetterKind(selectedTypes, org) {
  // The organisation's own sectors count as well, so a saved link without the type still works.
  const handles = new Set([
    ...(selectedTypes || []).map(type => type.handle),
    ...(org?.types || []).map(type => type.handle)
  ])
  if (handles.has('intelligence')) return 'intelligence'
  if (AUTHORITY_HANDLES.some(handle => handles.has(handle))) return 'authority'
  return 'private'
}

/**
 * Paragraphs a sector adds to the authority letter, such as the police paragraph. They belong to the
 * letter itself, so they apply whenever the sector is the organisation's or was selected.
 * @param {Array<{handle: string, paragraphs?: unknown[]}>} selectedTypes
 * @param {{types: Array<{handle: string, paragraphs?: unknown[]}>} | undefined} org
 */
export function getAuthorityTypesWithParagraphs(selectedTypes, org) {
  const all = [...(selectedTypes || []), ...(org?.types || [])]
  return all.filter((type, i) =>
    AUTHORITY_HANDLES.includes(type.handle)
    && type.paragraphs && type.paragraphs.length > 0
    && all.findIndex(other => other.handle === type.handle) === i)
}
