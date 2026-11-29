import {html, escapeHtml as esc} from '../../../packages/ui/services/dom.js';
import {calcLesson} from '../../../packages/practice/src/calc-lesson.js';
import {
  renderActionButton as button,
  renderPageHeading as heading,
} from '../components/page-markup.js';

export function renderCalcLesson(
  stepIndex: number,
  selectedAnswer: number | null,
) {
  const step = calcLesson.steps[stepIndex];
  const rows = calcLesson.rows.map(row =>
    row.map((value, columnIndex) =>
      stepIndex && columnIndex === 2 ? value.trim() : value,
    ),
  );
  const header = heading(
    'ПРАКТИКА С ПОЯСНЕНИЯМИ',
    calcLesson.title,
    'Один небольшой файл, семь шагов. Только приёмы из памятки преподавателя',
  );
  const columns = ['Код', 'Товар', 'Категория'];
  if (stepIndex >= 3) columns.push('Позиция');
  if (stepIndex >= 4) columns.push('Ключ');
  return html`${header}
    <div class="lesson-layout">
      <nav class="panel lesson-nav" aria-label="Шаги урока">
        ${calcLesson.steps
          .map((item, index) => {
            const selected = index === stepIndex;
            return html`<button
              data-action="lesson-step"
              data-step="${index}"
              class="lesson-step ${selected ? 'selected' : ''}"
              ${selected ? 'aria-current="step"' : ''}
            >
              <span>${String(index + 1).padStart(2, '0')}</span
              >${esc(item.title)}
            </button>`;
          })
          .join('')}
      </nav>
      <section class="panel lesson-body">
        <div class="lesson-heading">
          <span class="pill subtle"
            >Шаг ${stepIndex + 1} из ${calcLesson.steps.length}</span
          ><span>${esc(step.target)}</span>
        </div>
        <h2>${esc(step.title)}</h2>
        <ol class="lesson-instructions">
          ${step.instructions.map(item => html`<li>${esc(item)}</li>`).join('')}
        </ol>
        ${
          step.formula
            ? html`<pre
                  class="lesson-formula"
                ><code>${esc(step.formula)}</code></pre>
                <p class="small-note">
                  В английской версии: ИНДЕКС называется INDEX, ПОИСКПОЗ
                  называется MATCH
                </p>`
            : ''
        }
        <p class="lesson-reason">${esc(step.why)}</p>
        <div class="lesson-example table-scroll">
          <table class="data-table" aria-label="Пример данных урока">
            <thead>
              <tr>
                ${columns.map(name => html`<th>${name}</th>`).join('')}
              </tr>
            </thead>
            <tbody>
              ${rows
                .map(row => {
                  const positionCell =
                    stepIndex >= 3
                      ? html`<td>
                          ${calcLesson.categories.findIndex(category => category[1] === row[2]) + 1}
                        </td>`
                      : '';
                  const keyCell =
                    stepIndex >= 4
                      ? html`<td>
                          ${calcLesson.categories.find(category => category[1] === row[2])?.[0]}
                        </td>`
                      : '';
                  return html`<tr>
                    <td>${esc(row[0])}</td>
                    <td>${esc(row[1])}</td>
                    <td class="lesson-cell">${esc(row[2])}</td>
                    ${positionCell}${keyCell}
                  </tr>`;
                })
                .join('')}
            </tbody>
          </table>
        </div>
        ${
          stepIndex >= 2
            ? html`<div class="lesson-dictionary">
                <b>Справочник «Категории»</b>
                ${calcLesson.categories
                  .map(([id, name]) => html`<span>${id}: ${esc(name)}</span>`)
                  .join('')}
              </div>`
            : ''
        }
        <fieldset class="lesson-question">
          <legend>${esc(step.question)}</legend>
          <div class="actions">
            ${step.options
              .map((option, index) =>
                button(
                  'lesson-answer',
                  esc(option),
                  selectedAnswer === index ? 'primary' : 'secondary',
                  `data-answer="${index}" aria-pressed="${selectedAnswer === index}"`,
                ),
              )
              .join('')}
          </div>
          ${
            selectedAnswer !== null
              ? html`<p role="status">
                  ${selectedAnswer === step.answer ? 'Верно' : 'Пока нет'}.
                  ${esc(step.explanation)}
                </p>`
              : ''
          }
        </fieldset>
        <div class="lesson-controls actions">
          ${button(
            'lesson-prev',
            'Предыдущий шаг',
            'secondary',
            stepIndex === 0 ? 'disabled' : '',
          )}
          ${button(
            'lesson-next',
            'Следующий шаг',
            'primary',
            stepIndex === calcLesson.steps.length - 1 ? 'disabled' : '',
          )}
        </div>
      </section>
    </div> `;
}
