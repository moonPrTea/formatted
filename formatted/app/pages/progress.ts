import {escapeHtml, html} from '../../../packages/ui/services/dom.js';
import {
  progressAchievements,
  recentProgress,
  summarizeProgress,
  type ProgressEntry,
  type ProgressHistory,
} from '../stores/progress.js';
import {renderIcon as icon} from '../components/icon-markup.js';
import {renderPageHeading as heading} from '../components/page-markup.js';

interface EmptyHistoryMessage {
  title: string;
  description: string;
}

/** Formats the date shared by history rows and practice reports. */
export function formatProgressDate(time: number): string {
  return new Intl.DateTimeFormat('ru', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(time);
}

/** Renders history from prepared entries; the icon renderer supplies trusted SVG. */
export function renderHistoryTable(
  entries: readonly ProgressEntry[],
  icon: (name: string) => string,
  emptyMessage: EmptyHistoryMessage,
): string {
  if (!entries.length) {
    return html`<div class="panel history-panel">
      <div class="empty-state">
        ${icon('chart')}
        <h3>${escapeHtml(emptyMessage.title)}</h3>
        <p>${escapeHtml(emptyMessage.description)}</p>
      </div>
    </div>`;
  }
  return html`<div class="panel history-panel">
    <div class="table-scroll">
      <table class="history-table">
        <thead>
          <tr>
            <th>ПОПЫТКА</th>
            <th>ДАТА</th>
            <th>РЕЗУЛЬТАТ</th>
            <th>СТАТУС</th>
          </tr>
        </thead>
        <tbody>
          ${entries
            .map(
              entry =>
                html`<tr>
                  <td>
                    <div class="history-name">
                      ${icon(entry.kind === 'quiz' ? 'quiz' : 'database')}
                      <div>
                        ${
                          entry.kind === 'practice'
                            ? html`<button
                                class="text-button history-link"
                                data-action="open-report"
                                data-id="${escapeHtml(entry.id)}"
                              >
                                ${escapeHtml(entry.name)}
                              </button>`
                            : escapeHtml(entry.name)
                        }<small>${escapeHtml(entry.subtitle)}</small>
                      </div>
                    </div>
                  </td>
                  <td>${formatProgressDate(entry.time)}</td>
                  <td><b>${escapeHtml(entry.result)}</b></td>
                  <td>
                    <span class="pill subtle">${escapeHtml(entry.badge)}</span>
                  </td>
                </tr>`,
            )
            .join('')}
        </tbody>
      </table>
    </div>
  </div>`;
}

export function renderProgressHistory(progress: ProgressHistory, limit = 100) {
  return renderHistoryTable(recentProgress(progress, limit), icon, {
    title: 'Здесь начнётся твоя история',
    description: 'Пройди первый блиц или закончи практическую попытку',
  });
}

export function renderProgressPage(
  progress: ProgressHistory & {exports: number},
) {
  const summary = summarizeProgress(progress);
  const achievements = progressAchievements(progress);
  return html`${heading('НЕ ТОЛЬКО ЦИФРЫ', 'Твой прогресс', 'Отмечаем практику и самостоятельность. Не выдаём активность за освоение.')}
    <div class="achievement-grid">
      ${achievements
        .map(
          ({name, description, icon: iconName, value, goal}) =>
            html`<article
              class="panel achievement ${value === goal ? 'earned' : ''}"
            >
              <div class="badge-art">${icon(iconName)}</div>
              <div class="achievement-copy">
                <div class="achievement-title">
                  <h3>${name}</h3>
                  <span class="achievement-status"
                    >${value === goal ? `${icon('check')} Открыто` : `${value} / ${goal}`}</span
                  >
                </div>
                <p>${description}</p>
                <progress
                  aria-label="${name}"
                  value="${value}"
                  max="${goal}"
                ></progress>
              </div>
            </article>`,
        )
        .join('')}
    </div>
    <div class="section-heading">
      <div>
        <h2>История занятий</h2>
        <p>
          ${summary.answered} ответов в завершённых блицах, ${progress.exports}
          сохранений учебных файлов
        </p>
      </div>
    </div>
    ${renderProgressHistory(progress)}`;
}
