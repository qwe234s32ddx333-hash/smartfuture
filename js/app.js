const header = document.querySelector('header');
const navLinks = document.querySelectorAll('nav a');
const mobileLinks = document.querySelectorAll('#mobileMenu a');
const burger = document.querySelector('.burger');
const mobileMenu = document.getElementById('mobileMenu');
const revealItems = document.querySelectorAll('.reveal');
const counters = document.querySelectorAll('.count-up');
const form = document.getElementById('requestForm');
const calcForm = document.getElementById('calcForm');
const calcResult = document.getElementById('calcResult');
const calcWizard = document.getElementById('calcWizard');
const calcPanels = calcWizard ? calcWizard.querySelectorAll('.calc-panel') : [];
const calcProgressLabel = document.getElementById('calcProgressLabel');
const calcStepsGears = calcWizard ? calcWizard.querySelectorAll('.gear-step') : [];
const calcNext = document.getElementById('calcNext');
const calcPrev = document.getElementById('calcPrev');
const analogSwitch = document.getElementById('analogSwitch');
const analogSaving = document.getElementById('analogSaving');
const resultTotal = document.getElementById('calcTotal');
const resultSub = document.getElementById('calcSub');
const resultParts = document.getElementById('calcParts');
const resultWork = document.getElementById('calcWork');
const resultSave = document.getElementById('calcSave');
const visualDevice = document.getElementById('visualDevice');
const visualTip = document.getElementById('visualTip');
const slotForm = document.getElementById('slotForm');
const calcTipIssue = document.getElementById('calcTipIssue');
const calcTipResult = document.getElementById('calcTipResult');
const faqItems = document.querySelectorAll('.faq-item');
const statusInput = document.getElementById('statusInput');
const statusCheck = document.getElementById('statusCheck');
const statusResult = document.getElementById('statusResult');
const exitPopup = document.getElementById('exitPopup');
const popupClose = document.querySelector('.popup-close');
const popupForm = document.getElementById('popupForm');

window.addEventListener('scroll', () => {
  header.classList.toggle('scrolled', window.scrollY > 10);
  syncActiveLink();
});

function syncActiveLink() {
  const sections = ['top', 'promos', 'services', 'gallery', 'benefits', 'workflow', 'trust', 'reviews', 'pricing', 'calculator', 'blog', 'faq', 'contacts'];
  const scrollY = window.scrollY + 120;
  sections.forEach(id => {
    const el = document.getElementById(id) || document.querySelector(id === 'top' ? 'body' : '');
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const bottom = top + rect.height;
    const link = document.querySelector(`a[href="#${id}"]`);
    if (link && scrollY >= top && scrollY < bottom) {
      navLinks.forEach(l => l.classList.remove('active'));
      link.classList.add('active');
    }
  });
}

burger.addEventListener('click', () => {
  burger.classList.toggle('active');
  mobileMenu.classList.toggle('open');
  mobileMenu.style.maxHeight = mobileMenu.classList.contains('open') ? `${mobileMenu.scrollHeight}px` : '0px';
});

mobileLinks.forEach(link => link.addEventListener('click', () => {
  burger.classList.remove('active');
  mobileMenu.classList.remove('open');
  mobileMenu.style.maxHeight = '0px';
}));

const observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.15 });

revealItems.forEach(item => observer.observe(item));

// Анимация чисел в hero
if (counters.length) {
  const counterObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      const el = entry.target;
      const target = Number(el.dataset.countTo || 0);
      const suffix = el.dataset.suffix || '';
      const duration = 1400;
      const start = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - start) / duration, 1);
        const value = Math.floor(target * progress);
        el.textContent = `${value}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = `${target}${suffix}`;
        }
      };

      requestAnimationFrame(tick);
      counterObserver.unobserve(el);
    });
  }, { threshold: 0.4 });

  counters.forEach(c => counterObserver.observe(c));
}

form.addEventListener('submit', (e) => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(form).entries());
  form.reset();
  alert(`Заявка отправлена!\nИмя: ${data.name}\nТелефон: ${data.phone}`);
});

mobileMenu.style.maxHeight = '0px';

if (calcWizard) {
  const deviceBase = { phone: 1500, laptop: 2500, tablet: 1800, watch: 1400 };
  const issuePrices = { screen: 3500, battery: 2200, water: 4200, camera: 1800, port: 1600, audio: 1400 };
  const urgencyMultiplier = { standard: 1, express: 1.25 };

  const state = {
    step: 1,
    device: null,
    issues: [],
    urgency: 'standard',
    analog: false
  };

  const formatPrice = (v) => `${Math.round(v).toLocaleString('ru-RU')} ₽`;

  const setStep = (n) => {
    state.step = Math.min(Math.max(n, 1), 4);
    calcPanels.forEach(p => p.classList.toggle('active', Number(p.dataset.step) === state.step));
    calcStepsGears.forEach(g => g.classList.toggle('active', Number(g.dataset.step) <= state.step));
    if (calcProgressLabel) calcProgressLabel.textContent = state.step;
    calcPrev.disabled = state.step === 1;
    calcNext.textContent = state.step === 4 ? 'Готово' : 'Далее';
  };

  const vibrate = () => {
    if (navigator.vibrate) navigator.vibrate(8);
  };

  const updateIssuesTip = () => {
    if (!calcTipIssue) return;
    if (state.issues.includes('water')) {
      calcTipIssue.textContent = 'Pro tip: Не сушите феном. Принесите в течение 24 часов — шанс спасти данные >90%.';
    } else if (state.issues.includes('battery')) {
      calcTipIssue.textContent = 'Pro tip: Если батарея вздулась — не заряжайте устройство, приходите сразу.';
    } else if (state.issues.includes('screen')) {
      calcTipIssue.textContent = 'Pro tip: Снимите острые осколки, включите авторезервное копирование.';
    } else {
      calcTipIssue.textContent = 'Pro tip: Можно выбрать несколько проблем — учтём всё в расчёте.';
    }
  };

  const updateVisual = () => {
    if (!visualDevice) return;
    const issueMap = {
      screen: '.viz-screen',
      battery: '.viz-battery',
      water: '.viz-water',
      camera: '.viz-camera',
      port: '.viz-port',
      audio: '.viz-audio'
    };
    visualDevice.querySelectorAll('.viz-issue').forEach(el => el.classList.remove('active'));
    state.issues.forEach(key => {
      const sel = issueMap[key];
      if (sel) visualDevice.querySelector(sel)?.classList.add('active');
    });
    if (visualTip) {
      visualTip.textContent = state.issues.length ? 'Подсветили проблемные зоны. Итог обновится автоматически.' : 'Выберите проблему — подсветим, что чинить.';
    }
  };

  const recalc = () => {
    const base = deviceBase[state.device] || 0;
    const urgency = urgencyMultiplier[state.urgency] || 1;
    const issuesSum = state.issues.reduce((sum, key) => sum + (issuePrices[key] || 0), 0);
    const work = base * urgency + (state.issues.length ? 800 : 0);
    const analogSave = state.analog ? Math.round((issuesSum + work) * 0.12) : 0;
    const total = work + issuesSum - analogSave;

    const animate = (el, value) => {
      if (!el) return;
      const start = Number(el.dataset.value) || 0;
      const end = value;
      const duration = 680;
      const t0 = performance.now();
      const step = (now) => {
        const prog = Math.min((now - t0) / duration, 1);
        const current = start + (end - start) * prog;
        el.textContent = formatPrice(current);
        if (prog < 1) requestAnimationFrame(step);
        else el.dataset.value = end;
      };
      requestAnimationFrame(step);
    };

    animate(resultTotal, total);
    if (resultSub) resultSub.textContent = `Запчасти: ${formatPrice(issuesSum - analogSave)} • Работа: ${formatPrice(work)}`;
    if (resultParts) resultParts.textContent = formatPrice(issuesSum - analogSave);
    if (resultWork) resultWork.textContent = formatPrice(work);
    if (resultSave) resultSave.textContent = formatPrice(analogSave);
    if (analogSaving) analogSaving.textContent = state.analog ? 'Экономия 12%' : 'Экономия 0%';
  };

  const selectOption = (btn) => {
    const type = btn.dataset.type;
    const value = btn.dataset.value;
    if (type === 'device') {
      calcWizard.querySelectorAll('.device-card').forEach(b => b.classList.toggle('active', b === btn));
      state.device = value;
      setStep(2);
    }
    if (type === 'issue') {
      btn.classList.toggle('active');
      const val = btn.dataset.value;
      if (state.issues.includes(val)) {
        state.issues = state.issues.filter(i => i !== val);
      } else {
        state.issues.push(val);
      }
      updateIssuesTip();
      updateVisual();
    }
    if (type === 'urgency') {
      calcWizard.querySelectorAll('.urgency-card').forEach(b => b.classList.toggle('active', b === btn));
      state.urgency = value;
    }
    recalc();
    vibrate();
  };

  calcWizard.querySelectorAll('.option-card').forEach(btn => {
    btn.addEventListener('click', () => selectOption(btn));
  });

  if (analogSwitch) {
    analogSwitch.addEventListener('change', () => {
      state.analog = analogSwitch.checked;
      recalc();
      vibrate();
    });
  }

  if (calcNext && calcPrev) {
    calcNext.addEventListener('click', () => {
      if (state.step === 4) {
        if (visualTip) visualTip.textContent = 'Мы зафиксировали расчёт. Оставьте контакты — забронируем слот.';
      }
      setStep(state.step + 1);
    });
    calcPrev.addEventListener('click', () => setStep(state.step - 1));
  }

  if (slotForm) {
    slotForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = slotForm.querySelector('#slotName')?.value || 'Клиент';
      alert(`Слот забронирован!\nИмя: ${name}\nДата: ${slotForm.slotDate?.value || ''}\nВремя: ${slotForm.slotTime?.value || ''}`);
      if (navigator.vibrate) navigator.vibrate([20, 20]);
      slotForm.reset();
    });
  }

  setStep(1);
  recalc();
}

// FAQ аккордеон
faqItems.forEach(item => {
  const btn = item.querySelector('.faq-question');
  if (!btn) return;
  btn.addEventListener('click', () => {
    item.classList.toggle('open');
  });
});

// Статус заказа (демо-логика)
if (statusInput && statusCheck && statusResult) {
  const mockStatuses = ['Принят', 'В диагностике', 'В работе', 'Готов к выдаче'];
  statusCheck.addEventListener('click', () => {
    const id = statusInput.value.trim();
    if (!id) {
      statusResult.textContent = 'Введите номер заказа.';
      return;
    }
    const stage = id.length % mockStatuses.length;
    statusResult.textContent = `Статус: ${mockStatuses[stage]}`;
  });
}

// Попап при уходе
let popupShown = false;
const showPopup = () => {
  if (popupShown || !exitPopup) return;
  popupShown = true;
  exitPopup.setAttribute('aria-hidden', 'false');
};

document.addEventListener('mouseleave', (e) => {
  if (e.clientY <= 0) showPopup();
});

if (popupClose && exitPopup) {
  popupClose.addEventListener('click', () => exitPopup.setAttribute('aria-hidden', 'true'));
}

if (popupForm) {
  popupForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const data = Object.fromEntries(new FormData(popupForm).entries());
    exitPopup?.setAttribute('aria-hidden', 'true');
    alert(`Промокод отправлен на ${data.popupEmail}`);
    popupForm.reset();
  });
}

// Закрытие попапа по фону
if (exitPopup) {
  exitPopup.addEventListener('click', (e) => {
    if (e.target === exitPopup) exitPopup.setAttribute('aria-hidden', 'true');
  });
}
