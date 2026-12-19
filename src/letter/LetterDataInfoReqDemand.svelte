<script>
  import {onMount} from 'svelte';
  import { c as _ } from '../stores.js';
  import HideNodeAction from './HideNodeAction.svelte';
  import {data, getDatePlaceholder, orgAddressHtml, userAddressHtml, userData} from '../stores.js';
  import {nl2br, escapeHtml} from '../lib.js';
  import { getLetterKind } from './letterKind.js';
  import { langCor } from '../stores.js';

  // Unvollständige Auskunft
  // Unvollständige Auskunft nach Auskunftsbegehren
  let LetterDataInfoReqDemandNode = $state()
  let selectedOrg = $derived($data.getOrg($userData.org))
  // The authority wording only exists in German; in other languages the general letter applies.
  let authorityWording = $derived($langCor === 'de' && getLetterKind($data.getTypes($userData.types || []), selectedOrg) === 'authority')
  // Constellation 1: the restriction of the information is justified; 2 (default): it is not.
  let restrictionJustified = $derived($userData.restrictionJustified === true)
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
    if (!$userData.dataInfoResponseDate || $userData.dataInfoResponseDate === '' || $userData.dataInfoResponseDate === '<br>') {
      userData.update(ud => { ud.dataInfoResponseDate = getDatePlaceholder(); return ud })
    }

    customOpening = $userData.customOpening ? $data.getCustomOpening($userData.customOpening) : undefined

    LetterDataInfoReqDemandNode.addEventListener('keydown', event => {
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
  <section id="letter" data-qa="letter" bind:this={LetterDataInfoReqDemandNode}>
    <div class="letter-head">
      <div class="address-from">
         <span
           contenteditable
           spellcheck="false"
           class="editable-variable"
           data-label={$_("your_name")}
           class:empty={!$userData.name || $userData.name.length === 0}
           bind:innerHTML={$userData.name}>
         </span>
        <br>
         <span
           contenteditable
           spellcheck="false"
           class="editable-variable"
           data-label={$_("your_address")}
           class:empty={!$userAddressHtml || $userAddressHtml.length === 0}
           bind:innerHTML={$userAddressHtml}></span>
          
          <!-- chromium has a bug, and needs this empty span -->
          <span>&nbsp;</span>
      </div>

      <div class="address-to">
       <div contenteditable spellcheck="false">
           {$_("registered_mail")}
         <HideNodeAction title={$_("toggle_visibility")}></HideNodeAction>
         </div>
        <br>
        {#if orgAddressTo.length > 0}
          {@html orgAddressTo}
        {:else}
           <span
             contenteditable
             spellcheck="false"
             class="editable-variable"
             data-label={$_("recipient_address")}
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
         data-label={$_("date")}
         class:empty={!$userData.date || $userData.date.length === 0}
         bind:innerHTML={$userData.date}>
       </p>
    </div>

    <h1 class="subject" contenteditable spellcheck="false">
      {$_("letter_info_req_demand_subject", { default: "Datenauskunftsbegehren / Unvollständige Auskunft" })}
    </h1>

    <p class="salutation" contenteditable spellcheck="false">
      {$_("salutation")}
    </p>

    <p contenteditable spellcheck="false">{$_("letter_info_req_demand_incomplete_pre", { default: "Mein Datenauskunftsbegehren vom " })}<span
        contenteditable
        spellcheck="false"
        class="editable-variable"
        data-label={$_("date_of_request_label", { default: "Datum Begehren" })}
        class:empty={!$userData.dataInfoRequestDate || $userData.dataInfoRequestDate.length === 0}
        bind:innerHTML={$userData.dataInfoRequestDate}></span>{$_("letter_info_req_demand_incomplete_mid", { default: " wurde mit Ihrer Auskunft vom " })}<span
        contenteditable
        spellcheck="false"
        class="editable-variable"
        data-label={$_("date_of_response_label", { default: "Datum Antwort" })}
        class:empty={!$userData.dataInfoResponseDate || $userData.dataInfoResponseDate.length === 0}
        bind:innerHTML={$userData.dataInfoResponseDate}></span>{$_("letter_info_req_demand_incomplete_post", { default: " nicht vollständig beantwortet." })}</p>
    <p contenteditable spellcheck="false">
      {$_("letter_info_req_demand_missing_info", {default: "Ich gehe davon aus, dass insbesondere folgende Informationen fehlen:"})}
    </p>
     <ul>
       <li contenteditable spellcheck="false">{$_("letter_info_req_demand_list_missing", {default: "[Auflistung der fehlenden Daten]"})}</li>
       <li contenteditable spellcheck="false">...</li>
     </ul>
    {#if authorityWording}
      {#if restrictionJustified}
        <p contenteditable spellcheck="false">
          {$_("letter_info_req_demand_authority.justified_request", { default: "Ich bitte Sie entsprechend, vollständig Auskunft zu erteilen." })}
        </p>
      {:else}
        <p contenteditable spellcheck="false">
          {$_("letter_info_req_demand_authority.unjustified_refusal", { default: "Gemäss der einschlägigen Datenschutzgesetzgebung müssen Angaben geliefert werden, wieso eine Auskunft eingeschränkt wurde. Ich bitte Sie entsprechend, vollständig Auskunft zu erteilen oder Angaben zu liefern, wieso die Auskunft eingeschränkt wurde." })}
        </p>
      {/if}
      <p contenteditable spellcheck="false">
        {$_("letter_info_req_demand_authority.decision", { default: "Sollten Sie weiterhin keine vollständige Auskunft erteilen, bitte ich Sie, mir dies in einer anfechtbaren Verfügung mitzuteilen." })}
      </p>
    {:else}
      <p contenteditable spellcheck="false">
        {$_("letter_info_req_demand_refusal", {default: "Gemäss Art.\u00A018 der Verordnung über den Datenschutz (Datenschutzverordnung, DSV) vom 31.\u00A0August\u00A02022 müssen Angaben geliefert werden, wieso eine Auskunft eingeschränkt wurde. Ich bitte Sie entsprechend, vollständig Auskunft zu erteilen oder Angaben zu liefern, wieso die Auskunft eingeschränkt wurde.."})}
      </p>
      <p contenteditable spellcheck="false">
        {$_("letter_info_req_demand_enforcement", {default: "Sollten Sie weiterhin keine vollständige Auskunft erteilen, behalte ich mir jederzeit vor, mein Auskunftsrecht auf dem Rechtsweg durchzusetzen oder Anzeige beim Eidgenössischen Datenschutz- und Öffentlichkeitsbeauftragten (EDÖB) zu erstatten. Ich weise ausserdem darauf hin, dass das vorsätzliche Erteilen einer falschen oder unvollständigen Auskunft auf Antrag mit Busse bis zu 250'000 Franken bestraft werden kann (Art.\u00A060\u00A0DSG)."})}
      </p>
    {/if}

     <div class="no-break-inside">
       <p contenteditable spellcheck="false" class="no-break-after">
         {$_("closing")}
       </p>
       <br><br>
       <p
         contenteditable
         spellcheck="false"
         class="editable-variable"
         data-label={$_("your_name")}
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

  p, li {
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