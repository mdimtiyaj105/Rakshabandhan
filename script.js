(function(){
  'use strict';

  /* ============ NAVBAR SCROLL EFFECT ============ */
  var navbar = document.getElementById('navbar');
  window.addEventListener('scroll', function(){
    if(window.scrollY > 40){ navbar.classList.add('scrolled'); }
    else{ navbar.classList.remove('scrolled'); }
  }, { passive: true });

  /* ============ MOBILE MENU TOGGLE ============ */
  var hamburger = document.getElementById('hamburger');
  var navLinks = document.getElementById('navLinks');

  function closeMenu(){
    hamburger.classList.remove('active');
    navLinks.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }

  hamburger.addEventListener('click', function(){
    var isOpen = navLinks.classList.toggle('open');
    hamburger.classList.toggle('active', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  document.querySelectorAll('.nav-link').forEach(function(link){
    link.addEventListener('click', closeMenu);
  });

  /* ============ SMOOTH SCROLL (extra safety for older browsers) ============ */
  document.querySelectorAll('a[href^="#"]').forEach(function(anchor){
    anchor.addEventListener('click', function(e){
      var targetId = this.getAttribute('href');
      var target = document.querySelector(targetId);
      if(target){
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  /* ============ SCROLL REVEAL (IntersectionObserver) ============ */
  var revealEls = document.querySelectorAll('.reveal');
  if('IntersectionObserver' in window){
    var observer = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('in-view');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });

    revealEls.forEach(function(el){ observer.observe(el); });
  } else {
    revealEls.forEach(function(el){ el.classList.add('in-view'); });
  }

  /* ============ FLOATING PARTICLES (hearts, flowers, sparkles, petals) ============ */
  var particleLayer = document.getElementById('particle-layer');
  var particleIcons = ['❤️', '🌸', '✨', '🌺'];
  var maxParticles = window.innerWidth < 600 ? 10 : 18;

  function spawnParticle(){
    if(particleLayer.childElementCount >= maxParticles) return;
    var span = document.createElement('span');
    span.className = 'particle';
    span.textContent = particleIcons[Math.floor(Math.random() * particleIcons.length)];
    var left = Math.random() * 100;
    var duration = 9 + Math.random() * 9;
    var drift = (Math.random() * 80 - 40) + 'px';
    var size = 14 + Math.random() * 14;

    span.style.left = left + 'vw';
    span.style.fontSize = size + 'px';
    span.style.setProperty('--drift', drift);
    span.style.animationDuration = duration + 's';

    particleLayer.appendChild(span);

    setTimeout(function(){
      if(span.parentNode) span.parentNode.removeChild(span);
    }, duration * 1000 + 200);
  }

  // seed a few immediately, then spawn on interval
  for(var i = 0; i < 6; i++){
    setTimeout(spawnParticle, i * 500);
  }
  setInterval(spawnParticle, 1400);

  /* ============ MODAL LOGIC ============ */
  var modalOverlay = document.getElementById('modalOverlay');
  var openModalBtn = document.getElementById('openModalBtn');
  var modalCloseBtn = document.getElementById('modalCloseBtn');
  var modalHearts = document.getElementById('modalHearts');
  var lastFocusedEl = null;

  function fillModalHearts(){
    modalHearts.innerHTML = '';
    var icons = ['❤️', '✨', '🌸'];
    for(var i = 0; i < 10; i++){
      var s = document.createElement('span');
      s.textContent = icons[i % icons.length];
      s.style.left = (Math.random() * 90) + '%';
      s.style.animationDelay = (Math.random() * 3) + 's';
      s.style.animationDuration = (2.8 + Math.random() * 2) + 's';
      s.style.fontSize = (14 + Math.random() * 10) + 'px';
      modalHearts.appendChild(s);
    }
  }

  function openModal(){
    lastFocusedEl = document.activeElement;
    fillModalHearts();
    modalOverlay.classList.add('active');
    modalCloseBtn.focus();
    document.body.style.overflow = 'hidden';
    launchConfetti();
  }

  function closeModal(){
    modalOverlay.classList.remove('active');
    document.body.style.overflow = '';
    if(lastFocusedEl) lastFocusedEl.focus();
  }

  openModalBtn.addEventListener('click', openModal);
  modalCloseBtn.addEventListener('click', closeModal);

  modalOverlay.addEventListener('click', function(e){
    if(e.target === modalOverlay) closeModal();
  });

  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && modalOverlay.classList.contains('active')){
      closeModal();
    }
  });

  // simple focus trap inside modal
  modalOverlay.addEventListener('keydown', function(e){
    if(e.key !== 'Tab') return;
    var focusable = modalOverlay.querySelectorAll('button');
    if(focusable.length === 0) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if(e.shiftKey && document.activeElement === first){
      e.preventDefault(); last.focus();
    } else if(!e.shiftKey && document.activeElement === last){
      e.preventDefault(); first.focus();
    }
  });

  /* ============ CONFETTI ANIMATION (lightweight, no library) ============ */
  var canvas = document.getElementById('confetti-canvas');
  var ctx = canvas.getContext('2d');
  var confettiPieces = [];
  var confettiColors = ['#C1272D', '#E85D75', '#F2C94C', '#F2994A', '#D9A441', '#FFF8EF'];
  var confettiRunning = false;
  var confettiAnimId = null;

  function resizeCanvas(){
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
  }
  resizeCanvas();
  window.addEventListener('resize', resizeCanvas);

  function createConfettiPiece(){
    return {
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * canvas.height * 0.3,
      w: 6 + Math.random() * 6,
      h: 10 + Math.random() * 8,
      color: confettiColors[Math.floor(Math.random() * confettiColors.length)],
      speedY: 2 + Math.random() * 3,
      speedX: (Math.random() - 0.5) * 2.4,
      rotation: Math.random() * 360,
      rotSpeed: (Math.random() - 0.5) * 10,
      shape: Math.random() > 0.5 ? 'rect' : 'circle'
    };
  }

  function launchConfetti(){
    var count = window.innerWidth < 600 ? 70 : 130;
    for(var i = 0; i < count; i++){
      confettiPieces.push(createConfettiPiece());
    }
    if(!confettiRunning){
      confettiRunning = true;
      requestAnimationFrame(animateConfetti);
    }
    // stop spawning influence after some time by capping array length elsewhere
    setTimeout(function(){
      // let existing pieces fall off naturally; array trimmed in animate loop
    }, 4000);
  }

  function animateConfetti(){
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    for(var i = confettiPieces.length - 1; i >= 0; i--){
      var p = confettiPieces[i];
      p.y += p.speedY;
      p.x += p.speedX;
      p.rotation += p.rotSpeed;

      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation * Math.PI / 180);
      ctx.fillStyle = p.color;

      if(p.shape === 'rect'){
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.w / 2, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      if(p.y > canvas.height + 30){
        confettiPieces.splice(i, 1);
      }
    }

    if(confettiPieces.length > 0){
      confettiAnimId = requestAnimationFrame(animateConfetti);
    } else {
      confettiRunning = false;
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  }

  /* ============ MUSIC BUTTON ============ */
  /* Pehle asli "rakshabandhan-song.mp3" file (agar folder me maujood ho) bajayega.
     Agar wo file nahi milti, to backup me ek synthesized festive tune bajti hai. */
  var musicBtn = document.getElementById('musicBtn');
  var bgAudio = document.getElementById('bgAudio');
  var audioCtx = null;
  var musicNodes = null;
  var isPlaying = false;
  var useRealSong = true;

  function startAmbientMusic(){
    if(!audioCtx){
      var AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if(!AudioContextClass) return; // gracefully do nothing if unsupported
      audioCtx = new AudioContextClass();
    }
    if(audioCtx.state === 'suspended'){ audioCtx.resume(); }

    var masterGain = audioCtx.createGain();
    masterGain.gain.value = 0.06;
    masterGain.connect(audioCtx.destination);

    var notes = [261.63, 329.63, 392.0, 523.25]; // C4 E4 G4 C5 - soft festive arpeggio
    var oscillators = [];

    notes.forEach(function(freq, idx){
      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      gain.gain.value = 0;
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start();
      oscillators.push({ osc: osc, gain: gain, idx: idx });
    });

    var step = 0;
    var intervalId = setInterval(function(){
      oscillators.forEach(function(o){
        var now = audioCtx.currentTime;
        var active = (step % notes.length) === o.idx;
        o.gain.gain.cancelScheduledValues(now);
        o.gain.gain.setValueAtTime(o.gain.gain.value, now);
        o.gain.gain.linearRampToValueAtTime(active ? 0.9 : 0, now + 0.25);
      });
      step++;
    }, 550);

    musicNodes = { oscillators: oscillators, masterGain: masterGain, intervalId: intervalId };
  }

  function stopAmbientMusic(){
    if(!musicNodes) return;
    clearInterval(musicNodes.intervalId);
    musicNodes.oscillators.forEach(function(o){
      try{
        o.gain.gain.cancelScheduledValues(audioCtx.currentTime);
        o.gain.gain.setValueAtTime(0, audioCtx.currentTime);
        o.osc.stop(audioCtx.currentTime + 0.05);
      }catch(e){ /* already stopped */ }
    });
    musicNodes = null;
  }

  musicBtn.addEventListener('click', function(){
    isPlaying = !isPlaying;
    musicBtn.setAttribute('aria-pressed', String(isPlaying));
    musicBtn.classList.toggle('playing', isPlaying);
    musicBtn.textContent = isPlaying ? '🔊' : '🎵';

    if(isPlaying){
      if(useRealSong){
        bgAudio.currentTime = 0;
        var playPromise = bgAudio.play();
        if(playPromise && playPromise.catch){
          playPromise.catch(function(){
            // mp3 file nahi mili ya block ho gayi -> synthesized tune par switch karo
            useRealSong = false;
            startAmbientMusic();
          });
        }
      } else {
        startAmbientMusic();
      }
    } else {
      if(useRealSong){
        bgAudio.pause();
      } else {
        stopAmbientMusic();
      }
    }
  });

})();
