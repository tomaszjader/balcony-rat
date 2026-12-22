'use strict';
const $ = selector => document.querySelector(selector);
document.documentElement.classList.add('js');

const lang = document.documentElement.lang;
const en = lang === 'en';
const zh = lang === 'zh-Hans';
const locale = en ? 'en-GB' : zh ? 'zh-CN' : 'pl-PL';
const translate = (pl, english, chinese) => en ? english : zh ? chinese : pl;
const scriptURL = document.currentScript.src;
const toggle = $('.toggle');
const nav = $('#nav');
const narrow = matchMedia('(max-width: 900px)');
function menu(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open', open);
}
function fitMenu() {
  toggle.hidden = !narrow.matches;
  menu(false);
}
fitMenu();
narrow.addEventListener('change', fitMenu);
toggle.onclick = () => menu(!nav.classList.contains('open'));
document.addEventListener('click', event => {
  if (!toggle.contains(event.target)) menu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    menu(false);
    toggle.focus();
  }
});
$('header').addEventListener('focusout', event => {
  if (!$('header').contains(event.relatedTarget)) menu(false);
});

// A scroll event updates the requested time. Only one seek runs at a time.
const reel = $('.reel');
const stage = $('.stage');
const video = $('video');
const listen = $('#listen');
const listenLabel = $('#listen b').textContent;
const strip = $('.strip');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let playing = false, target = 0, queued = false, broken = false;
function loadScene() {
  if (!video.hasAttribute('src')) {
    video.preload = 'auto';
    video.src = new URL('szczury.mp4', scriptURL).href;
  }
}
function showProgress(ratio) {
  strip.style.setProperty('--played', (100 * ratio) + '%');
  $('#time').textContent = '0:0' + Math.floor(5 * ratio);
}
function seek() {
  if (!playing && !video.seeking && video.readyState >= 1 && Number.isFinite(video.duration)) {
    const time = target * Math.max(0, video.duration - 0.06);
    if (Math.abs(video.currentTime - time) > 0.025) video.currentTime = time;
  }
}
function stopScene() {
  playing = false;
  video.pause();
  video.muted = true;
  listen.setAttribute('aria-pressed', 'false');
  $('#listen b').textContent = listenLabel;
  showProgress(target);
  seek();
}
function syncScroll() {
  queued = false;
  const box = reel.getBoundingClientRect();
  const header = $('header').offsetHeight;
  const distance = Math.max(1, box.height - stage.offsetHeight);
  target = reduced.matches ? 0 : Math.max(0, Math.min(1, (header - box.top) / distance));
  if (playing && (box.bottom < header || box.top > innerHeight)) stopScene();
  if (!playing) {
    showProgress(target);
    seek();
  }
}
function onScroll() {
  if (!queued) requestAnimationFrame(syncScroll);
  queued = true;
}
function configureScene() {
  if (playing) stopScene();
  const scrub = !reduced.matches && !broken;
  reel.classList.toggle('scrub', scrub);
  strip.hidden = !scrub;
  listen.hidden = broken;
  if (scrub) loadScene();
  syncScroll();
}
video.addEventListener('loadedmetadata', syncScroll);
video.addEventListener('loadeddata', () => video.classList.add('ready'));
video.addEventListener('seeked', seek);
video.addEventListener('timeupdate', () => {
  if (playing && video.duration) showProgress(video.currentTime / video.duration);
});
video.addEventListener('ended', stopScene);
video.addEventListener('error', () => {
  video.classList.remove('ready');
  broken = true;
  configureScene();
  $('#sound-status').textContent = translate('Nie udało się załadować filmu.', 'The film couldn’t load.', '短片加载失败。');
});
listen.onclick = async () => {
  if (playing) return stopScene();
  loadScene();
  playing = true;
  video.muted = false;
  video.currentTime = 0;
  listen.setAttribute('aria-pressed', 'true');
  $('#listen b').textContent = translate('Zatrzymaj', 'Stop', '停止');
  $('#sound-status').textContent = '';
  try {
    await video.play();
  } catch (error) {
    if (playing) {
      stopScene();
      $('#sound-status').textContent = translate('Nie udało się odtworzyć filmu. Spróbuj ponownie.', 'The film couldn’t play. Please try again.', '短片播放失败，请重试。');
    }
  }
};
window.addEventListener('scroll', onScroll, {passive: true});
window.addEventListener('resize', onScroll);
reduced.addEventListener('change', configureScene);
configureScene();


const chapter = document.querySelector(".cinema");

let frame = 0;

function renderFrame() {
  frame = 0;
  if (reduced.matches) return;
  const { top, height } = chapter.getBoundingClientRect();
  const travel = Math.max(1, height - chapter.firstElementChild.clientHeight);
  const progress = Math.min(1, Math.max(0, (document.querySelector("header").offsetHeight - top) / travel));
  chapter.style.setProperty("--progress", progress.toFixed(3));
  chapter.style.setProperty("--zoom", (1 + progress * 0.16).toFixed(3));
}

function requestFrame() {
  if (!frame) frame = requestAnimationFrame(renderFrame);
}

if (chapter) {
  addEventListener("scroll", requestFrame, { passive: true });
  addEventListener("resize", requestFrame);
  reduced.addEventListener("change", requestFrame);
  requestFrame();
}

// Distance is calculated in centimetres before converting the total to metres.
const calc = $('.calc');
const number = new Intl.NumberFormat(locale, {maximumFractionDigits: 2});
const meters = cm => number.format(cm / 100) + (zh ? ' 米' : ' m');
function calculate() {
  const size = $('#length').valueAsNumber;
  const count = $('#count').valueAsNumber;
  const rounds = $('#rounds').valueAsNumber;
  const lengthText = size + (zh ? ' 厘米' : ' cm');
  $('output[for=length]').textContent = lengthText;
  $('#length').setAttribute('aria-valuetext', lengthText);
  $('output[for=count]').textContent = count;
  $('output[for=rounds]').textContent = rounds;
  $('#total').textContent = meters(size * count * rounds);
  $('#lap').textContent = meters(size * count);
  $('#amount').textContent = count * rounds;
}
calc.addEventListener('input', calculate);
calc.addEventListener('reset', () => requestAnimationFrame(calculate));
calc.onsubmit = event => event.preventDefault();
calculate();

// The independent countdown uses a deadline so an inactive tab does not slow it down.
const play = $('#play');
const startLabel = play.textContent;
let lengthMs, remaining, deadline, tick;
function paintTimer() {
  const seconds = Math.ceil(remaining / 1000);
  $('#clock').textContent = [Math.floor(seconds / 60), seconds % 60]
    .map(x => String(x).padStart(2, '0')).join(':');
  $('progress').value = 1 - remaining / lengthMs;
}
function resetTimer() {
  clearInterval(tick);
  deadline = null;
  remaining = lengthMs;
  play.textContent = startLabel;
  $('#notice').textContent = '';
  paintTimer();
}
function updateTimer() {
  if (deadline === null) return;
  remaining = Math.min(lengthMs, Math.max(0, deadline - Date.now()));
  paintTimer();
  if (!remaining) {
    clearInterval(tick);
    deadline = null;
    play.textContent = translate('Jeszcze raz', 'Start again', '再来一次');
    $('#notice').textContent = translate('Koniec rundy! Pieprz znalazł miętę.', 'Time’s up! Pieprz found the mint.', '时间到！胡椒找到了薄荷。');
  }
}
play.onclick = () => {
  if (deadline !== null) {
    updateTimer();
    if (!remaining) return;
    clearInterval(tick);
    deadline = null;
    play.textContent = translate('Wznów', 'Resume', '继续');
    return;
  }
  if (!remaining) resetTimer();
  deadline = Date.now() + remaining;
  tick = setInterval(updateTimer, 250);
  play.textContent = translate('Pauza', 'Pause', '暂停');
};
$('#restart').onclick = resetTimer;
document.addEventListener('visibilitychange', updateTimer);

function chooseTime() {
  lengthMs = Number($('#minutes').value) * 60000;
  resetTimer();
}
$('#minutes').addEventListener('change', chooseTime);
chooseTime();
$('.timer').hidden = false;

// The draft stays in this browser until the visitor chooses how to use it.
const letter = $('#letter');
const statusText = $('#letter small');
const initialStatus = statusText.textContent;
letter.hidden = false;
function draft() {
  return $('#message').value.trim() + '\n\n' + $('#name').value.trim();
}
for (const field of [$('#message'), $('#name')]) {
  field.oninvalid = () => {
    if (!field.value.trim()) field.setCustomValidity(translate('Wpisz treść.', 'Please fill in this field.', '请填写此项。'));
  };
  field.oninput = () => {
    field.setCustomValidity(field.value.trim() ? '' : translate('Wpisz treść.', 'Please fill in this field.', '请填写此项。'));
    statusText.textContent = initialStatus;
  };
}
letter.onsubmit = event => {
  event.preventDefault();
  location.href = 'mailto:tomasz.jader@gmail.com?subject=BalconyRat&body=' + encodeURIComponent(draft());
};
$('#copy').onclick = async () => {
  if (!letter.reportValidity()) return;
  try {
    await navigator.clipboard.writeText(draft());
    statusText.textContent = translate('Skopiowano wiadomość z podpisem.', 'Message copied with your name.', '留言和署名已复制。');
  } catch {
    $('#message').select();
    statusText.textContent = translate('Zaznaczyliśmy treść bez podpisu. Skopiuj ją ręcznie.', 'The message is selected without your name. Please copy it manually.', '已选中留言正文，不含署名。请手动复制。');
  }
};
