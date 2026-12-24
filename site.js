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



{
  const panel = document.querySelector(".decision");
  const numbers = [...panel.querySelectorAll('input[type=number]')];
  const errorsIncreased = panel.querySelector('.guard input');
  const result = panel.querySelector('output');
  const local = (en,ar) => arabic ? ar : en;
  const quantity = new Intl.NumberFormat(local('en','ar'), {maximumFractionDigits:2});
  function showEstimate(){
    const display = (value,note) => {
      result.querySelector('strong').textContent = value;
      result.querySelector('span').textContent = note;
    };
    const invalid = numbers.find(n=>!n.validity.valid);
    if(invalid){
      display(local('Check the numbers','راجع الأرقام'),local('Use a whole number from '+invalid.min+' to '+invalid.max+' for '+invalid.parentElement.textContent.toLowerCase()+'.','أدخل عددًا صحيحًا من '+invalid.min+' إلى '+invalid.max+' في خانة '+invalid.parentElement.textContent+'.'));
      return;
    }
    const [total,saved,support] = numbers.map(n=>n.valueAsNumber);
    const minutes = total * (saved-support);
    const amount = quantity.format(Math.abs(minutes)/60);
    const label = minutes === 0 ? local('No time saved','لم نوفّر وقتًا') :
      minutes > 0 ? local(amount+' '+(minutes===60?'hour':'hours')+' saved per month','التوفير الشهري بالساعات · '+amount) :
      local(amount+' extra '+(minutes===-60?'hour':'hours')+' per month','العبء الشهري الإضافي بالساعات · '+amount);
    display(label, errorsIncreased.checked ?
      local('Pause here. Fix the new errors and repeat the test before expanding.','نتوقّف هنا ونعالج الأخطاء الجديدة ثم نعيد التجربة قبل التوسّع.') :
      minutes<=0 ? local('Keep the old process for now. Ask support which step is creating the extra work.','نُبقي على المسار السابق مؤقّتًا ونسأل فريق الدعم عن الخطوة التي تستهلك وقته.') :
      local('Test with a second partner. Check that their first order also arrives sooner before rolling this out.','نجرّب مع شريك ثانٍ ونتحقّق من أنّ طلبه الأوّل يصل في وقت أقصر قبل تعميم التغيير.'));
  }
  panel.addEventListener('input',showEstimate);
  panel.querySelector('button').addEventListener('click',()=>{
    numbers.forEach(n=>n.value=n.defaultValue);
    errorsIncreased.checked=false;
    showEstimate();
  });
  panel.hidden=false;
  showEstimate();
}
{
  const paper = document.querySelector('.paper');
  paper.hidden = false;
  paper.addEventListener('click',()=>{
    const invalid = document.querySelector('.drivers input:invalid');
    if(invalid){ invalid.reportValidity(); return; }
    document.body.classList.add("pilotprint");
    window.print();
  });
}
{
  const printGuide = document.querySelector('.orgpaper');
  printGuide.hidden = false;
  printGuide.addEventListener('click',()=>{
    document.body.classList.add('orgprint');
    window.print();
  });
  document.querySelector('.paper').addEventListener('click',()=>document.body.classList.remove('orgprint'),true);
  window.addEventListener('afterprint',()=>document.body.classList.remove('orgprint'));
}
{
  const team=document.querySelector('.snapshots');
  const caption=team.querySelector('.reflection'), end=caption.textContent;
  team.querySelector('.eras').hidden=false;
  for (const button of team.querySelectorAll('button')) {
    button.addEventListener('click',()=>{
      const first=button.dataset.era==='before';
      team.querySelectorAll('button').forEach(el=>el.setAttribute('aria-pressed',String(el===button)));
      team.querySelector('.startteam').hidden=!first;
      team.querySelector('#after-team').hidden=first;
      caption.textContent=first?(arabic?'بدأنا بلوحة مشتركة توضّح من يتولّى كلّ مهمّة.':'Our first change was a shared board that made the person responsible visible.'):end;
      schedule();
    });
  }
}
{
  const queue=document.querySelector('.queue');
  const buttons=queue.querySelectorAll('button');
  const status=queue.querySelector('output');
  const mixed=status.innerText;
  buttons.forEach((button,index)=>button.addEventListener('click',()=>{
    buttons.forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    queue.classList.toggle('separate',index===1);
    status.textContent=index===0?mixed:arabic?'تظهر الشحنتان الكبيرتان فقط في قائمة الفريق.':'Both large items are in the team’s own queue.';
  }));
}
{
  const form=document.querySelector('.guide');
  const rulePrint=()=>document.body.classList.remove('ruleprint');
  const fill=()=>form.querySelectorAll('input').forEach(input=>{
    const val=input.value.trim();
    input.setCustomValidity(val?'':arabic?'أكمل الحقل':'Fill in this field');
    form.querySelector('[data-k="'+input.name+'"]').textContent=val||'…';
  });
  form.addEventListener('input',fill);
  form.addEventListener('reset',()=>requestAnimationFrame(fill));
  form.addEventListener('submit',e=>e.preventDefault());
  form.querySelector('.save').addEventListener('click',()=>{
    fill();
    if(!form.reportValidity())return;
    document.body.classList.remove('orgprint');
    document.body.classList.add('ruleprint');
    window.print();
  });
  document.querySelectorAll('.orgpaper,.paper').forEach(b=>b.addEventListener('click',rulePrint,true));
  window.addEventListener('afterprint',rulePrint);
  form.hidden=false;
  fill();
}

{
 const bio=document.querySelector('.savebio');
 const resetPrint=()=>document.body.classList.remove('pilotprint','ruleprint','orgprint');
 bio.hidden=false;
 bio.addEventListener('click',()=>{resetPrint();window.print()});
 window.addEventListener('afterprint',resetPrint);
 for (const button of document.querySelectorAll('.orgpaper,.save')) button.addEventListener('click',()=>document.body.classList.remove('pilotprint'),true);
}
