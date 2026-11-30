import type {
  PracticeSession,
  Dataset,
} from '../../../packages/contracts/practice.js';
import {gradeTasks} from '../../../packages/practice/src/generator.js';
import {html, escapeHtml as esc} from '../../../packages/ui/services/dom.js';
import {renderIcon as icon} from '../components/icon-markup.js';
import {
  renderActionButton as button,
  renderPageHeading as heading,
} from '../components/page-markup.js';
import {formatTime} from '../stores/session.js';
import {formatProgressDate} from './progress.js';
import {normalizationView} from './normalization.js';

export function renderPracticeReport(session: PracticeSession, data: Dataset) {
  const grades = gradeTasks(data, session.answers);
  const score = grades.filter(grade => grade.correct).length;
  const status = {
    running: 'Попытка идёт',
    submitted: 'Попытка завершена',
    expired: 'Время вышло',
    interrupted: 'Попытка прервана',
  }[session.status];
  const header = heading(
    'РАЗБОР ПРАКТИКИ',
    status,
    `${data.domain.name}, ${esc(session.config.seed)}, ${formatProgressDate(session.startedAt)}`,
    button('new-session', 'Новая попытка', 'primary'),
  );
  return html`${header}
    <div class="report-stats">
      <div class="panel">
        <span class="eyebrow">ВЫБОРКИ</span
        ><strong>${score}<small> / 3</small></strong>
        <p>Верных числовых ответов</p>
      </div>
      <div class="panel">
        <span class="eyebrow">ВРЕМЯ</span
        ><strong>${formatTime(session.finishedAt! - session.startedAt)}</strong>
        <p>Из ${session.minutes} минут</p>
      </div>
      <div class="panel">
        <span class="eyebrow">САМОПРОВЕРКА</span
        ><strong>${session.checks.length}<small> / 4</small></strong>
        <p>Отмечено тобой, не проверено автоматически</p>
      </div>
    </div>
    <div class="review-list">
      ${grades
        .map(
          (grade, index) =>
            html`<section class="panel review-item">
              ${icon(grade.correct ? 'check' : 'close', grade.correct ? 'green-text' : 'orange-text')}
              <div>
                <span class="eyebrow">ЗАДАНИЕ ${index + 1}</span>
                <h3>${esc(grade.prompt)}</h3>
                <div class="answer-comparison">
                  <span
                    >Твой ответ
                    <b>${esc(grade.submitted || 'Не указан')}</b></span
                  ><span>Верный ответ <b>${grade.answer}</b></span>
                </div>
                <p>${grade.explanation}</p>
              </div>
            </section>`,
        )
        .join('')}
    </div>
    ${normalizationView(data)}
    <section class="panel reflection">
      <h2>Объясни своё решение</h2>
      ${data.questions.map(question => html`<p>${esc(question)}</p>`).join('')}
      <div class="notice">
        Результат выборок не доказывает правильность нормализации. Открой свою
        .ods, проверь PK/FK и объясни зависимости. Официальные экзаменационные
        баллы не рассчитываются
      </div>
    </section>`;
}
