<script>
  import {onMount} from 'svelte';
  import { c as _ } from '../stores.js';
  import HideNodeAction from './HideNodeAction.svelte';
  import {data, getDatePlaceholder, orgAddressHtml, userAddressHtml, userData} from '../stores.js';
  import {nl2br, escapeHtml} from '../lib.js';
  import { getLetterKind } from './letterKind.js';
  import { langCor } from '../stores.js';

  // Ausbleibende Auskunft
  // Keine Reaktion auf Auskunftsbegehren
  let LetterDataInfoReqRemindNode = $state()
  let selectedOrg = $derived($data.getOrg($userData.org))
  // The authority wording only exists in German; in other languages the general letter applies.
  let authorityWording = $derived($langCor === 'de' && getLetterKind($data.getTypes($userData.types || []), selectedOrg) === 'authority')
  let customOpening
  let orgAddressTo = $derived(selectedOrg ? nl2br(escapeHtml(selectedOrg.address)) : '')
  let hidePrivacyStatementParagraphs = false

  function setCaretToEndOf(node) {
    const range = document.createRange();
    const sel = window.getSelection();
    range.selectNodeContents(node);
    range.collapse(false);
    sel.removeAllRanges();
    sel.addRange(range);
    node.focus();
    range.detach();
  }

  onMount(() => {
    if (!$userData.date || $userData.date === '' || $userData.date === '<br>') {
      userData.update(userData => {
        userData.date = Intl.DateTimeFormat('de-CH').format(Date.now())
        return userData;
      })
    }
    if (!$userData.dataInfoRequestDate || $userData.dataInfoRequestDate === '' || $userData.dataInfoRequestDate === '<br>') {
      userData.update(ud => { ud.dataInfoRequestDate = getDatePlaceholder(); return ud })
    }

    customOpening = $userData.customOpening ? $data.getCustomOpening($userData.customOpening) : undefined

    LetterDataInfoReqRemindNode.addEventListener('keydown', event => {
      if (!event.target.contentEditable) return
      if (event.code === 'Backspace') {
        const length = event.target.innerText.replace(/[\n\r\s]+/, '').length;
        if (length === 0) {
          event.preventDefault();
          const prevSibling = event.target.previousElementSibling;
          event.target.remove()
          setCaretToEndOf(prevSibling)
        }
      }
      if (event.code === 'Enter') {
        if (['LI'].includes(event.target.nodeName)) {
          event.preventDefault();
          const newElement = event.target.cloneNode(false)
          event.target.insertAdjacentElement('afterend', newElement);
          setCaretToEndOf(newElement)
        }
      }
    })
  })
</script>

<div id="letter-container">
  <section id="letter" data-qa="letter" bind:this={LetterDataInfoReqRemindNode}>
    <div class="letter-head">
      <div class="address-from">
         <span
           contenteditable
           spellcheck="false"
           class="editable-variable"
           data-label={$_("your_name", { default: "Dein Name" })}
           class:empty={!$userData.name || $userData.name.length === 0}
           bind:innerHTML={$userData.name}>
         </span>
        <br>
         <span
           contenteditable
           spellcheck="false"
           class="editable-variable"
           data-label={$_("your_address", { default: "Deine Adresse" })}
           class:empty={!$userAddressHtml || $userAddressHtml.length === 0}
           bind:innerHTML={$userAddressHtml}></span>
          
          <!-- chromium has a bug, and needs this empty span -->
          <span>&nbsp;</span>
      </div>

       <div class="address-to">
         <div contenteditable spellcheck="false">
           {$_("registered_mail", { default: "EINSCHREIBEN" })}
         <HideNodeAction title={$_("toggle_visibility", { default: "Ein-/ausblenden" })}></HideNodeAction>
         </div>
        <br>
        {#if orgAddressTo.length > 0}
          {@html orgAddressTo}
        {:else}
           <span
             contenteditable
             spellcheck="false"
             class="editable-variable"
             data-label={$_("recipient_address", { default: "Empfängeradresse" })}
             class:empty={!$orgAddressHtml || $orgAddressHtml.length === 0}
             bind:innerHTML={$orgAddressHtml}>
           </span>
        {/if}
        <br><br><br>
      </div>
       <p
         class="date editable-variable"
         contenteditable
         spellcheck="false"
         data-label={$_("date", { default: "Datum" })}
         class:empty={!$userData.date || $userData.date.length === 0}
         bind:innerHTML={$userData.date}>
       </p>
    </div>

    <h1 class="subject" contenteditable spellcheck="false">
      {$_("letter_info_req_remind.subject", { default: "Datenauskunftsbegehren / Ausbleibende Auskunft" })}
    </h1>

    <p class="salutation" contenteditable spellcheck="false">
      {$_("salutation", { default: "Sehr geehrte Angesprochene" })}
    </p>

    <p contenteditable spellcheck="false">{$_("letter_info_req_remind.unanswered_request_pre", { default: "Am " })}<span
        contenteditable
        spellcheck="false"
        class="editable-variable"
        data-label={$_("date_of_request_label", { default: "Datum Begehren" })}
        class:empty={!$userData.dataInfoRequestDate || $userData.dataInfoRequestDate.length === 0}
        bind:innerHTML={$userData.dataInfoRequestDate}></span>{$_("letter_info_req_remind.unanswered_request_post", { default: " stellte ich ein Datenauskunftsbegehren, das bis heute unbeantwortet geblieben ist." })}</p>
    {#if authorityWording}
      <p contenteditable spellcheck="false">
        {$_("letter_info_req_remind.authority.legal_reference", { default: "Gemäss der einschlägigen Datenschutzgesetzgebung müssen die Auskunft oder die Information über eine verzögerte Auskunft innerhalb von 30 Tagen erfolgen. Ebenfalls innerhalb von 30 Tagen muss mitgeteilt werden, wenn die Auskunft verweigert oder aufgeschoben wird." })}
      </p>
      <p contenteditable spellcheck="false">
        {$_("letter_info_req_remind.authority.enforcement", { default: "Ich bitte Sie entsprechend, die Auskunft zu erteilen. Sollten Sie weiterhin keine Auskunft erteilen, behalte ich mir jederzeit vor, mein Auskunftsrecht mittels einer Rechtsverweigerungs- bzw. Rechtsverzögerungsbeschwerde durchzusetzen." })}
      </p>
    {:else}
      <p contenteditable spellcheck="false">
        {$_("letter_info_req_remind.legal_reference", { default: "Gemäss Art.\u00A018 der Verordnung über den Datenschutz (Datenschutzverordnung, DSV) vom 31.\u00A0August\u00A02022 müssen die Auskunft oder die Information über eine verzögerte Auskunft innerhalb von 30 Tagen erfolgen. Ebenfalls innerhalb von 30 Tagen muss mitgeteilt werden, wenn die Auskunft verweigert oder aufgeschoben wird." })}
      </p>
      <p contenteditable spellcheck="false">
        {$_("letter_info_req_remind.enforcement", { default: "Ich bitte Sie entsprechend, die Auskunft zu erteilen. Sollten Sie weiterhin keine Auskunft erteilen, behalte ich mir jederzeit vor, mein Auskunftsrecht auf dem Rechtsweg durchzusetzen oder Anzeige beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) zu erstatten.  Ich weise ausserdem vorsorglich darauf hin, dass das vorsätzliche Erteilen einer falschen oder unvollständigen Auskunft auf Antrag mit Busse bis zu 250'000 Franken bestraft werden kann (Art.\u00A060\u00A0DSG)." })}
      </p>
    {/if}

    <div class="no-break-inside">
      <p contenteditable spellcheck="false" class="no-break-after">
         {$_("closing", { default: "Besten Dank und freundliche Grüsse" })}
       </p>
      <br><br>
       <p
         contenteditable
         spellcheck="false"
         class="editable-variable"
         data-label={$_("your_name", { default: "Dein Name" })}
         class:empty={!$userData.name || $userData.name.length === 0}
         bind:innerHTML={$userData.name}>
       </p>

    </div>
  </section>
</div>

<style>

#letter-container {
  width: 100%;
}
#letter {
  font-family: serif;
  background: white;
  flex-shrink: 0;
  font-size: 16px;
}

#letter h1 {
  font-size: 16px;
}

.letter-head {
  display: flex;
  flex-direction: column;
}

@media screen {
  #letter-container {
    margin-top: 20px;
  }
  #letter {
    margin: 0 auto;

    /* A4 */
    width: 210mm;
    min-height: 297mm;

    padding: 20mm;
  }
}

@media screen and (max-width: 220mm) {
  #letter-container {
    overflow-x: auto;
    height: 80vh;
    flex-shrink: 0;
  }
}

@media print {
  #letter {
    width: 100% !important;
  }

  p {
    break-before: auto;
    page-break-inside: avoid;
  }

  .no-break-inside {
    break-inside: avoid;
    page-break-inside: avoid;
  }

  p:empty {
    display: none;
  }
}

.address-to {
  margin-top: 7mm;
}
.date, .address-to {
  margin-left: 90mm;
}

h1 {
  font-weight: bold;
}

h1 {
  font-size: 18px;
  text-align: left;
}

</style>