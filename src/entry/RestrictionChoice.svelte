<script>
  import { _ } from 'svelte-i18n';
  import { userData } from '../stores.js';
</script>

<!-- Whether the restriction of the information is justified, for the German follow-up letter to authorities -->
<section data-qa="restriction-justified" class="no-print">
  <h3>{$_("step_followup.restriction.title", { default: "Einschränkung der Auskunft" })}</h3>
  <div class="choice">
    <button type="button" class="one" class:solid={$userData.restrictionJustified === true} aria-pressed={$userData.restrictionJustified === true}
      onclick={() => $userData.restrictionJustified = true}>
      {$_("step_followup.restriction.justified", { default: "Die Einschränkung ist begründet" })}
    </button>
    <button type="button" class="one" class:solid={$userData.restrictionJustified !== true} aria-pressed={$userData.restrictionJustified !== true}
      onclick={() => $userData.restrictionJustified = false}>
      {$_("step_followup.restriction.unjustified", { default: "Die Einschränkung ist unbegründet" })}
    </button>
  </div>
</section>

<style>
.choice {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
</style>
