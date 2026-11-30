import type {Config, Dataset} from '../../../packages/contracts/practice.js';
import {
  domains,
  sourceFiles,
} from '../../../packages/practice/src/generator.js';
import {html, escapeHtml as esc} from '../../../packages/ui/services/dom.js';
import {renderIcon as icon} from './icon-markup.js';
import {renderActionButton as button} from './page-markup.js';

export function renderConfigFields(
  config: Config,
  delimiter: string,
  {duration = false} = {},
) {
  return html`<label
      >Предметная область<select name="domain">
        ${domains.map(domain => html`<option value="${domain.id}" ${config.domain === domain.id ? 'selected' : ''}>${domain.name}</option>`).join('')}
      </select></label
    >
    <div class="field-row">
      <label
        >Строк операций<input
          name="size"
          type="number"
          min="20"
          max="500"
          value="${config.size}"
          required /></label
      ><label
        >Сложность<select name="difficulty">
          <option
            value="basic"
            ${config.difficulty === 'basic' ? 'selected' : ''}
          >
            Light
          </option>
          <option
            value="medium"
            ${config.difficulty === 'medium' ? 'selected' : ''}
          >
            Medium
          </option>
          <option
            value="advanced"
            ${config.difficulty === 'advanced' ? 'selected' : ''}
          >
            Hard
          </option>
        </select></label
      >
    </div>
    <label
      >Код для повторного открытия
      <div class="seed-field">
        <input
          name="seed"
          value="${esc(config.seed)}"
          maxlength="40"
          pattern="(?:[A-Za-z0-9_]|-)+"
          required
        /><button
          type="button"
          data-action="random-seed"
          aria-label="Новый случайный код"
          title="Новый случайный код"
        >
          ${icon('shuffle')}
        </button>
      </div></label
    ><label
      >Формат набора<select name="generatorVersion">
        <option value="2" ${config.generatorVersion !== 1 ? 'selected' : ''}>
          3 CSV, цель 12 таблиц
        </option>
        <option value="1" ${config.generatorVersion === 1 ? 'selected' : ''}>
          Старый вариант, 1 CSV
        </option>
      </select></label
    >${
      duration
        ? '<label>Лимит времени, минут<input name="minutes" type="number" min="1" max="240" value="45" required></label>'
        : html`<label
            >Разделитель CSV<select name="delimiter">
              <option value=";" ${delimiter === ';' ? 'selected' : ''}>
                Точка с запятой ;
              </option>
              <option value="," ${delimiter === ',' ? 'selected' : ''}>
                Запятая ,
              </option>
            </select></label
          >`
    }`;
}

export function renderExportActions(
  dataset: Dataset,
  desktopAvailable: boolean,
) {
  return desktopAvailable
    ? button('export', `${icon('download')} Сохранить набор`, 'primary')
    : html`<div class="actions">
        ${sourceFiles(dataset)
          .map(source =>
            button(
              'download',
              `${icon('download')} ${esc(source.name)}`,
              'primary',
              `data-file="${source.name}"`,
            ),
          )
          .join(
            '',
          )}${button('download', 'Задание', 'secondary', 'data-file="assignment.md"')}${button('download', 'Параметры', 'ghost', 'data-file="variant.json"')}
      </div>`;
}
