import type { Translations } from '../data/i18n';
import type { LessonUnit, UiLang } from '../types';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function buildPrintableHtml(
  unit: LessonUnit,
  uiLang: UiLang,
  t: Translations,
  mode: 'unit' | 'practice-sheet',
): string {
  const dir = uiLang === 'ar' ? 'rtl' : 'ltr';
  const topicText = uiLang === 'ar' ? unit.topicAr : unit.topicEn;
  const grammarText = uiLang === 'ar' ? unit.grammarFocusAr : unit.grammarFocusEn;
  const sheetTitle =
    mode === 'practice-sheet' ? t.print.practiceSheetTitle : t.print.unitSheetTitle;

  const toolbarBtnLabel =
    uiLang === 'ar' ? 'طباعة / حفظ كـ PDF (Ctrl+P)' : 'Print / Save as PDF (Ctrl+P)';
  const toolbarHint =
    uiLang === 'ar'
      ? 'افتح هذا الملف واضغط على الزر أو Ctrl+P للحفظ بصيغة PDF.'
      : 'Click the button or press Ctrl+P (Cmd+P on Mac) to print or save as PDF.';

  const emptyBoxesHtml = Array.from({ length: 5 })
    .map(() => '<span class="pen-box" aria-hidden="true"></span>')
    .join('');

  const bodyHtml =
    mode === 'practice-sheet'
      ? `
      <p class="intro">${escapeHtml(t.print.instructionsPractice)}</p>
      <table>
        <thead>
          <tr>
            <th>${escapeHtml(t.lesson.trackingColWord)}</th>
            <th>${escapeHtml(t.lesson.trackingColUses)}</th>
            <th style="width: 50%">${escapeHtml(t.print.sentenceNotesHeader)}</th>
          </tr>
        </thead>
        <tbody>
          ${unit.vocabulary
            .map(
              (item) => `
            <tr class="avoid-break">
              <td dir="ltr" class="ltr-cell">
                <div class="word-main">${escapeHtml(item.word)}</div>
                <div class="word-pos">${escapeHtml(item.partOfSpeech)}</div>
                <div class="word-en">${escapeHtml(item.englishMeaning)}</div>
                <div dir="rtl" class="word-ar">${escapeHtml(item.arabicMeaning)}</div>
              </td>
              <td>
                <div class="boxes-row">${emptyBoxesHtml}</div>
              </td>
              <td class="write-cell"></td>
            </tr>
          `,
            )
            .join('')}
        </tbody>
      </table>
    `
      : `
      <section class="section">
        <h2 class="section-title">${escapeHtml(t.lesson.readingPassage)}</h2>
        <div dir="ltr" class="passage">
          ${unit.paragraphs
            .map((p) => `<p class="avoid-break">${escapeHtml(p)}</p>`)
            .join('')}
        </div>
      </section>

      <section class="section">
        <h2 class="section-title">${escapeHtml(t.lesson.tabVocabulary)}</h2>
        <div class="vocab-grid">
          ${unit.vocabulary
            .map(
              (item) => `
            <article class="vocab-card avoid-break">
              <div dir="ltr" class="vocab-top">
                <span class="vocab-word">${escapeHtml(item.word)} <span class="vocab-pos">(${escapeHtml(item.partOfSpeech)})</span></span>
                <span dir="rtl" class="vocab-ar">${escapeHtml(item.arabicMeaning)}</span>
              </div>
              <p dir="ltr" class="vocab-en">${escapeHtml(item.englishMeaning)}</p>
              <p dir="ltr" class="vocab-ex">“${escapeHtml(item.exampleSentence)}”</p>
            </article>
          `,
            )
            .join('')}
        </div>
      </section>

      <section class="section avoid-break">
        <h2 class="section-title">${escapeHtml(t.print.trackingSectionTitle)}</h2>
        <p class="section-hint">${escapeHtml(t.print.trackingSectionHint)}</p>
        <table>
          <thead>
            <tr>
              <th>${escapeHtml(t.lesson.trackingColWord)}</th>
              <th>${escapeHtml(t.lesson.trackingColPos)}</th>
              <th>${escapeHtml(t.lesson.trackingColUses)}</th>
            </tr>
          </thead>
          <tbody>
            ${unit.vocabulary
              .map(
                (item) => `
              <tr class="avoid-break">
                <td dir="ltr" class="ltr-cell word-bold">${escapeHtml(item.word)}</td>
                <td>${escapeHtml(t.lesson.posLabels[item.partOfSpeech] ?? item.partOfSpeech)}</td>
                <td><div class="boxes-row">${emptyBoxesHtml}</div></td>
              </tr>
            `,
              )
              .join('')}
          </tbody>
        </table>
      </section>

      <section class="section">
        <h2 class="section-title">${escapeHtml(t.lesson.tabSpeaking)}</h2>
        <div class="prompts-list">
          ${unit.speakingPrompts
            .map(
              (prompt, idx) => `
            <div class="prompt-card avoid-break">
              <div dir="ltr" class="prompt-q">
                <span class="prompt-num">0${idx + 1}.</span>
                <span>${escapeHtml(prompt.question)}</span>
              </div>
              <div dir="ltr" class="prompt-words">
                <strong>${escapeHtml(t.lesson.speakingUseWords)}</strong> ${escapeHtml(prompt.suggestedWords.join(' · '))}
              </div>
              <div class="notes-area">
                <span class="notes-label">${escapeHtml(t.print.notesLineLabel)}</span>
                <div class="note-line"></div>
                <div class="note-line"></div>
              </div>
            </div>
          `,
            )
            .join('')}
        </div>
      </section>
    `;

  return `<!doctype html>
<html lang="${uiLang}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(unit.level)} · ${escapeHtml(t.dashboard.unitLabel)} ${escapeHtml(unit.unitNumber)}: ${escapeHtml(unit.title)}</title>
  <style>
    @page {
      size: A4;
      margin: 14mm 16mm;
    }
    * {
      box-sizing: border-box;
    }
    body {
      margin: 0;
      padding: 24px;
      background: #ffffff;
      color: #0f172a;
      font-family: ${uiLang === 'ar' ? "'Cairo', 'Segoe UI', Tahoma, Arial, sans-serif" : "'Plus Jakarta Sans', 'Segoe UI', Arial, sans-serif"};
      font-size: 11pt;
      line-height: 1.55;
    }
    .page-wrap {
      max-width: 820px;
      margin: 0 auto;
    }
    .toolbar {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 12px;
      background: #f8f7f2;
      border: 1px solid #cbd5e1;
      border-radius: 10px;
      padding: 12px 16px;
      margin-bottom: 24px;
    }
    .toolbar-hint {
      font-size: 12px;
      color: #475569;
      margin: 0;
    }
    .toolbar-btn {
      background: #1b365d;
      color: #ffffff;
      border: none;
      border-radius: 8px;
      padding: 8px 16px;
      font-size: 13px;
      font-weight: 600;
      cursor: pointer;
    }
    .doc-header {
      border-bottom: 2px solid #0f172a;
      padding-bottom: 14px;
      margin-bottom: 22px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
    }
    .doc-kicker {
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
      color: #475569;
      margin: 0 0 6px;
    }
    .meta-row {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 8px;
      font-size: 12px;
      font-weight: 600;
      color: #1e293b;
      margin-bottom: 4px;
    }
    .level-box {
      border: 1px solid #0f172a;
      border-radius: 4px;
      padding: 1px 7px;
      font-size: 11px;
    }
    .doc-title {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 22px;
      font-weight: 700;
      margin: 4px 0;
      color: #000000;
      text-align: left;
    }
    .grammar-line {
      font-size: 12px;
      color: #334155;
      margin: 4px 0 0;
    }
    .learner-fields {
      font-size: 12px;
      color: #334155;
      white-space: nowrap;
      text-align: end;
    }
    .learner-fields p {
      margin: 0 0 8px;
    }
    .section {
      margin-bottom: 24px;
    }
    .section-title {
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      color: #0f172a;
      border-bottom: 1px solid #cbd5e1;
      padding-bottom: 4px;
      margin: 0 0 10px;
    }
    .section-hint,
    .intro {
      font-size: 11px;
      color: #475569;
      margin: 0 0 10px;
    }
    .passage {
      font-family: 'Segoe UI', Arial, sans-serif;
      text-align: left;
      font-size: 11pt;
      line-height: 1.7;
      color: #000000;
    }
    .passage p {
      margin: 0 0 11px;
    }
    .vocab-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 10px;
    }
    .vocab-card {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px 12px;
      background: #ffffff;
    }
    .vocab-top {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 4px;
    }
    .vocab-word {
      font-family: Georgia, 'Times New Roman', serif;
      font-size: 13px;
      font-weight: 700;
      color: #000000;
    }
    .vocab-pos {
      font-family: 'Segoe UI', Arial, sans-serif;
      font-size: 11px;
      font-weight: 400;
      color: #475569;
    }
    .vocab-ar {
      font-size: 12px;
      font-weight: 600;
      color: #0f172a;
    }
    .vocab-en {
      font-size: 11.5px;
      color: #1e293b;
      margin: 0 0 4px;
      text-align: left;
    }
    .vocab-ex {
      font-size: 11px;
      font-style: italic;
      color: #475569;
      margin: 0;
      text-align: left;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-size: 12px;
    }
    th, td {
      border: 1px solid #94a3b8;
      padding: 8px 10px;
      text-align: start;
      vertical-align: top;
    }
    th {
      font-weight: 700;
      color: #000000;
    }
    .ltr-cell {
      text-align: left;
    }
    .word-bold {
      font-weight: 700;
    }
    .word-main {
      font-weight: 700;
      font-size: 13px;
    }
    .word-pos {
      font-size: 11px;
      color: #475569;
    }
    .word-en {
      font-size: 11px;
      margin-top: 3px;
    }
    .word-ar {
      font-size: 11px;
      margin-top: 2px;
      text-align: right;
    }
    .write-cell {
      height: 48px;
    }
    .boxes-row {
      display: flex;
      align-items: center;
      gap: 7px;
    }
    .pen-box {
      display: inline-block;
      width: 15px;
      height: 15px;
      border: 1.5px solid #0f172a;
      background: #ffffff;
    }
    .prompts-list {
      display: flex;
      flex-direction: column;
      gap: 10px;
    }
    .prompt-card {
      border: 1px solid #cbd5e1;
      border-radius: 6px;
      padding: 10px 12px;
    }
    .prompt-q {
      display: flex;
      gap: 8px;
      font-size: 12px;
      font-weight: 600;
      color: #000000;
      text-align: left;
    }
    .prompt-num {
      font-family: monospace;
      font-weight: 700;
    }
    .prompt-words {
      font-size: 10.5px;
      color: #475569;
      margin-top: 4px;
      padding-left: 24px;
      text-align: left;
    }
    .notes-area {
      margin-top: 8px;
    }
    .notes-label {
      display: block;
      font-size: 10px;
      color: #64748b;
      margin-bottom: 4px;
    }
    .note-line {
      border-bottom: 1px solid #cbd5e1;
      height: 20px;
    }
    .avoid-break {
      break-inside: avoid;
      page-break-inside: avoid;
    }
    @media print {
      body {
        padding: 0;
      }
      .no-print {
        display: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="page-wrap">
    <div class="toolbar no-print">
      <p class="toolbar-hint">${escapeHtml(toolbarHint)}</p>
      <button type="button" class="toolbar-btn" onclick="window.print()">${escapeHtml(toolbarBtnLabel)}</button>
    </div>

    <header class="doc-header avoid-break">
      <div>
        <p class="doc-kicker">${escapeHtml(sheetTitle)}</p>
        <div class="meta-row">
          <span class="level-box">${escapeHtml(unit.level)}</span>
          <span>${escapeHtml(t.dashboard.unitLabel)} ${escapeHtml(unit.unitNumber)}</span>
          <span>·</span>
          <span>${escapeHtml(topicText)}</span>
        </div>
        <h1 dir="ltr" class="doc-title">${escapeHtml(unit.title)}</h1>
        <p class="grammar-line"><strong>${escapeHtml(t.dashboard.grammarFocus)}:</strong> ${escapeHtml(grammarText)}</p>
      </div>
      <div class="learner-fields">
        <p>${escapeHtml(t.print.nameLine)}: ________________________</p>
        <p>${escapeHtml(t.print.dateLine)}: ______________</p>
      </div>
    </header>

    ${bodyHtml}
  </div>
</body>
</html>`;
}

export function downloadPrintableHtml(
  unit: LessonUnit,
  uiLang: UiLang,
  t: Translations,
  mode: 'unit' | 'practice-sheet',
): void {
  const html = buildPrintableHtml(unit, uiLang, t, mode);
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  const suffix = mode === 'practice-sheet' ? 'practice-sheet' : 'worksheet';
  link.href = url;
  link.download = `read-to-speak-${unit.level.toLowerCase()}-unit-${unit.unitNumber}-${suffix}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
