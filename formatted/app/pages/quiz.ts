import type {Quiz} from '../../../packages/contracts/practice.js';
import {html, escapeHtml as esc} from '../../../packages/ui/services/dom.js';
import {FORMULA_SCOPE} from '../services/formula-questions.js';
import {questions, topics} from '../services/quiz.js';
import {renderIcon as icon} from '../components/icon-markup.js';
import {
  renderActionButton as button,
  renderPageHeading as heading,
} from '../components/page-markup.js';

export function renderQuizPage(quiz: Quiz | null) {
  if (!quiz)
    return html`${heading('', 'Блиц', '')}
      <div class="quiz-intro panel">
        <h2>Проверим знания</h2>
        <p>До 8 вопросов с разбором ответов</p>
        <form id="quiz-form">
          <label
            >Тема<select name="topic">
              <option>Все темы</option>
              ${topics.map(topic => html`<option>${topic}</option>`).join('')}
            </select></label
          ><button class="button primary" type="submit">
            Начать викторину
          </button>
        </form>
        <details class="quiz-help">
          <summary>О вопросах и подсказках</summary>
          <p>
            ${questions.length} вопроса в базе. Подсказки доступны;
            самостоятельные ответы отмечаются отдельно.
          </p>
          <p class="formula-scope">${FORMULA_SCOPE}</p>
        </details>
      </div>`;
  if (quiz.completed) {
    const correct = quiz.answers.filter(answer => answer.correct).length;
    const independent = quiz.answers.filter(
      answer => answer.correct && !answer.hint,
    ).length;
    const header = heading(
      'ЕЩЁ ОДИН ШАГ ВПЕРЁД',
      'Блиц завершён',
      'Правильный ответ важен. Понимание причины - ещё важнее.',
    );
    return html`${header}
      <section class="panel result-hero">
        <div class="result-score">
          ${correct}<span> / ${quiz.questions.length}</span>
        </div>
        <h2>
          ${correct === quiz.questions.length ? 'Отличный результат' : 'Есть что закрепить'}
        </h2>
        <p>
          Самостоятельно верных: ${independent}. С подсказкой:
          ${quiz.answers.filter(answer => answer.hint).length}
        </p>
        <div class="actions">
          ${button('new-quiz', 'Новый блиц', 'primary')}${button('view-generator', 'Перейти к практике', 'secondary')}
        </div>
      </section>
      <div class="section-heading"><h2>Разбор вопросов</h2></div>
      <div class="review-list">
        ${quiz.questions
          .map((question, answerIndex) => {
            const answer = quiz.answers[answerIndex];
            return html`<article class="panel review-item">
              ${icon(
                answer.correct ? 'check' : 'close',
                answer.correct ? 'green-text' : 'orange-text',
              )}
              <div>
                <h3>${esc(question.question)}</h3>
                <p>Твой ответ: ${esc(question.options[answer.choice])}</p>
                <p class="bright">${esc(question.explanation)}</p>
              </div>
            </article>`;
          })
          .join('')}
      </div>`;
  }
  const questionIndex = quiz.answers.length;
  const question = quiz.questions[questionIndex];
  const pending = quiz.pending;
  const header = heading(
    'ТРЕНИРУЕМ ПОНИМАНИЕ',
    'Блиц-викторина',
    'Думай о смысле данных. Не торопись.',
  );
  return html`${header}
    <section class="panel quiz-card">
      <div class="quiz-meta">
        <span class="pill subtle">${question.topic}</span
        ><span
          >Вопрос ${questionIndex + 1}
          <span class="muted">/ ${quiz.questions.length}</span></span
        >
      </div>
      <progress
        aria-label="Прогресс викторины"
        max="${quiz.questions.length}"
        value="${questionIndex}"
      ></progress>
      <h2>${esc(question.question)}</h2>
      <div class="answer-options">
        ${question.options
          .map((option, choiceIndex) => {
            const answerClass = pending
              ? choiceIndex === question.correct
                ? 'correct'
                : pending.choice === choiceIndex
                  ? 'incorrect'
                  : ''
              : '';
            return html`<button
              class="answer ${answerClass}"
              data-action="answer"
              data-choice="${choiceIndex}"
              ${pending ? 'disabled' : ''}
            >
              <span class="answer-letter"
                >${String.fromCharCode(65 + choiceIndex)}</span
              ><span>${esc(option)}</span
              >${pending && choiceIndex === question.correct ? icon('check') : ''}
            </button>`;
          })
          .join('')}
      </div>
      ${
        pending
          ? html`<div
              class="feedback ${pending.correct ? 'success' : 'try-again'}"
            >
              <strong
                >${pending.correct ? 'Верно. Вот почему:' : 'Разберём, почему иначе:'}</strong
              >
              <p>${esc(question.explanation)}</p>
            </div>`
          : quiz.hint
            ? html`<div class="hint-box">
                ${icon('help')}
                <p>${esc(question.hint)}</p>
              </div>`
            : ''
      }
      <div class="quiz-footer">
        ${
          !pending
            ? button(
                'hint',
                `${icon('help')} Подсказка`,
                'ghost',
                quiz.hint ? 'disabled' : '',
              )
            : '<span class="small-note">Знание закрепляется через объяснение</span>'
        }
        ${
          pending
            ? button(
                'next-question',
                questionIndex + 1 === quiz.questions.length
                  ? 'Завершить блиц'
                  : 'Следующий вопрос',
                'primary',
              )
            : '<span class="small-note">Выбери один ответ</span>'
        }
      </div>
    </section>`;
}
