const motion = matchMedia("(prefers-reduced-motion: reduce)");
const arabic = document.documentElement.lang === "ar";
const language = document.querySelector(".language");
const alternate = language.href;
function syncLanguage() {
  language.href = alternate + location.hash;
}
syncLanguage();
window.addEventListener("hashchange", syncLanguage);

const field = null;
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
      copied = document.execCommand("copy");
    } catch {
      // Leave the text selected for manual copying.
    }
  }
  const manual = arabic ? "النص محدّد. اختر «نسخ» من القائمة." : "Text selected. Choose Copy from the menu.";
  status.textContent = copied ? success : manual;
}

const command = document.querySelector(".terminal button");
command.hidden = false;
command.addEventListener("click", () => {
  copyText(
    document.querySelector(".terminal code"),
    document.querySelector(".terminal small"),
    arabic ? "تم نسخ الأمر." : "Command copied.",
  );
});

// Based on burawi/niqatless, javascript/nodejs/index.js
const dots = document.querySelector("#dots");
const equivalents = {
  أإآ: "ا",
  ءًٌٍَُِّْ: "",
  بنتث: "ٮ",
  خج: "ح",
  ذ: "د",
  ز: "ر",
  ش: "س",
  ض: "ص",
  ظ: "ط",
  غ: "ع",
  ف: "ڡ",
  ق: "ٯ",
  ة: "ه",
  ؤ: "و",
  يئ: "ى",
};
function renderText() {
  let value = dots.value.replace(/ن(?=\s|$)/g, "ں");
  for (const [set, replacement] of Object.entries(equivalents)) {
    value = value.replace(new RegExp("[" + set + "]", "g"), replacement);
  }
  const preview = document.querySelector(".niqatless span");
  preview.textContent = value;
  preview.style.fontSize = (value.length > 9 ? 10 : 15) + "cqw";
}
dots.oninput = renderText;
renderText();
const program = document.querySelector(".imliatJawa span");
const original = program.innerHTML;
const swap = document.querySelector("#codeSwap");
const label = swap.textContent;
swap.onclick = () => {
  const showJS = swap.textContent === label;
  program.innerHTML = showJS
    ? "<strong>const</strong> x = 10\n<strong>if</strong> (x == 10) {\n  x + 1\n}"
    : original;
  swap.textContent = showJS ? (arabic ? "اعرض العربية" : "Show Arabic") : label;
};
const play = document.querySelector("#sound");
const soundLabel = play.textContent;
const visual = document.querySelector(".podcast-maker");
let audio;
function stopSound() {
  if (audio) audio.close();
  audio = null;
  play.textContent = soundLabel;
  visual.classList.remove("playing");
  for (const bar of visual.children) bar.style.removeProperty("transform");
}
play.onclick = () => {
  if (audio) return stopSound();
  const ctx = (audio = new AudioContext());
  ctx.resume();
  play.textContent = arabic ? "إيقاف" : "Stop sample";
  visual.classList.add("playing");
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  analyser.smoothingTimeConstant = 0.72;
  analyser.connect(ctx.destination);
  const data = new Uint8Array(analyser.frequencyBinCount);
  function animate() {
    if (ctx !== audio || motion.matches) return;
    analyser.getByteFrequencyData(data);
    Array.from(visual.children).forEach((bar, i) => {
      const level = data[4 + (i % 35)] / 255;
      bar.style.transform = "scaleY(" + (0.38 + level * 1.36) + ")";
    });
    requestAnimationFrame(animate);
  }
  animate();
  const notes = [330, 494, 659, 740, 494, 659, 440, 330];
  notes.forEach((freq, i) => {
    const osc = ctx.createOscillator(),
      gain = ctx.createGain();
    osc.frequency.value = freq;
    const start = ctx.currentTime + i * 0.34;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.08, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.61);
    osc.connect(gain).connect(analyser);
    osc.start(start);
    osc.stop(start + 0.62);
    if (i === notes.length - 1)
      osc.onended = () => {
        if (audio === ctx) stopSound();
      };
  });
};
window.addEventListener("pagehide", stopSound);