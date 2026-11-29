import {html} from '../../../packages/ui/services/dom.js';

export const formatCaption = (text: string) =>
  String(text).replace(/\.\s*$/, '');

export const renderActionButton = (
  action: string,
  text: string,
  kind = '',
  extra = '',
) =>
  html`<button class="button ${kind}" data-action="${action}" ${extra}>
    ${text}
  </button>`;

export function renderPageHeading(
  eyebrow: string,
  title: string,
  description: string,
  action = '',
) {
  return html`<div class="page-heading">
    <div>
      <div class="eyebrow">${eyebrow}</div>
      <h1>${formatCaption(title)}</h1>
      <p>${formatCaption(description)}</p>
    </div>
    ${action}
  </div>`;
}
