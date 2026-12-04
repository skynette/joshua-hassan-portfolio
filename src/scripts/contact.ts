// Contact form: validates in the browser, posts JSON to the Worker at /api/contact.

const form = document.getElementById('form') as HTMLFormElement;
const note = document.getElementById('fnote') as HTMLElement;
const button = form.querySelector('.send') as HTMLButtonElement;

const MESSAGES = {
  name: 'Add your name so I know who to reply to.',
  email: 'Enter an email address like name@example.com.',
  message: 'Tell me a bit more, at least a sentence.',
} as const;
type Field = keyof typeof MESSAGES;

const EMAIL_RE = /^[^\s@<>()",;:]+@[^\s@<>()",;:]+\.[^\s@<>()",;:]{2,}$/;

function setError(field: Field, on: boolean) {
  const input = form.elements.namedItem(field) as HTMLInputElement | HTMLTextAreaElement;
  input.setAttribute('aria-invalid', String(on));
  (document.getElementById(`err-${field}`) as HTMLElement).textContent = on ? MESSAGES[field] : '';
}

function validate(data: Record<Field, string>): Field[] {
  const bad: Field[] = [];
  if (!data.name.trim()) bad.push('name');
  if (!EMAIL_RE.test(data.email.trim())) bad.push('email');
  if (data.message.trim().length < 10) bad.push('message');
  return bad;
}

const setNote = (text: string, kind: '' | 'ok' | 'bad' = '') => {
  note.textContent = text;
  note.className = `note ${kind}`.trim();
};

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(form);
  const data = {
    name: String(fd.get('name') ?? ''),
    email: String(fd.get('email') ?? ''),
    message: String(fd.get('message') ?? ''),
  };
  const bad = validate(data);
  (Object.keys(MESSAGES) as Field[]).forEach((f) => setError(f, bad.includes(f)));
  if (bad.length) {
    (form.elements.namedItem(bad[0]) as HTMLElement).focus();
    setNote('');
    return;
  }

  button.disabled = true;
  button.textContent = 'Sending…';
  setNote('');
  try {
    const res = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ ...data, hp_extra_note: String(fd.get('hp_extra_note') ?? '') }),
      signal: AbortSignal.timeout(15000),
    });
    const body = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string; field?: Field };
    if (res.ok && body.ok) {
      form.reset();
      setNote("Sent. I'll reply to your email soon.", 'ok');
      button.textContent = 'Enquiry sent';
      setTimeout(() => {
        button.textContent = 'Send enquiry';
        button.disabled = false;
      }, 4000);
      return;
    }
    if (res.status === 422 && body.field && body.field in MESSAGES) {
      setError(body.field, true);
      setNote('');
    } else if (res.status === 429) {
      setNote('Too many messages in a minute. Wait a moment and send again.', 'bad');
    } else {
      setNote("That didn't send. Try again, or message me on LinkedIn.", 'bad');
    }
  } catch {
    setNote("That didn't send. Check your connection and try again.", 'bad');
  }
  button.textContent = 'Send enquiry';
  button.disabled = false;
});

export {};
