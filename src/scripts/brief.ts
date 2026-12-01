/** Бриф: ответы складываются в сообщение для WhatsApp. Ничего не отправляется без самого человека. */

async function copy(text: string, btn: HTMLElement, done: string) {
  const was = btn.textContent;
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const t = document.createElement('textarea');
    t.value = text;
    t.style.position = 'fixed';
    t.style.opacity = '0';
    document.body.append(t);
    t.select();
    document.execCommand('copy');
    t.remove();
  }
  btn.textContent = done;
  setTimeout(() => (btn.textContent = was), 1800);
}

export function mountBrief(form: HTMLFormElement) {
  const out = form.querySelector<HTMLElement>('[data-brief-text]')!;
  const send = form.querySelector<HTMLAnchorElement>('[data-brief-send]')!;
  const { whatsapp, hello, copied } = form.dataset as Record<string, string>;

  const compose = () => {
    const lines: string[] = [];
    form.querySelectorAll('fieldset').forEach((f) => {
      const on = [...f.querySelectorAll<HTMLInputElement>('input:checked')];
      if (on.length) lines.push(`${on[0].dataset.label}: ${on.map((i) => i.value).join(', ')}`);
    });
    const note = (form.elements.namedItem('note') as HTMLTextAreaElement).value.trim();
    return [hello, '', ...lines, ...(note ? [lines.length ? '' : null, note] : [])].filter((l) => l !== null).join('\n').trim();
  };

  const update = () => {
    const text = compose();
    out.textContent = text;
    send.href = `${whatsapp}?text=${encodeURIComponent(text)}`;
  };
  form.addEventListener('input', update);
  form.addEventListener('submit', (e) => e.preventDefault());
  // повторный щелчок по выбранному радио снимает выбор
  form.querySelectorAll<HTMLInputElement>('input[type=radio]').forEach((r) => {
    let was = false;
    r.addEventListener('pointerdown', () => (was = r.checked));
    r.addEventListener('click', () => {
      if (was) {
        r.checked = false;
        was = false;
        update();
      }
    });
  });
  form.querySelector<HTMLElement>('[data-brief-copy]')!.addEventListener('click', (e) => {
    void copy(`${compose()}`, e.currentTarget as HTMLElement, copied);
  });
  update();
}
