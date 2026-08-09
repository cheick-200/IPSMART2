const CONFIG = {
  SCRIPT_URL: "https://script.google.com/macros/s/AKfycbwsNX64hniwgCRTlPDLUkZbNVBHvnGvG5MCLzwRCDVVUxwnFac_C4Mtv_aXHlNYqUfU/exec",
  RESET_DELAY_MS: 2500,
  CONFIG_POLL_MS: 4000
};

const form = document.getElementById('presenceForm');
const avisForm = document.getElementById('avisForm');
const avisCard = document.getElementById('avisCard');
const stub = document.getElementById('ticketStub');
const confirmBox = document.getElementById('confirmBox');
const avisConfirmBox = document.getElementById('avisConfirmBox');
const confirmNum = document.getElementById('confirmNum');
const submitBtn = document.getElementById('submitBtn');
const avisSubmitBtn = document.getElementById('avisSubmitBtn');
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

// Un seul de ces 3 états à la fois : sondage, inscription, ou fermé.
// Le sondage a sa propre carte claire (avisCard) ; le ticket noir (ticketBlock)
// sert uniquement à l'inscription et au message "fermé".
function renderMode(mode) {
  stub.classList.remove('confirmed');
  checkingBox.classList.remove('show');
  confirmBox.classList.remove('show');
  avisCard.classList.remove('submitted');
  avisConfirmBox.classList.remove('show');
  closedBox.classList.remove('show');
  form.style.display = 'none';
  avisCard.style.display = 'none';
  ticketBlock.style.display = 'none';

  if (heroSection) heroSection.style.display = '';

  if (mode === 'sondage') {
    avisCard.style.display = '';
    if (statusText) statusText.textContent = 'Sondage ouvert';
    if (statusDot) statusDot.style.background = '';
  } else if (mode === 'inscription') {
    ticketBlock.style.display = '';
    if (ticketInfo) ticketInfo.style.display = '';
    if (perfDivider) perfDivider.style.display = '';
    form.style.display = '';
    if (statusText) statusText.textContent = 'Enregistrement ouvert';
    if (statusDot) statusDot.style.background = '';
  } else {
    if (heroSection) heroSection.style.display = 'none';
    ticketBlock.style.display = '';
    if (ticketInfo) ticketInfo.style.display = 'none';
    if (perfDivider) perfDivider.style.display = 'none';
    stub.classList.add('confirmed');
    closedBox.classList.add('show');
    if (statusText) statusText.textContent = 'Inscriptions fermées';
    if (statusDot) statusDot.style.background = '#8f8d87';
    ticketBlock.classList.add('closed');
    return;
  }
  ticketBlock.classList.remove('closed');
}

function computeMode(cfg) {
  if (cfg.sondage_ouvert === true) return 'sondage';
  if (cfg.ouvert !== false) return 'inscription';
  return 'closed';
}

function colorizeTitle(text, neutral) {
  neutral = neutral || 'black';
  const half = Math.round(text.length / 2);
  const start = text.slice(0, half);
  const end = text.slice(half);
  return '<span style="color:' + neutral + '">' + start + '</span>' +
         '<span style="color:var(--crimson)">' + end + '</span>';
}

function colorizeStaticTitles() {
  const dark = [
    document.getElementById('ticketHeading'),
    document.getElementById('confirmTitle'),
    document.getElementById('closedTitle')
  ];
  dark.forEach(function (el) {
    if (el) el.innerHTML = colorizeTitle(el.textContent, 'black');
  });

  const light = [
    document.getElementById('avisTitle'),
    document.getElementById('avisConfirmTitle')
  ];
  light.forEach(function (el) {
    if (el) el.innerHTML = colorizeTitle(el.textContent, 'black');
  });
}
colorizeStaticTitles();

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
      renderMode(computeMode(cfg));
    })
    .catch(function (err) {
      console.warn('Chargement de la configuration impossible : ', err);
      if (!justSubmitted) renderMode('inscription');
    });
}

(function showCachedStateInstantly() {
  try {
    const cached = localStorage.getItem('ipsmart_cfg');
    if (cached) {
      const cfg = JSON.parse(cached);
      applyContent(cfg);
      renderMode(computeMode(cfg));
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
  form.style.display = 'none';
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

avisForm.addEventListener('submit', function (e) {
  e.preventDefault();

  const nom = document.getElementById('avisNom').value.trim();
  const reponse = document.getElementById('avisReponse').value;
  const commentaire = document.getElementById('avisCommentaire').value.trim();

  avisSubmitBtn.disabled = true;
  justSubmitted = true;

  const payload = {
    action: 'avis',
    nom: nom,
    reponse: reponse,
    commentaire: commentaire,
    horodatage: new Date().toISOString()
  };

  avisCard.classList.add('submitted');
  avisConfirmBox.classList.add('show');

  if (CONFIG.SCRIPT_URL) {
    fetch(CONFIG.SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    }).catch(function (err) { console.warn('Envoi du sondage : ', err); });
  }

  setTimeout(function () {
    window.location.reload();
  }, CONFIG.RESET_DELAY_MS);
});