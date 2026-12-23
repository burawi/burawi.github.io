const arabic = document.documentElement.lang === 'ar';
const language = document.querySelector('.language');
const alternate = language.href;
function syncLanguage() {
  language.href = alternate + location.hash;
}
syncLanguage();
window.addEventListener('hashchange', syncLanguage);

// The full sequence remains readable when scripting is unavailable.
for (const demo of document.querySelectorAll('.demo')) {
  const list = demo.querySelector('ol');
  const controls = document.createElement('div');
  controls.className = 'steps';
  controls.setAttribute('role', 'group');
  controls.setAttribute('aria-label', demo.querySelector('h4').textContent);
  const description = document.createElement('p');
  description.setAttribute('aria-live', 'polite');
  for (const item of list.children) {
    const button = document.createElement('button');
    button.type = 'button';
    button.append(...Array.from(item.querySelector('strong').childNodes));
    button.addEventListener('click', () => {
      for (const step of controls.children) {
        step.setAttribute('aria-pressed', String(step === button));
      }
      description.textContent = item.querySelector('p').textContent;
    });
    controls.append(button);
  }
  controls.firstChild.click();
  list.replaceWith(controls, description);
}

const field = document.querySelector('#intro');
const copy = document.querySelector('.referral button');
const mail = document.querySelector('.referral a');
const feedback = document.querySelector('.referral small');
const prefix = mail.href.split('&body=')[0];
function updateReferral() {
  feedback.textContent = '';
  copy.disabled = !field.value.trim();
  mail.href = prefix + '&body=' + encodeURIComponent(field.value);
}
field.addEventListener('input', updateReferral);
window.addEventListener('pageshow', updateReferral);
copy.hidden = false;
async function copyText(source, status, success) {
  let copied = false;
  try {
    await navigator.clipboard.writeText(source.value ?? source.textContent);
    copied = true;
  } catch {
    if (source === field) {
      field.focus();
      field.select();
    } else {
      window.getSelection().selectAllChildren(source);
    }
    try {
      copied = document.execCommand('copy');
    } catch {
      // Leave the text selected for manual copying.
    }
  }
  const manual = arabic ? 'النص محدّد. اختر «نسخ» من القائمة.' : 'Text selected. Choose Copy from the menu.';
  status.textContent = copied ? success : manual;
}

copy.addEventListener('click', () => {
  copyText(field, feedback, arabic ? 'تم نسخ الرسالة.' : 'Introduction copied.');
});

const command = document.querySelector('.terminal button');
command.hidden = false;
command.addEventListener('click', () => {
  copyText(document.querySelector('.terminal code'), document.querySelector('.terminal small'),
    arabic ? 'تم نسخ الأمر.' : 'Command copied.');
});
