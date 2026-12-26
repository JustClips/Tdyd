// Quote form: the size question follows the chosen job, answers are checked in
// place, and success is only shown when the server really accepted the request.

type Job = { id: string; ask: string; options: string[] };

export function setupQuote(form: HTMLFormElement) {
  const jobs: Job[] = JSON.parse(form.dataset.jobs!);
  const endpoint = form.dataset.endpoint || null;
  const size = form.querySelector<HTMLSelectElement>('#size')!;
  const sizeLabel = form.querySelector<HTMLLabelElement>('label[for="size"]')!;
  const result = form.querySelector<HTMLElement>('[data-result]')!;
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]')!;
  const done = document.querySelector<HTMLElement>('[data-quote-done]')!;

  function showJob(id: string) {
    const job = jobs.find((j) => j.id === id);
    if (!job) return;
    sizeLabel.textContent = job.ask;
    size.replaceChildren(new Option('Choose one', ''), ...job.options.map((o) => new Option(o, o)));
  }

  function pick(id: string) {
    const radio = form.querySelector<HTMLInputElement>(`input[name="job"][value="${CSS.escape(id)}"]`);
    if (!radio) return;
    radio.checked = true;
    setError('job', '');
    showJob(id);
  }

  form.addEventListener('change', (e) => {
    const el = e.target as HTMLInputElement;
    if (el.name === 'job') pick(el.value);
  });

  // "Quote for a workplace" and friends fill in the first answer.
  for (const link of document.querySelectorAll<HTMLElement>('[data-job]')) {
    link.addEventListener('click', () => pick(link.dataset.job!));
  }

  function setError(name: string, message: string) {
    const slot = form.querySelector<HTMLElement>(`#${name}-error`)!;
    slot.textContent = message;
    for (const field of form.querySelectorAll<HTMLElement>(`[name="${name}"]`)) {
      if (message) field.setAttribute('aria-invalid', 'true');
      else field.removeAttribute('aria-invalid');
    }
  }

  const checks: Record<string, (v: string) => string> = {
    job: (v) => (v ? '' : 'Choose what needs cleaning.'),
    size: (v) => (v ? '' : 'Choose the closest answer.'),
    name: (v) => (v.trim() ? '' : 'Enter your name.'),
    phone: (v) => (v.replace(/\D/g, '').length >= 7 ? '' : 'Enter a phone number we can call, with area code.'),
  };

  form.addEventListener('input', (e) => {
    const { name } = e.target as HTMLInputElement;
    const slot = form.querySelector<HTMLElement>(`#${name}-error`);
    if (slot?.textContent && checks[name]) setError(name, checks[name](String(new FormData(form).get(name) ?? '')));
  });

  function say(kind: 'error' | 'draft', text: string) {
    result.dataset.kind = kind;
    result.textContent = text;
  }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const data = new FormData(form);
    result.textContent = '';
    let firstBad = '';
    for (const [name, check] of Object.entries(checks)) {
      const message = check(String(data.get(name) ?? ''));
      setError(name, message);
      if (message && !firstBad) firstBad = name;
    }
    if (firstBad) return form.querySelector<HTMLElement>(`[name="${firstBad}"]`)!.focus();

    if (!endpoint) {
      return say('draft', 'Nothing was sent. This form is not connected yet: set formEndpoint in src/site.ts.');
    }

    submit.disabled = true;
    submit.textContent = 'Sending';
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify(Object.fromEntries(data)),
      });
      if (!response.ok) throw new Error(String(response.status));
      form.hidden = true;
      done.hidden = false;
      done.focus();
    } catch {
      say('error', 'Your request was not sent. Check your connection and try again, or call us.');
    } finally {
      submit.disabled = false;
      submit.textContent = 'Get a quote';
    }
  });
}
