const fill = (el, props, children) => {
  for (const [k, v] of Object.entries(props ?? {})) {
    if (v === false || v == null) continue;
    if (k === 'on') for (const [ev, fn] of Object.entries(v)) el.addEventListener(ev, fn);
    else if (k === 'disabled' || k === 'checked') el[k] = v;
    else el.setAttribute(k, v === true ? '' : v);
  }
  el.append(...children.flat(Infinity).filter((c) => c != null && c !== false));
  return el;
};
/** h('div.clase', { attrs, on: {} }, ...hijos). El texto siempre va como nodo de texto. */
export function h(tag, props, ...children) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (classes.length) el.className = classes.join(' ');
  return fill(el, props, children);
}
/** Lo mismo, para SVG. */
export function s(tag, props, ...children) {
  const [name, ...classes] = tag.split('.');
  const el = document.createElementNS('http://www.w3.org/2000/svg', name);
  if (classes.length) el.setAttribute('class', classes.join(' '));
  return fill(el, props, children);
}
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
