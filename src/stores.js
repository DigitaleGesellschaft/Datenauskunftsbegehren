import { readable, writable, derived, get } from 'svelte/store';

const DEFAULT_LANG = import.meta.env.VITE_DEFAULT_LANG || 'de'
const DEFAULT_COR_LANG = ['de', 'fr'].includes(DEFAULT_LANG) ? DEFAULT_LANG : 'de'
import {nl2br, br2nl, sanitizeHtml, IDENTIFIER_FIELDS} from './lib.js'
import { throttle } from 'lodash-es';
import {data as d, validateUserData, getValidUserData, getOrgHistoryMessage} from './data.js';
import { _, locale } from 'svelte-i18n';
import { getInitialLocale } from './i18n.js';

const _dataStore = writable(d)
export const data = { subscribe: _dataStore.subscribe }
export const messages = writable([])

window.addEventListener('hashchange', (event) => {
  userData.update(() => {
    const data = getUserDataFromHash()
    // the URL already reflects this overlay (e.g. after the back button),
    // so it must not push another history entry
    lastOverlay = data.overlay
    return data
  })
})

// Everything except the identifier fields is rendered as HTML in the letter
// and must not carry markup from the URL.
/** @param {any} data */
function sanitizeUserData(data) {
  for (const [key, value] of Object.entries(data)) {
    if (IDENTIFIER_FIELDS.includes(key)) continue
    if (typeof value === 'string') {
      data[key] = sanitizeHtml(value)
    } else if (value !== null && typeof value === 'object') {
      delete data[key]
    }
  }
  return data
}

function parseUserDataFromHash() {
  const hash = window.location.hash;
  if (hash.length === 0) return {}
  try {
    const data = JSON.parse(decodeURI(hash.slice(1)))
    if (data === null || typeof data !== 'object' || Array.isArray(data)) return {}
    return sanitizeUserData(data)
  } catch (err) {
    console.error("URL fragment parsing failed!")
    console.error(err)
    return {}
  }
}

function cleanUserData(data) {
  const validState = validateUserData(data)
  if (validState.isValid) {
    return data
  } else {
    messages.update(messages => {
      messages.push(...validState.messages)
      return messages
    })
    return getValidUserData(data)
  }
}

function getUserDataFromHash() {
  return cleanUserData(parseUserDataFromHash())
}

// Re-validate the current userData against the loaded dataset. This must run
// after the org data is available, otherwise an org referenced in the URL would
// be considered invalid (the dataset is empty at module init time) and stripped.
export function revalidateUserData() {
  userData.update(data => cleanUserData(data))
}

let lastStep
/** @type {string | undefined} */
let lastOverlay
function setUserDataToHash(data) {
  // we version everything, so we can break the data model in the future
  // but still support v1
  data.v = 1
  const hash = encodeURI(JSON.stringify(data))
  const title = `Datenauskunftsbegehren - ${data.step}`;

  // only if the step changes, we want to push a new state to the history
  // otherwise we are going to replace the state
  let pushState = false
  if (data.step) {
    if (data.step !== lastStep) {
      lastStep = data.step;
      pushState = true;
    }
  }
  // opening or closing an overlay (credits, language picker) is a new history
  // entry as well, so the back button closes the overlay again
  if (data.overlay !== lastOverlay) {
    lastOverlay = data.overlay;
    pushState = true;
  }

  if (pushState) {
    window.history.pushState({step: data.step}, title, `#${hash}`)
  } else {
    window.history.replaceState({step: data.step}, title, `#${hash}`)
  }
}

// We should not call replaceState than 100 times in 30s
// as some browsers throw if done so.
// we throttle to update max once per 300ms
const setUserDataToHashThrottled = throttle(setUserDataToHash, 300, {
  leading: true,
  trailing: true
})

function updateMessages(userData) {
  const orgHistoryMessage = getOrgHistoryMessage(userData)
  messages.update(messages => {
    const newMessages = messages
      .filter(message => message.type === 'error')
    if (orgHistoryMessage) newMessages.push(orgHistoryMessage)
    return newMessages
  })
}

const updateMessagesThrottled = throttle(updateMessages, 300, {
  leading: true,
  trailing: true
})

// At module init the dataset is not loaded yet, so we only parse the hash here.
// Validation (which depends on the loaded org list) happens via revalidateUserData()
// once the data has been loaded (see main.js).
const currentUserData = parseUserDataFromHash()
lastOverlay = currentUserData.overlay
export const userData = writable(currentUserData)
userData.subscribe(val => {
  setUserDataToHashThrottled(val)
  updateMessagesThrottled(val)
})

export const userAddressHtml = writable(nl2br(currentUserData.address))
userAddressHtml.subscribe(address => {
  userData.update(userData => {
    if (!address || address === '') {
      delete userData.address
    } else {
      userData.address = br2nl(address)
    }
    return userData;
  })
})
export const orgAddressHtml = writable(nl2br(currentUserData.orgAddressEntry))
orgAddressHtml.subscribe(orgAddressEntry => {
  userData.update(userData => {
    if (!orgAddressEntry || orgAddressEntry === '') {
      delete userData.orgAddressEntry
    } else {
      userData.orgAddressEntry = br2nl(orgAddressEntry)
    }
    return userData;
  })
})

export const userDesire = writable(currentUserData.desire)
userDesire.subscribe(desire => {
  userData.update(userData => {
    if (!desire || desire === '') {
      delete userData.desire
    } else {
      userData.desire = desire
    }
    return userData;
  })
})

userData.subscribe(val => {
  if (val.address) {
    // only update if different
    const isSame = br2nl(get(userAddressHtml)) === val.address
    const isEmpty = val.address.length === 0
    if (!isSame || isEmpty) {
      userAddressHtml.set(nl2br(val.address))
    }
  }
  if (val.orgAddressEntry) {
    // only update if different
    const isSame = br2nl(get(orgAddressHtml)) === val.orgAddressEntry
    const isEmpty = val.orgAddressEntry.length === 0
    if (!isSame || isEmpty) {
      orgAddressHtml.set(nl2br(val.orgAddressEntry))
    }
  }
  /**
   * ggf. erweitern auf "step / desire", datum versand / datum antwort des jeweiligen begehrens
   */
  if (val.desire) {
    const isSame = get(userDesire) === val.desire
    const isEmpty = val.desire.length === 0
    if (!isSame || isEmpty) {
      userDesire.set(val.desire)
    }
  }
})

const currentImages = get(userData).idImages ? get(userData).idImages : {
  both: undefined,
  front: undefined,
  back: undefined
}

export const idImages = writable(currentImages)

export const langUi = writable(currentUserData.langUi || getInitialLocale())

langUi.subscribe(lang => {
  locale.set(lang)
  userData.update(ud => {
    ud.langUi = lang
    return ud
  })
})

userData.subscribe(val => {
  if (val.langUi && get(langUi) !== val.langUi) {
    langUi.set(val.langUi)
  }
})

export const langCor = writable(currentUserData.langCor || DEFAULT_COR_LANG)

let initialLangCorLoad = true
langCor.subscribe(async lang => {
  const isInitial = initialLangCorLoad
  userData.update(ud => {
    ud.langCor = lang
    // On a real language switch, re-translate leftover date placeholders.
    // Skipped on initial load, where letter components set them themselves.
    if (!isInitial) translateDatePlaceholders(ud, lang)
    return ud
  })
  if (initialLangCorLoad) {
    initialLangCorLoad = false
    return
  }
  const dataFile = lang === 'fr' ? 'data_fr.json' : 'data_de.json'
  const res = await fetch(`./${dataFile}`)
  if (res.ok) {
    const json = await res.json()
    await d.load(json)
    _dataStore.set(d)
  }
})

userData.subscribe(val => {
  if (val.langCor && get(langCor) !== val.langCor) {
    langCor.set(val.langCor)
  }
})

// Translation function using the letter locale — use in letter components
export const c = derived([_, langCor], ([t, corrLocale]) => {
  return (key, opts = {}) => t(key, { ...opts, locale: corrLocale + '-letter' })
})

// Correspondence languages that have a letter locale (see i18n.js)
const LETTER_LANGS = ['de', 'fr']
// User data fields that may hold a date placeholder
const DATE_FIELDS = ['dataInfoRequestDate', 'dataInfoResponseDate']

// Returns the localized date placeholder (e.g. "TT.MM.JJJJ" / "JJ.MM.AAAA")
export function getDatePlaceholder(lang = get(langCor)) {
  return get(_)('date_placeholder', { locale: lang + '-letter', default: 'TT.MM.JJJJ' })
}

// When the correspondence language changes, the date placeholders of the
// previous language stay in userData (and the URL). Re-translate any field
// that still holds a placeholder so it matches the new language. Real,
// user-entered dates are left untouched.
function translateDatePlaceholders(userData, lang) {
  const placeholders = LETTER_LANGS.map(l => getDatePlaceholder(l))
  const newPlaceholder = getDatePlaceholder(lang)
  for (const field of DATE_FIELDS) {
    if (placeholders.includes(userData[field])) {
      userData[field] = newPlaceholder
    }
  }
}
