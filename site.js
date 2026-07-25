const CONFIG = {
  SCRIPT_URL: "https://script.google.com/macros/s/AKfycbxleQ9W7A5cz5JjCLtnNJXQ-r-i1UaCkF8kHQ2UBa3cb5-NeJ4_BjAExP0sdwXCCQ_KNA/exec",
  RESET_DELAY_MS: 2500,
  CONFIG_POLL_MS: 4000
};

const form = document.getElementById('presenceForm');
const stub = document.getElementById('ticketStub');
const confirmBox = document.getElementById('confirmBox');
const confirmNum = document.getElementById('confirmNum');
const submitBtn = document.getElementById('submitBtn');
const closedBox = document.getElementById('closedBox');
const checkingBox = document.getElementById('checkingBox');
const statusDot = document.getElementById('statusDot');
const statusText = document.getElementById('statusText');

const eventTitle = document.getElementById('eventTitle');
const eventDescription = document.getElementById('eventDescription');
const eventDate = document.getElementById('eventDate');
const eventLieu = document.getElementById('eventLieu');
const heroSection = document.getElementById('heroSection');
const ticketBlock = document.getElementById('ticketBlock');
const ticketInfo = document.getElementById('ticketInfo');
const perfDivider = document.getElementById('perfDivider');

let justSubmitted = false;

function setInvalid(fieldId, invalid) {
  document.getElementById(fieldId).classList.toggle('invalid', invalid);
}

function isValidEmail(v) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
}

function isValidPhone(v) {
  return v.replace(/\D/g, '').length >= 8;
}

function showClosed() {
  stub.classList.add('confirmed');
  form.style.display = 'none';
  checkingBox.classList.remove('show');
  confirmBox.classList.remove('show');
  closedBox.classList.add('show');
  if (statusDot) statusDot.style.background = '#8f8d87';
  if (statusText) statusText.textContent = 'Inscriptions fermées';
  if (heroSection) heroSection.style.display = 'none';
  if (ticketInfo) ticketInfo.style.display = 'none';
  if (perfDivider) perfDivider.style.display = 'none';
  if (ticketBlock) ticketBlock.classList.add('closed');
}

function showOpen() {
  stub.classList.remove('confirmed');
  checkingBox.classList.remove('show');
  closedBox.classList.remove('show');
  form.style.display = '';
  if (statusDot) statusDot.style.background = '';
  if (statusText) statusText.textContent = 'Enregistrement ouvert';
  if (heroSection) heroSection.style.display = '';
  if (ticketInfo) ticketInfo.style.display = '';
  if (perfDivider) perfDivider.style.display = '';
  if (ticketBlock) ticketBlock.classList.remove('closed');
}

function colorizeTitle(text) {
  const len = text.length;
  const third = Math.round(len / 3);
  const start = text.slice(0, third);
  const middle = text.slice(third, len - third);
  const end = text.slice(len - third);
  return '<span style="color:black">' + start + '</span>' +
         '<span style="color:var(--crimson)">' + middle + '</span>' +
         '<span style="color:black">' + end + '</span>';
}

function applyContent(cfg) {
  if (eventTitle && cfg.titre) eventTitle.innerHTML = colorizeTitle(cfg.titre);
  if (eventDescription && cfg.description) eventDescription.textContent = cfg.description;
  if (eventDate && cfg.date) eventDate.textContent = cfg.date;
  if (eventLieu && cfg.lieu) eventLieu.textContent = cfg.lieu;
}

function loadConfig() {
  if (!CONFIG.SCRIPT_URL) return;
  fetch(CONFIG.SCRIPT_URL + '?action=config', { method: 'GET' })
    .then(function (res) { return res.json(); })
    .then(function (cfg) {
      try { localStorage.setItem('ipsmart_cfg', JSON.stringify(cfg)); } catch (err) {}
      applyContent(cfg);
      if (justSubmitted) return;
      if (cfg.ouvert === false) {
        showClosed();
      } else {
        showOpen();
      }
    })
    .catch(function (err) {
      console.warn('Chargement de la configuration impossible : ', err);
      if (!justSubmitted) showOpen();
    });
}





(function showCachedStateInstantly() {
  try {
    const cached = localStorage.getItem('ipsmart_cfg');
    if (cached) {
      const cfg = JSON.parse(cached);
      applyContent(cfg);
      if (cfg.ouvert === false) {
        showClosed();
      } else {
        showOpen();
      }
    }
  } catch (err) {}
})();

loadConfig();
setInterval(loadConfig, CONFIG.CONFIG_POLL_MS);

form.addEventListener('submit', function (e) {
  e.preventDefault();

  const nom = document.getElementById('nom').value.trim();
  const profession = document.getElementById('profession').value.trim();
  const residence = document.getElementById('residence').value.trim();
  const telephone = document.getElementById('telephone').value.trim();
  const email = document.getElementById('email').value.trim();

  let valid = true;
  setInvalid('f-telephone', telephone.length > 0 && !isValidPhone(telephone));
  if (telephone.length > 0 && !isValidPhone(telephone)) valid = false;
  setInvalid('f-email', email.length > 0 && !isValidEmail(email));
  if (email.length > 0 && !isValidEmail(email)) valid = false;
  if (!valid) return;

  submitBtn.disabled = true;
  justSubmitted = true;

  const payload = {
    nom: nom,
    profession: profession,
    residence: residence,
    telephone: telephone,
    email: email,
    horodatage: new Date().toISOString()
  };

  
  
  const num = Math.floor(100000 + Math.random() * 900000);
  confirmNum.textContent = 'N\u00b0 ' + num;
  stub.classList.add('confirmed');
  confirmBox.classList.add('show');

  if (CONFIG.SCRIPT_URL) {
    fetch(CONFIG.SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    }).catch(function (err) { console.warn('Envoi Google Sheets : ', err); });
  }

  setTimeout(function () {
    window.location.reload();
  }, CONFIG.RESET_DELAY_MS);
});