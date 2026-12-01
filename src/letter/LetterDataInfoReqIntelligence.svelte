<script>
  import { c as _ } from '../stores.js';
</script>

<!--
  Body of a data access request to the Federal Intelligence Service (NDB). It rests on
  Art. 63 NDG instead of the DSG and replaces the body of the general request letter;
  letter head, salutation, closing and signature stay in LetterDataInfoReq.svelte.
-->
<p contenteditable spellcheck="false">
  {$_("letter.intelligence.initial_request", {default: "Ich ersuche Sie, insbesondere mit Verweis auf Art. 63 des Bundesgesetzes über den Nachrichtendienst (NDG) vom 25. September 2015, Art. 25 des Bundesgesetzes über den Datenschutz (DSG) vom 25. September 2020 und Art. 8 EMRK, mir innerhalb von 30 Tagen Auskunft über sämtliche über mich gespeicherte Daten in den beim NDB geführten Datensystemen zu erteilen."})}
</p>
<p contenteditable spellcheck="false" class="no-break-after">
  {$_("letter.intelligence.electronic_form", {default: "Ich ersuche Sie, die Auskunft in elektronischer Form zu erteilen, zum Beispiel als PDF- oder CSV-Dateien zum sicheren Download."})}
</p>
<p contenteditable spellcheck="false" class="no-break-after">
  {$_("letter.intelligence.confirm_accuracy", {default: "Ich ersuche Sie weiter, die Richtigkeit und Vollständigkeit der erteilten Auskunft zu bestätigen."})}
</p>
<p contenteditable spellcheck="false" class="no-break-after">
  {$_("letter.intelligence.deadline", {default: "Die Auskunft hat innert der gesetzlichen Frist von 30 Tagen zu erfolgen. Sollte dies dem NDB wider Erwarten nicht möglich sein, so hat der NDB mich zu benachrichtigen, bis wann das Gesuch beantwortet wird. Ausserdem bestehe ich darauf, dass die Auskunft nicht nur bis zum heutigen Datum des Auskunftsgesuchs erteilt wird, sondern bis und mit dem Datum, an dem das Gesuch bearbeitet wird."})}
</p>
<p contenteditable spellcheck="false" class="no-break-after">
  {$_("letter.intelligence.refusal_explanation", {default: "Sollten Sie die Auskunft wider Erwarten nicht, nicht vollständig oder noch nicht erteilen können, ersuche ich Sie um Angaben, wieso die Auskunft verweigert, eingeschränkt oder aufgeschoben wird."})}
</p>
<p contenteditable spellcheck="false" class="no-break-after">
  {$_("letter.intelligence.forwarding", {default: "Sollten Sie für die Auskunft ganz oder teilweise nicht zuständig sein, gehe ich davon aus, dass Sie mein Gesuch von Amtes wegen an die zuständigen Behörden weiterleiten."})}
</p>
<p contenteditable spellcheck="false" class="no-break-after">
  {$_("letter.intelligence.id_copy_purpose", {default: "Die beiliegende Kopie eines amtlichen Ausweises dient ausschliesslich dem Zweck, mich mit angemessenen Massnahmen zu identifizieren. Die Ausweiskopie darf für keinen anderen Zweck verwendet werden."})}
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
