<script>
  import Paragraph from './Paragraph.svelte';
  import { c as _ } from '../stores.js';

  // Types of the request that add paragraphs, e.g. the police paragraph about journal entries
  let { typesWithParagraphs = [] } = $props()
</script>

<!--
  Body of a data access request to an authority, police included. It rests on the relevant
  public data protection legislation instead of the DSG and replaces the body of the general
  request letter; letter head, salutation, closing and signature stay in LetterDataInfoReq.svelte.
-->
<p contenteditable spellcheck="false">
  {$_("letter.authority.initial_request", {default: "Ich ersuche Sie, insbesondere mit Verweis auf die einschlägige Datenschutzgesetzgebung, mir innerhalb von 30 Tagen mitzuteilen, ob Daten über mich in Ihrer Behörde bearbeitet werden."})}
</p>
<p>
  {$_("letter.authority.info_requirement", {default: "Sofern Daten über mich bearbeitet werden, ersuche ich Sie weiter, mir diejenigen Informationen mitzuteilen, die erforderlich sind, damit ich meine Rechte gemäss der einschlägigen Datenschutzgesetzgebung geltend machen kann und eine transparente Bearbeitung meiner Daten gewährleistet ist."})}
</p>
<p>
  {$_("letter.authority.request_info_list", {default: "Ich ersuche Sie in diesem Rahmen, mir in jedem Fall folgende Informationen mitzuteilen:"})}
</p>
<ol>
  <li contenteditable spellcheck="false">{$_("letter.authority.list_item_1", {default: "Identität und Kontaktdaten aller Verantwortlichen"})}</li>
  <li contenteditable spellcheck="false">{$_("letter.authority.list_item_2", {default: "Alle bearbeiteten Personendaten als solche"})}</li>
  <li contenteditable spellcheck="false">{$_("letter.authority.list_item_3", {default: "Bearbeitungszweck resp. gesetzliche Grundlage für die Bearbeitung der Personendaten"})}</li>
  <li contenteditable spellcheck="false">{$_("letter.authority.list_item_4", {default: "Aufbewahrungsdauer der Personendaten"})}</li>
  <li contenteditable spellcheck="false">{$_("letter.authority.list_item_5", {default: "Herkunft der Personendaten"})}</li>
  <li contenteditable spellcheck="false">{$_("letter.authority.list_item_6", {default: "Empfängerinnen und Empfänger der Personendaten"})}</li>
  <li contenteditable spellcheck="false">{$_("letter.authority.list_item_7", {default: "Vorliegen einer automatisierten Einzelentscheidung und deren Logik"})}</li>
</ol>

{#each typesWithParagraphs as type}
  {#each type.paragraphs as paragraph}
    <Paragraph paragraph={paragraph}></Paragraph>
  {/each}
{/each}

<p contenteditable spellcheck="false" class="no-break-after">
  {$_("letter.authority.electronic_form", {default: "Ich ersuche Sie, die Auskunft in elektronischer Form zu erteilen, zum Beispiel als PDF- oder CSV-Dateien zum sicheren Download."})}
</p>
<p contenteditable spellcheck="false" class="no-break-after">
  {$_("letter.authority.confirm_accuracy", {default: "Ich ersuche Sie weiter, die Richtigkeit und Vollständigkeit der erteilten Auskunft zu bestätigen."})}
</p>
<p contenteditable spellcheck="false" class="no-break-after">
  {$_("letter.authority.refusal_explanation", {default: "Sollten Sie die Auskunft wider Erwarten nicht, nicht vollständig oder noch nicht erteilen können, ersuche ich Sie um Angaben, wieso die Auskunft verweigert, eingeschränkt oder aufgeschoben wird."})}
</p>
<p contenteditable spellcheck="false" class="no-break-after">
  {$_("letter.authority.forwarding", {default: "Sollten Sie für die Auskunft ganz oder teilweise nicht zuständig sein, gehe ich davon aus, dass Sie mein Gesuch von Amtes wegen an die zuständigen Behörden weiterleiten."})}
</p>
<p contenteditable spellcheck="false" class="no-break-after">
  {$_("letter.authority.id_copy_purpose", {default: "Die beiliegende Kopie eines amtlichen Ausweises dient ausschliesslich dem Zweck, mich mit angemessenen Massnahmen zu identifizieren. Die Ausweiskopie darf für keinen anderen Zweck verwendet werden."})}
</p>

<style>
@media print {
  p {
    break-before: auto;
    page-break-inside: avoid;
  }

  p:empty {
    display: none;
  }
}
</style>
