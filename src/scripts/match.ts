/** Счёт подбора Qadam: та же формула и округление, что в services/internal/domain/match.go. */
export function mountMatch(root: HTMLElement) {
  const form = root.querySelector('form')!;
  const ring = root.querySelector<SVGCircleElement>('[data-ring]')!;
  const score = root.querySelector<HTMLElement>('[data-score]')!;
  const list = root.querySelector<HTMLElement>('[data-reasons]')!;
  const note = root.querySelector<HTMLElement>('[data-note]')!;

  const update = () => {
    const on = [...form.querySelectorAll<HTMLInputElement>('input:checked')];
    const none = on.some((i) => Number(i.value) < 0);
    const total = none ? 0 : Math.floor(Math.min(100, on.reduce((s, i) => s + Number(i.value), 0)) + 0.5);
    const ok = on.map((i) => i.dataset.ok).filter(Boolean).slice(0, 4) as string[];
    const no = on.map((i) => i.dataset.no).filter(Boolean).slice(0, 2) as string[];
    score.textContent = String(total);
    ring.style.strokeDasharray = `${total} 100`;
    list.replaceChildren(
      ...(none ? [] : ok).map((x) => li(x, '')),
      ...no.map((x) => li(x, 'w')),
    );
    const text = none ? root.dataset.none! : total < 45 ? root.dataset.low! : '';
    note.hidden = !text;
    note.textContent = text;
  };
  const li = (text: string, cls: string) => {
    const el = document.createElement('li');
    el.textContent = text;
    el.className = cls;
    return el;
  };
  form.addEventListener('input', update);
  update();
}
