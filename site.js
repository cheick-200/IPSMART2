const CONFIG = {
  SCRIPT_URL: "https://script.google.com/macros/s/AKfycbwsNX64hniwgCRTlPDLUkZbNVBHvnGvG5MCLzwRCDVVUxwnFac_C4Mtv_aXHlNYqUfU/exec",
  RESET_DELAY_MS: 2500,
  CONFIG_POLL_MS: 15000
};



const form = document.getElementById('presenceForm');
const avisForm = document.getElementById('avisForm');

const avisCard =
  document.getElementById('avisCard');

const stub =
  document.getElementById('ticketStub');

const confirmBox =
  document.getElementById('confirmBox');

const avisConfirmBox =
  document.getElementById('avisConfirmBox');

const confirmNum =
  document.getElementById('confirmNum');

const submitBtn =
  document.getElementById('submitBtn');

const avisSubmitBtn =
  document.getElementById('avisSubmitBtn');

const closedBox =
  document.getElementById('closedBox');

const checkingBox =
  document.getElementById('checkingBox');

const statusDot =
  document.getElementById('statusDot');

const statusText =
  document.getElementById('statusText');

const eventTitle =
  document.getElementById('eventTitle');

const eventDescription =
  document.getElementById('eventDescription');

const eventDate =
  document.getElementById('eventDate');

const eventLieu =
  document.getElementById('eventLieu');

const heroSection =
  document.getElementById('heroSection');

const ticketBlock =
  document.getElementById('ticketBlock');

const ticketInfo =
  document.getElementById('ticketInfo');

const perfDivider =
  document.getElementById('perfDivider');


let justSubmitted = false;




function setInvalid(fieldId, invalid) {

  const field =
    document.getElementById(fieldId);

  if (field) {
    field.classList.toggle(
      'invalid',
      invalid
    );
  }
}


function isValidEmail(value) {

  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    .test(value);
}


function isValidPhone(value) {

  return value
    .replace(/\D/g, '')
    .length >= 8;
}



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


  if (heroSection) {
    heroSection.style.display = '';
  }


 

  if (mode === 'sondage') {

    avisCard.style.display = '';

    if (statusText) {
      statusText.textContent =
        'Sondage ouvert';
    }

    if (statusDot) {
      statusDot.style.background = '';
    }

  }


  

  else if (mode === 'inscription') {

    ticketBlock.style.display = '';

    if (ticketInfo) {
      ticketInfo.style.display = '';
    }

    if (perfDivider) {
      perfDivider.style.display = '';
    }

    form.style.display = '';

    if (statusText) {
      statusText.textContent =
        'Enregistrement ouvert';
    }

    if (statusDot) {
      statusDot.style.background = '';
    }

  }


  

  else {

    if (heroSection) {
      heroSection.style.display = 'none';
    }

    ticketBlock.style.display = '';

    if (ticketInfo) {
      ticketInfo.style.display = 'none';
    }

    if (perfDivider) {
      perfDivider.style.display = 'none';
    }

    stub.classList.add('confirmed');

    closedBox.classList.add('show');

    if (statusText) {
      statusText.textContent =
        'Inscriptions fermées';
    }

    if (statusDot) {
      statusDot.style.background =
        '#8f8d87';
    }

    ticketBlock.classList.add('closed');

    return;
  }


  ticketBlock.classList.remove('closed');
}




function computeMode(cfg) {

  if (cfg.sondage_ouvert === true) {
    return 'sondage';
  }

  if (cfg.ouvert !== false) {
    return 'inscription';
  }

  return 'closed';
}




function colorizeTitle(text, neutral) {

  neutral = neutral || 'black';

  const len = text.length;
  const third = Math.round(len / 3);

  const start = text.slice(0, third);
  const middle = text.slice(third, len - third);
  const end = text.slice(len - third);


  return (
    '<span style="color:' +
    neutral +
    '">' +
    start +
    '</span>' +

    '<span style="color:var(--crimson)">' +
    middle +
    '</span>' +

    '<span style="color:' +
    neutral +
    '">' +
    end +
    '</span>'
  );
}


function colorizeStaticTitles() {

  const dark = [

    document.getElementById(
      'ticketHeading'
    ),

    document.getElementById(
      'confirmTitle'
    )
  ];


  dark.forEach(function (element) {

    if (element) {

      element.innerHTML =
        colorizeTitle(
          element.textContent,
          'white'
        );
    }
  });

  // "Inscriptions fermées" reste tout blanc (couleur CSS normale),
  // "Votre avis compte" et "Merci pour votre avis !" restent tout noirs
  // (couleur CSS normale) : on n'y touche pas ici.
}


colorizeStaticTitles();




function applyContent(cfg) {

  if (eventTitle && cfg.titre) {

    eventTitle.innerHTML =
      colorizeTitle(
        cfg.titre
      );
  }


  if (
    eventDescription &&
    cfg.description
  ) {

    eventDescription.textContent =
      cfg.description;
  }


  if (eventDate && cfg.date) {

    eventDate.textContent =
      cfg.date;
  }


  if (eventLieu && cfg.lieu) {

    eventLieu.textContent =
      cfg.lieu;
  }
}




async function loadConfig() {

  if (!CONFIG.SCRIPT_URL) {
    return;
  }


  try {

    const response =
      await fetch(
        CONFIG.SCRIPT_URL +
        '?action=config',
        {
          method: 'GET',

          cache: 'no-store',

          headers: {
            'Accept': 'application/json'
          }
        }
      );


    if (!response.ok) {

      throw new Error(
        'HTTP ' +
        response.status
      );
    }


    const cfg =
      await response.json();


    console.log(
      'Configuration reçue :',
      cfg
    );


    

    try {

      localStorage.setItem(
        'ipsmart_cfg',
        JSON.stringify(cfg)
      );

    } catch (error) {

      console.warn(
        'Impossible de sauvegarder le cache local.',
        error
      );
    }


   

    applyContent(cfg);


    if (!justSubmitted) {

      renderMode(
        computeMode(cfg)
      );
    }


  } catch (error) {

    console.warn(
      'Chargement configuration impossible :',
      error
    );


    

    try {

      const cached =
        localStorage.getItem(
          'ipsmart_cfg'
        );


      if (cached) {

        const cfg =
          JSON.parse(cached);

        applyContent(cfg);

        if (!justSubmitted) {

          renderMode(
            computeMode(cfg)
          );
        }

        return;
      }

    } catch (cacheError) {

      console.warn(
        'Cache local invalide.',
        cacheError
      );
    }


    

    if (!justSubmitted) {

      renderMode(
        'inscription'
      );
    }
  }
}





(function showCachedStateInstantly() {

  try {

    const cached =
      localStorage.getItem(
        'ipsmart_cfg'
      );


    if (!cached) {
      return;
    }


    const cfg =
      JSON.parse(cached);


    applyContent(cfg);

    renderMode(
      computeMode(cfg)
    );


  } catch (error) {

    console.warn(
      'Erreur cache local :',
      error
    );
  }

})();



loadConfig();




setInterval(
  loadConfig,
  CONFIG.CONFIG_POLL_MS
);




form.addEventListener(
  'submit',
  async function (e) {

    e.preventDefault();


    const nom =
      document
        .getElementById('nom')
        .value
        .trim();


    const profession =
      document
        .getElementById('profession')
        .value
        .trim();


    const residence =
      document
        .getElementById('residence')
        .value
        .trim();


    const telephone =
      document
        .getElementById('telephone')
        .value
        .trim();


    const email =
      document
        .getElementById('email')
        .value
        .trim();


    

    let valid = true;


    const phoneInvalid =
      telephone.length > 0 &&
      !isValidPhone(telephone);


    setInvalid(
      'f-telephone',
      phoneInvalid
    );


    if (phoneInvalid) {
      valid = false;
    }


    const emailInvalid =
      email.length > 0 &&
      !isValidEmail(email);


    setInvalid(
      'f-email',
      emailInvalid
    );


    if (emailInvalid) {
      valid = false;
    }


    if (!valid) {
      return;
    }


    submitBtn.disabled = true;

    justSubmitted = true;


    

    const payload = {

      nom: nom,

      profession: profession,

      residence: residence,

      telephone: telephone,

      email: email,

      horodatage:
        new Date().toISOString()
    };


    

    const num =
      Math.floor(
        100000 +
        Math.random() * 900000
      );


    confirmNum.textContent =
      'N° ' + num;


    stub.classList.add(
      'confirmed'
    );


    form.style.display =
      'none';


    confirmBox.classList.add(
      'show'
    );


    

    if (CONFIG.SCRIPT_URL) {

      try {

        
        await fetch(
          CONFIG.SCRIPT_URL,
          {
            method: 'POST',

            mode: 'no-cors',

            headers: {
              'Content-Type':
                'text/plain;charset=utf-8'
            },

            body:
              JSON.stringify(payload)
          }
        );


        console.log(
          'Inscription envoyée.'
        );


      } catch (error) {

        console.warn(
          'Envoi inscription :',
          error
        );
      }
    }


    
    setTimeout(
      function () {

        window.location.reload();

      },
      CONFIG.RESET_DELAY_MS
    );

  }
);




avisForm.addEventListener(
  'submit',
  async function (e) {

    e.preventDefault();


    const nom =
      document
        .getElementById('avisNom')
        .value
        .trim();


    const reponse =
      document
        .getElementById('avisReponse')
        .value;


    const commentaire =
      document
        .getElementById('avisCommentaire')
        .value
        .trim();


    avisSubmitBtn.disabled =
      true;


    justSubmitted =
      true;


    

    const payload = {

      action: 'avis',

      nom: nom,

      reponse: reponse,

      commentaire: commentaire,

      horodatage:
        new Date().toISOString()
    };


    

    avisCard.classList.add(
      'submitted'
    );


    avisConfirmBox.classList.add(
      'show'
    );



    if (CONFIG.SCRIPT_URL) {

      try {

        await fetch(
          CONFIG.SCRIPT_URL,
          {
            method: 'POST',

            mode: 'no-cors',

            headers: {
              'Content-Type':
                'text/plain;charset=utf-8'
            },

            body:
              JSON.stringify(payload)
          }
        );


        console.log(
          'Avis envoyé.'
        );


      } catch (error) {

        console.warn(
          'Envoi avis :',
          error
        );
      }
    }


    
    setTimeout(
      function () {

        window.location.reload();

      },
      CONFIG.RESET_DELAY_MS
    );

  }
);