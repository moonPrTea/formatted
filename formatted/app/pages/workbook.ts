import {html, escapeHtml as esc} from '../../../packages/ui/services/dom.js';
import {calcLesson} from '../../../packages/practice/src/calc-lesson.js';
import {
  renderActionButton as button,
  renderPageHeading as heading,
} from '../components/page-markup.js';

interface WorkbookPageState {
  stepIndex: number;
  isBusy: boolean;
  message: string;
  desktopAvailable: boolean;
}

export function renderWorkbookPage({
  stepIndex,
  isBusy,
  message,
  desktopAvailable,
}: WorkbookPageState) {
  const disabled = isBusy ? 'disabled' : '';
  return html`${heading('', 'Рабочая книга', '')}<label class="workbook-step"
      >Шаг урока<select name="workbook-step">
        ${calcLesson.steps
          .map(
            (step, index) =>
              html`<option
                value="${index}"
                ${index === stepIndex ? 'selected' : ''}
              >
                ${index + 1}. ${esc(step.title)}
              </option>`,
          )
          .join('')}
      </select></label
    >
    <section class="calc-launch">
      <div class="calc-option" data-workbook-section="editor">
        <h2>Редактор таблиц</h2>
        <p>Учебная книга с ИНДЕКС и ПОИСКПОЗ, без установки LibreOffice</p>
        ${
          desktopAvailable
            ? button('open-sheets', 'Открыть редактор таблиц', 'secondary')
            : '<p>Редактор запускается из desktop-приложения</p>'
        }
        <p class="small-note">Сохраняй книгу в файл через меню «Файл»</p>
      </div>
      <div class="calc-option" data-workbook-section="work">
        <h2>Выполнить самостоятельно</h2>
        <p>
          Одна рабочая книга на все шаги. Импортируй source.csv и скопируй
          данные на лист «Практика». Заполняй справочник и формулы сам, сохраняй
          книгу перед проверкой
        </p>
        <div class="actions">
          ${
            desktopAvailable
              ? button('calc-work', 'Открыть мою книгу', 'primary', disabled) +
                button(
                  'calc-check-work',
                  'Проверить этот шаг',
                  'secondary',
                  disabled,
                )
              : '<p>Рабочая книга и проверка доступны в desktop-приложении</p>'
          }
        </div>
        <p class="small-note">
          Можно сохранить как lesson.ods в той же папке. Для последнего шага
          сохрани рядом products.csv и categories.csv, UTF-8, разделитель ;.
          Исходный лист не меняй, рабочий лист сохраняй для проверки. На шагах с
          формулами проверяются ИНДЕКС и ПОИСКПОЗ с обычными ссылками на ячейки
        </p>
      </div>
      <div class="calc-option" data-workbook-section="examples">
        <h2>Пример в LibreOffice Calc</h2>
        <p>
          Python открывает учебную копию с выделенной ячейкой и листом
          «Подсказка». Каждый шаг независимый: свои изменения сохраняй отдельно,
          они не переносятся в следующий шаг
        </p>
        <div class="actions">
          ${
            desktopAvailable
              ? button(
                  'open-calc',
                  isBusy ? 'Открываем…' : 'Открыть шаг в Calc',
                  'primary',
                  disabled,
                ) +
                button(
                  'check-calc',
                  'Проверить Python и Calc',
                  'secondary',
                  disabled,
                )
              : '<span class="small-note">Открытие Calc доступно в desktop-приложении, не в браузерном превью</span>'
          }
          ${button('lesson-source', 'Скачать исходный CSV', 'secondary')}
        </div>
        <p class="small-note">
          Нужны Python 3.9+ и LibreOffice Calc. Урок не устанавливает программы,
          не управляет мышью и не меняет открытые документы. В режиме на время
          подсказки недоступны
        </p>
      </div>
    </section>
    <p
      class="calc-status"
      role="status"
      aria-live="polite"
      ${message ? '' : 'hidden'}
    >
      ${esc(message)}
    </p> `;
}
