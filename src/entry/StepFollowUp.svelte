<script>
  import { _ } from 'svelte-i18n';

  import { data, userData, langCor } from '../stores.js';
  import { getLetterKind } from '../letter/letterKind.js';
  import UserAddress from './UserAddress.svelte';
  import RestrictionChoice from './RestrictionChoice.svelte';
  import OrgSelection from './OrgSelection.svelte';

  let selectedDesire = $derived($data.getDesire($userData.desire))
  let selectedOrg = $derived($data.getOrg($userData.org))
  // Only the German letter to an authority distinguishes whether a restriction of the information is justified
  let askRestriction = $derived($userData.desire === 'incomplete_answer'
    && $langCor === 'de'
    && getLetterKind($data.getTypes($userData.types || []), selectedOrg) === 'authority')
</script>

{#if selectedDesire}
   <h2>{$_("step_followup.instructions", { default: "Mach noch einige Angaben für das Auskunftsbegehren" })}<br> «{selectedDesire.label}»</h2>
   <div class="data-entry-form">
     <section>
       <UserAddress></UserAddress>
     </section>
     <section>
       <h3>{$_("organisation", { default: "Organisation" })}</h3>
       <label for="org">{$_("select_organisation", { default: "Wähle eine Organisation" })}</label>
       <OrgSelection bind:org={$userData.org}></OrgSelection>
       <label for="orgAddress">{$_("or_enter_address", { default: "oder gib die Adresse ein" })}</label>
       <textarea id="orgAddress" bind:value={$userData.orgAddressEntry} rows="4"></textarea>
     </section>
     {#if askRestriction}
       <RestrictionChoice></RestrictionChoice>
     {/if}
   </div>
{:else}
  <h2>{$_("error.something_went_wrong", { default: "Etwas hat nicht funktioniert: userData.step ist undef oder nicht in der Auswahl. userData.desire: " })} userData.desire: {$userData.desire}</h2>
{/if}