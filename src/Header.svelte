<script>
  import Overlay from './Overlay.svelte';
  import Credits from './Credits.svelte';
  import LanguagePicker from './LanguagePicker.svelte';
  import Steps from './Steps.svelte'

  import InfoIcon from './icons/InfoIcon.svelte'
  import LanguageIcon from './icons/LanguageIcon.svelte'
  import { userData } from './stores.js'
  let { activeStep } = $props();

  // The open overlay is stored in the URL (userData.overlay), so a shared
  // link opens the same page (e.g. the credits) and the back button closes it.
  let showCredits = $derived($userData.overlay === 'credits')
  let showLanguagePicker = $derived($userData.overlay === 'language')

  /** @param {'credits' | 'language' | null} overlay */
  function setOverlay(overlay) {
    userData.update(ud => {
      if (overlay) {
        ud.overlay = overlay
      } else {
        delete ud.overlay
      }
      return ud
    })
  }
</script>

<header>
  <Steps on:step activeStep={activeStep}></Steps>
  <div class="actions">
    <button class="plain one" data-qa="language-switch-button" onclick={() => setOverlay('language')}><LanguageIcon width="38" height="38"></LanguageIcon></button>
    <button class="plain one" data-qa="credits-button" onclick={() => setOverlay('credits')}><InfoIcon width="38" height="38"></InfoIcon></button>
  </div>
</header>
{#if showLanguagePicker}
  <Overlay on:close="{() => setOverlay(null)}">
    <LanguagePicker></LanguagePicker>
  </Overlay>
{/if}
{#if showCredits}
  <Overlay on:close="{() => setOverlay(null)}">
    <Credits></Credits>
  </Overlay>
{/if}

<style>
  header {
    display: flex;
    position: fixed;
    z-index: 1;
    top: var(--banner-height);
    left: 0;

    width: 100%;
    height: var(--header-height);

    padding: 6px;
    border-bottom: 1px solid var(--color-ui-one);

    background: var(--color-ui-three);

    align-items: center;
    justify-content: space-between;
  }

  .actions {
    display: flex;
    gap: 4px;
    margin-left: auto;
  }
</style>