import { el } from './dom';

export interface Toasts {
  show(title: string, body?: string, seconds?: number): void;
}

export function createToasts(parent: HTMLElement): Toasts {
  const box = el('div', 'toasts');
  parent.appendChild(box);
  // sur un petit écran, une annonce à la fois : les suivantes attendent leur tour
  const room = () => (window.matchMedia?.('(max-width: 760px), (max-height: 520px)').matches ? 1 : 4);
  const waiting: (() => void)[] = [];
  let shown = 0;
  const next = () => {
    while (shown < room() && waiting.length > 0) waiting.shift()!();
  };
  return {
    show(title, body = '', seconds = 6) {
      waiting.push(() => {
        shown += 1;
        const toast = el('div', 'toast panel');
        toast.appendChild(el('b', '', title));
        if (body) toast.appendChild(el('p', '', body));
        box.appendChild(toast);
        let closed = false;
        const close = () => {
          if (closed) return;
          closed = true;
          toast.classList.add('leaving');
          setTimeout(() => {
            toast.remove();
            shown -= 1;
            next();
          }, 400);
        };
        toast.addEventListener('click', close);
        // quand d'autres annonces attendent, celle-ci ne s'attarde pas
        setTimeout(close, (waiting.length > 0 ? Math.min(seconds, 5) : seconds) * 1000);
      });
      next();
    },
  };
}
