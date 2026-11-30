import type {AppState} from '../../../packages/contracts/practice.js';
import {
  generateDataset,
  sourceFiles,
  checklist,
} from '../../../packages/practice/src/generator.js';
import {html, escapeHtml as esc} from '../../../packages/ui/services/dom.js';
import {renderIcon as icon} from '../components/icon-markup.js';
import {
  renderActionButton as button,
  renderPageHeading as heading,
} from '../components/page-markup.js';
import {
  renderConfigFields,
  renderExportActions,
} from '../components/dataset-controls.js';
import {remainingMs, formatTime} from '../stores/session.js';
import {renderPracticeReport} from './practice-report.js';

export function renderPracticePage(
  {
    session,
    config,
    delimiter,
  }: Pick<AppState, 'session' | 'config' | 'delimiter'>,
  desktopAvailable: boolean,
) {
  if (!session) {
    const header = heading(
      'САМОСТОЯТЕЛЬНЫЙ РЕЖИМ',
      'Практика на время',
      'Тренируй первую часть: три исходных CSV и 12 связанных таблиц',
    );
    return html`${header}
      <div class="practice-setup">
        <section class="panel">
          <div class="panel-title">
            ${icon('clock')}
            <h2>Новая попытка</h2>
          </div>
          <form id="practice-form">
            ${renderConfigFields(config, delimiter, {duration: true})}<button
              class="button primary full"
              type="submit"
            >
              Запустить таймер
            </button>
          </form>
          <p class="small-note">
            Таймер продолжает идти после закрытия приложения и во время сна.
            Паузы нет.
          </p>
        </section>
        <details class="practice-guide">
          <summary>Как проходит попытка</summary>
          <ol>
            <li>
              <strong>Забери исходники</strong>
              <p>Сохрани CSV и условия, открой данные в LibreOffice Calc</p>
            </li>
            <li>
              <strong>Нормализуй самостоятельно</strong>
              <p>
                Для нового формата выдели 12 таблиц, назначь PK и FK, сохрани
                .ods и отдельные CSV
              </p>
            </li>
            <li>
              <strong>Выполни выборки</strong>
              <p>Введи три числовых ответа и пройди чек-лист</p>
            </li>
            <li>
              <strong>Разбери результат</strong>
              <p>
                Ответы откроются после завершения. Схему оцениваешь
                самостоятельно
              </p>
            </li>
          </ol>
        </details>
      </div>`;
  }
  const data = generateDataset(session.config);
  if (session.status !== 'running') return renderPracticeReport(session, data);
  const timer = html`<div class="big-timer">
    ${icon('clock')}<span data-clock>${formatTime(remainingMs(session))}</span>
  </div>`;
  const header = heading(
    'ПОПЫТКА В ПРОЦЕССЕ',
    data.domain.name,
    `Вариант ${esc(session.config.seed)}, ${session.config.size} строк, работа в Calc`,
    timer,
  );
  return html`${header}<progress
      class="session-progress"
      max="${session.minutes * 60000}"
      value="${remainingMs(session)}"
      data-time-progress
    ></progress>
    <div class="practice-active">
      <div>
        <section class="panel">
          <div class="panel-title">
            <h2>01. Исходники и условия</h2>
            ${renderExportActions(data, desktopAvailable)}
          </div>
          <p>${esc(data.domain.description)}</p>
          <ul class="rules-list">
            ${sourceFiles(data)
              .map(
                source =>
                  html`<li>
                    ${source.name}: ${source.rows.length} строк, ${source.grain}
                  </li>`,
              )
              .join('')}
          </ul>
          <ul class="rules-list">
            ${data.rules.map(rule => html`<li>${esc(rule)}</li>`).join('')}
          </ul>
          <div class="small-note">
            ${session.exported ? 'Набор сохранён. Работай в отдельной книге, не меняй исходный CSV.' : 'Сначала сохрани набор. В нём нет готового решения.'}
          </div>
        </section>
        <section class="panel">
          <h2>02. Результаты выборок</h2>
          <p class="muted">Ответы проверятся только после завершения</p>
          <div class="task-inputs">
            ${data.tasks
              .map(
                (task, index) =>
                  html`<label class="task-input"
                    ><span><b>${index + 1}.</b> ${esc(task.prompt)}</span
                    ><input
                      type="text"
                      inputmode="numeric"
                      pattern="[0-9]+"
                      data-answer="${task.id}"
                      value="${esc(session.answers[task.id] ?? '')}"
                      placeholder="Целое число"
                      aria-label="Ответ на задание ${index + 1}"
                  /></label>`,
              )
              .join('')}
          </div>
        </section>
      </div>
      <aside class="panel checklist-panel">
        <span class="eyebrow">САМОПРОВЕРКА</span>
        <h2>03. Нормализация</h2>
        <p>Отметь только то, что действительно сделал</p>
        ${checklist
          .map(
            (text, index) =>
              html`<label class="check-item">
                <input
                  type="checkbox"
                  data-check="${index}"
                  ${session.checks.includes(index) ? 'checked' : ''}
                /><span>${text}</span>
              </label>`,
          )
          .join('')}
        <div class="notice">
          Это твоя самооценка. Приложение не проверяет структуру созданных
          таблиц
        </div>
        ${button('finish', 'Завершить попытку', 'primary full')}<small
          >Можно завершить раньше таймера</small
        >
      </aside>
    </div>`;
}
