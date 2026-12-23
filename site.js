const arabic = document.documentElement.lang === "ar";
const language = document.querySelector(".language");
const alternate = language.href;
function syncLanguage() {
  language.href = alternate + location.hash;
}
syncLanguage();
window.addEventListener("hashchange", syncLanguage);

const field = document.querySelector("#intro");
const copy = document.querySelector(".referral button");
const mail = document.querySelector(".referral a");
const feedback = document.querySelector(".referral small");
const prefix = mail.href.split("&body=")[0];
function updateReferral() {
  feedback.textContent = "";
  copy.disabled = !field.value.trim();
  mail.href = prefix + "&body=" + encodeURIComponent(field.value);
}
field.addEventListener("input", updateReferral);
window.addEventListener("pageshow", updateReferral);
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
      copied = document.execCommand("copy");
    } catch {
      // Leave the text selected for manual copying.
    }
  }
  const manual = arabic ? "النص محدّد. اختر «نسخ» من القائمة." : "Text selected. Choose Copy from the menu.";
  status.textContent = copied ? success : manual;
}

copy.addEventListener("click", () => {
  copyText(field, feedback, arabic ? "تم نسخ الرسالة." : "Introduction copied.");
});

const command = document.querySelector(".terminal button");
command.hidden = false;
command.addEventListener("click", () => {
  copyText(
    document.querySelector(".terminal code"),
    document.querySelector(".terminal small"),
    arabic ? "تم نسخ الأمر." : "Command copied.",
  );
});

// Keep text and outcomes available at every scroll position.
const motion = matchMedia("(prefers-reduced-motion: reduce)");
const stages = [...document.querySelectorAll(".stage")];
const faces = document.querySelectorAll(".faces i");
const path = document.querySelector("#road");
const rider = document.querySelector("#rider");
const length = path.getTotalLength();
const clamp = (n) => Math.max(0, Math.min(1, n));
let pending = false;
function draw() {
  pending = false;
  document.body.style.setProperty(
    "--read",
    clamp(scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)),
  );
  for (const stage of stages) {
    const rect = stage.getBoundingClientRect();
    const p = motion.matches
      ? 1
      : clamp((innerHeight - rect.top) / Math.min(rect.height * 1.16, innerHeight * 0.79));
    if (p > 0.12) stage.classList.add("entered");
    stage.classList.toggle("waiting", !stage.classList.contains("entered"));
    if (stage.progress === p) continue;
    stage.progress = p;
    stage.style.setProperty("--p", p);
    if (stage.parentElement.id === "armada") {
      faces.forEach((face, i) => face.style.setProperty("--rise", i < 3 ? 1 : clamp(p * 5 - i * 0.21)));
    }
    if (stage.parentElement.id === "wassala") {
      const point = path.getPointAtLength(length * p);
      rider.setAttribute("transform", "translate(" + point.x + " " + point.y + ")");
    }
  }
}
function schedule() {
  if (!pending) requestAnimationFrame(draw);
  pending = true;
}
window.addEventListener("scroll", schedule, { passive: true });
window.addEventListener("resize", schedule);
window.addEventListener("pageshow", schedule);
document.fonts.ready.then(schedule);
motion.addEventListener("change", schedule);
new ResizeObserver(schedule).observe(document.body);
draw();

const screenImage = document.querySelector("#screen");
const choices = document.querySelectorAll("[data-screen]");
for (const btn of choices)
  btn.addEventListener("click", () => {
    for (const other of choices) other.setAttribute("aria-pressed", String(other === btn));
    screenImage.src = btn.dataset.screen;
    screenImage.alt = btn.textContent;
    screenImage.classList.remove("fresh");
    void screenImage.offsetWidth;
    screenImage.classList.add("fresh");
  });
const modal = document.querySelector("dialog");
document.querySelector(".zoom").onclick = () => {
  const large = modal.querySelector("img");
  large.src = screenImage.src;
  large.alt = screenImage.alt;
  modal.showModal();
};
modal.onclick = (e) => {
  if (e.target !== modal.querySelector("img")) modal.close();
};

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
