// Guru — shared front-end behaviour (no backend; state kept in localStorage
// purely so this static demo can show what "logged in" looks like)

document.addEventListener('DOMContentLoaded', function () {

  var STORAGE_KEY = 'guru_nickname';

  function initials(name){
    return name.trim().charAt(0).toUpperCase() || 'G';
  }

  // ---- show the account pill instead of Log in / Sign up, if signed in ----
  var nickname = localStorage.getItem(STORAGE_KEY);
  var pill = document.querySelector('.user-pill');
  var guestActions = document.querySelector('.guest-actions');

  if (nickname && pill) {
    var nameEl = pill.querySelector('.user-pill-name');
    var avatarEl = pill.querySelector('.user-pill-avatar');
    if (nameEl) {
      nameEl.textContent = nickname;
      nameEl.title = nickname;
    }
    if (avatarEl) avatarEl.textContent = initials(nickname);
    pill.style.display = 'flex';
    if (guestActions) guestActions.style.display = 'none';
  }

  // ---- account menu dropdown (chevron button) ----
  var toggle = document.querySelector('.user-pill-toggle');
  var menu = document.querySelector('.user-pill-menu');
  if (toggle && menu) {
    toggle.addEventListener('click', function (e) {
      e.stopPropagation();
      menu.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (!menu.contains(e.target) && e.target !== toggle) {
        menu.classList.remove('open');
      }
    });
  }

  // ---- log out ----
  var logoutLink = document.querySelector('.user-pill-logout');
  if (logoutLink) {
    logoutLink.addEventListener('click', function (e) {
      e.preventDefault();
      localStorage.removeItem(STORAGE_KEY);
      window.location.href = 'index.html';
    });
  }

  // ---- download button (demo placeholder) ----
  var downloadBtn = document.querySelector('.user-pill-download');
  if (downloadBtn) {
    downloadBtn.addEventListener('click', function () {
      alert('Your data export would start here.');
    });
  }

  // ---- sign up form: capture first name as the nickname ----
  var signupForm = document.querySelector('#signup-form');
  if (signupForm) {
    signupForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var fname = document.querySelector('#fname');
      var nick = (fname && fname.value.trim()) || 'Guest';
      localStorage.setItem(STORAGE_KEY, nick);
      window.location.href = 'index.html';
    });
  }

  // ---- log in form: derive a nickname from the email address ----
  var loginForm = document.querySelector('#login-form');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var emailField = document.querySelector('#email');
      var raw = (emailField && emailField.value.split('@')[0].trim()) || 'Guest';
      var nick = raw.charAt(0).toUpperCase() + raw.slice(1);
      localStorage.setItem(STORAGE_KEY, nick);
      window.location.href = 'index.html';
    });
  }

  // ---- mobile hamburger menu ----
  var navToggle = document.querySelector('#nav-toggle');
  var mobileNav = document.querySelector('#mobile-nav');
  if (navToggle && mobileNav) {
    navToggle.addEventListener('click', function (e) {
      e.stopPropagation();
      mobileNav.classList.toggle('open');
    });
    document.addEventListener('click', function (e) {
      if (!mobileNav.contains(e.target) && e.target !== navToggle && !navToggle.contains(e.target)) {
        mobileNav.classList.remove('open');
      }
    });
  }

  // ---- select fields: keep a cyan highlight once the user picks an option ----
  document.querySelectorAll('.field select').forEach(function (select) {
    select.addEventListener('change', function () {
      select.classList.add('is-chosen');
    });
  });

  // ---- Ask Guru chat (demo only — no real AI, no server) ----
  var chatForm = document.querySelector('#chat-form');
  var chatBody = document.querySelector('#chat-body');
  var chatInput = document.querySelector('#chat-input');

  if (chatForm && chatBody && chatInput) {

    // A wide set of canned, keyword-matched replies covering all six subjects,
    // so the demo feels alive without needing any server or API key.
    var repliesByKeyword = [
      // Biology
      { match: /photosynthesis/i, reply: "Photosynthesis is how plants turn light into chemical energy. In short: chlorophyll absorbs sunlight, that energy splits water molecules, and the plant uses the released electrons — plus CO2 from the air — to build glucose, releasing oxygen as a byproduct." },
      { match: /cell|mitosis|dna|chromosome/i, reply: "Cells are the basic unit of life. During mitosis, a cell copies its DNA and divides into two identical daughter cells — this is how organisms grow and repair tissue. DNA itself is the coiled instruction manual stored in the nucleus." },
      { match: /ecosystem|food chain|food web/i, reply: "An ecosystem is a community of living things interacting with their environment. Energy flows through it via a food chain — producers (plants) are eaten by primary consumers, which are eaten by secondary consumers, and so on, with energy lost as heat at each step." },
      { match: /genetic|inherit|punnett/i, reply: "Genetics is about how traits pass from parents to offspring through genes. A Punnett square is a simple grid used to predict the possible gene combinations — and therefore traits — of offspring based on the parents' genes." },
      { match: /respiration|breathing/i, reply: "Cellular respiration is how cells release energy from glucose. It happens in the mitochondria: glucose + oxygen → carbon dioxide + water + energy (ATP) — essentially the reverse of photosynthesis." },
      { match: /evolution|natural selection/i, reply: "Evolution is the gradual change in species over generations. Natural selection drives it: individuals with traits better suited to their environment survive and reproduce more, passing those traits on more often." },

      // Chemistry
      { match: /atom|element|periodic/i, reply: "Every atom has a nucleus (protons + neutrons) surrounded by electrons. The periodic table arranges elements by atomic number, and elements in the same column (group) share similar chemical behaviour." },
      { match: /acid|base|ph\b/i, reply: "Acids release hydrogen ions (H+) in water and have a pH below 7; bases release hydroxide ions (OH−) and have a pH above 7. pH 7 is neutral, like pure water. Mixing an acid and a base causes neutralisation, forming water and a salt." },
      { match: /bond|covalent|ionic/i, reply: "Chemical bonds hold atoms together. Ionic bonds form when one atom gives up an electron to another (like sodium and chlorine in table salt). Covalent bonds form when atoms share electrons instead, which is common between non-metals." },
      { match: /balanc.*equation|chemical equation/i, reply: "Balancing a chemical equation means making sure the number of atoms of each element is equal on both sides, since matter can't be created or destroyed. You adjust the coefficients (the numbers in front of compounds) — never the subscripts — until both sides match." },
      { match: /state of matter|solid|liquid|gas\b/i, reply: "Matter exists as solid, liquid, or gas depending on how tightly its particles are packed and how much energy they have. Heating a solid gives particles enough energy to break free into a liquid, and further heating turns it into a gas." },

      // Physics
      { match: /newton|force|motion/i, reply: "Newton's laws describe how forces affect motion: an object stays at rest or in motion unless acted on by a force (1st law), force equals mass times acceleration — F = ma (2nd law), and every action has an equal and opposite reaction (3rd law)." },
      { match: /gravity/i, reply: "Gravity is the attractive force between any two masses. On Earth, it gives objects weight and pulls them toward the planet's center at roughly 9.8 m/s², which is why unsupported objects accelerate as they fall." },
      { match: /energy|work done|kinetic|potential/i, reply: "Energy is the capacity to do work. Kinetic energy is energy of motion (½mv²); potential energy is stored energy, like a ball held up high. Energy can change form but, by conservation of energy, the total amount stays constant." },
      { match: /circuit|voltage|current|resistance|ohm/i, reply: "In an electrical circuit, voltage is the 'push' driving charge, current is the flow of charge, and resistance opposes that flow. Ohm's law ties them together: Voltage = Current × Resistance (V = IR)." },
      { match: /wave|sound|frequency|wavelength/i, reply: "A wave transfers energy without transferring matter. Frequency is how many wave cycles pass a point per second (measured in Hz), and wavelength is the distance between two matching points on the wave — the two are inversely related for a given speed." },
      { match: /light|reflection|refraction/i, reply: "Reflection is light bouncing off a surface at the same angle it hit (angle of incidence = angle of reflection). Refraction is light bending as it passes between materials of different density, like air into water, because its speed changes." },

      // Mathematics
      { match: /algebra|equation|solve for/i, reply: "Algebra is about finding unknown values using equations. The core rule: whatever you do to one side of an equation, you must do to the other, so it stays balanced — that's how you isolate the variable you're solving for." },
      { match: /quadratic/i, reply: "A quadratic equation has the form ax² + bx + c = 0. You can solve it by factoring, completing the square, or using the quadratic formula: x = (−b ± √(b² − 4ac)) / 2a." },
      { match: /geometry|triangle|angle|circle theorem/i, reply: "Geometry deals with shapes, sizes, and angles. A key rule: the angles in any triangle always add up to 180°. Circles have their own set of theorems — for example, the angle at the center is twice the angle at the circumference." },
      { match: /fraction|percentage|ratio/i, reply: "Fractions, percentages, and ratios all describe parts of a whole in different formats. To convert a fraction to a percentage, divide the numerator by the denominator and multiply by 100." },
      { match: /trigonometry|sine|cosine|tangent/i, reply: "Trigonometry relates the angles and sides of a right-angled triangle using SOH-CAH-TOA: sine = opposite/hypotenuse, cosine = adjacent/hypotenuse, tangent = opposite/adjacent." },

      // Geography
      { match: /climate|weather/i, reply: "Weather is the short-term state of the atmosphere (today's rain or sunshine), while climate is the long-term average pattern of weather in a region over many years." },
      { match: /volcano|earthquake|plate tectonic/i, reply: "The Earth's crust is broken into tectonic plates that slowly move. Where they collide, spread apart, or slide past each other, you get earthquakes; where magma pushes through weak points, you get volcanoes." },
      { match: /population|urbanisation|urbanization/i, reply: "Population geography looks at how many people live where, and why. Urbanisation is the growing share of people living in cities rather than rural areas, often driven by better jobs and services in urban centers." },
      { match: /landform|erosion|river/i, reply: "Landforms like valleys and deltas are shaped over time by erosion (wearing away of rock and soil) and deposition (where that material is dropped elsewhere), often driven by rivers, wind, or ice." },

      // Agriculture
      { match: /soil/i, reply: "Soil is made of weathered rock, organic matter, water, and air. Its texture (sand, silt, clay content) and nutrient levels determine which crops grow best in it, and how well it holds water." },
      { match: /crop rotation/i, reply: "Crop rotation means growing different types of crops in the same field across seasons, rather than the same one repeatedly. It helps prevent soil nutrient depletion and reduces the build-up of pests and diseases tied to one crop." },
      { match: /fertiliser|fertilizer|nutrient/i, reply: "Fertilisers add nutrients — mainly nitrogen, phosphorus, and potassium (N-P-K) — back into soil to support plant growth, especially when natural soil fertility isn't enough for the crop being grown." },
      { match: /irrigation/i, reply: "Irrigation is artificially supplying water to crops instead of relying only on rainfall. Common methods include flood irrigation, sprinklers, and drip irrigation, which delivers water directly to plant roots with less waste." },
      { match: /livestock|animal husbandry/i, reply: "Animal husbandry is the practice of breeding and raising livestock for food, labour, or products like milk and wool, with attention to nutrition, health, and breeding to improve the herd over time." }
    ];

    var fallbackReplies = [
      "That's a great question. Could you tell me a bit more about what part you'd like explained — the definition, the reasoning, or a worked example?",
      "Good one. Let's break it down step by step — what have you learned about this topic so far?",
      "I can walk you through that. Are you looking for a quick answer, or the full explanation with the reasoning behind it?"
    ];

    function addBubble(text, who) {
      var bubble = document.createElement('div');
      bubble.className = 'bubble ' + who;
      bubble.textContent = text;
      chatBody.appendChild(bubble);
      chatBody.scrollTop = chatBody.scrollHeight;
      return bubble;
    }

    function pickReply(question) {
      for (var i = 0; i < repliesByKeyword.length; i++) {
        if (repliesByKeyword[i].match.test(question)) return repliesByKeyword[i].reply;
      }
      return fallbackReplies[Math.floor(Math.random() * fallbackReplies.length)];
    }

    chatForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var question = chatInput.value.trim();
      if (!question) return;

      addBubble(question, 'user');
      chatInput.value = '';

      var typingBubble = addBubble('Guru is typing…', 'bot');
      typingBubble.classList.add('typing');

      setTimeout(function () {
        typingBubble.remove();
        addBubble(pickReply(question), 'bot');
      }, 900);
    });
  }

});
