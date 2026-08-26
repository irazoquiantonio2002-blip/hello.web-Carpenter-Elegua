(function(){
  "use strict";

  /* ---------- LOADER ---------- */
  var loader = document.getElementById('loader');
  window.addEventListener('load', function(){
    setTimeout(function(){
      if(loader){ loader.classList.add('done'); }
      document.body.classList.add('loaded');
    }, 700);
  });
  // safety fallback in case 'load' is delayed
  setTimeout(function(){ if(loader) loader.classList.add('done'); }, 3500);

  /* ---------- NAV scroll state ---------- */
  var nav = document.getElementById('nav');
  function onScrollNav(){
    if(!nav) return;
    if(window.scrollY > 40) nav.classList.add('scrolled');
    else nav.classList.remove('scrolled');
  }
  document.addEventListener('scroll', onScrollNav, {passive:true});
  onScrollNav();

  /* ---------- MOBILE MENU ---------- */
  var ham = document.getElementById('ham');
  var mob = document.getElementById('mob');
  function closeMenu(){
    if(!ham || !mob) return;
    ham.setAttribute('aria-expanded','false');
    mob.classList.remove('open');
    document.body.style.overflow = '';
  }
  if(ham && mob){
    ham.addEventListener('click', function(){
      var open = ham.getAttribute('aria-expanded') === 'true';
      ham.setAttribute('aria-expanded', String(!open));
      mob.classList.toggle('open');
      document.body.style.overflow = !open ? 'hidden' : '';
    });
    mob.querySelectorAll('a').forEach(function(a){
      a.addEventListener('click', closeMenu);
    });
  }

  /* ---------- SCROLL REVEAL ---------- */
  var revEls = document.querySelectorAll('.rev');
  if('IntersectionObserver' in window){
    var io = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          entry.target.classList.add('in');
          io.unobserve(entry.target);
        }
      });
    }, {threshold:.15, rootMargin:'0px 0px -60px 0px'});
    revEls.forEach(function(el){ io.observe(el); });
  } else {
    revEls.forEach(function(el){ el.classList.add('in'); });
  }

  /* ---------- COUNTERS ---------- */
  function animateCount(el, target, prefix, suffix, duration){
    var start = 0;
    var t0 = null;
    function step(ts){
      if(!t0) t0 = ts;
      var progress = Math.min((ts - t0) / duration, 1);
      var eased = 1 - Math.pow(1 - progress, 3);
      var val = Math.round(start + (target - start) * eased);
      el.textContent = (prefix||'') + val + (suffix||'');
      if(progress < 1) requestAnimationFrame(step);
      else el.textContent = (prefix||'') + target + (suffix||'');
    }
    requestAnimationFrame(step);
  }
  function setupCounters(selector, attr){
    var els = document.querySelectorAll(selector);
    if(!els.length) return;
    var seen = new WeakSet();
    var obs = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting && !seen.has(entry.target)){
          seen.add(entry.target);
          var el = entry.target;
          var target = parseInt(el.getAttribute(attr), 10) || 0;
          var prefix = el.getAttribute('data-prefix') || '';
          var suffix = el.getAttribute('data-suffix') || '';
          animateCount(el, target, prefix, suffix, 1400);
        }
      });
    }, {threshold:.4});
    els.forEach(function(el){ obs.observe(el); });
  }
  setupCounters('[data-hero-count]', 'data-hero-count');
  setupCounters('[data-count]', 'data-count');

  /* ---------- TYPEWRITER ---------- */
  var twText = document.getElementById('twText');
  if(twText){
    var words = ['Cocinas integrales','Bares y vinotecas','Tinas de madera','Puertas y closets','Pérgolas exteriores','Muebles a medida'];
    var wi = 0, ci = 0, deleting = false;
    function tick(){
      var word = words[wi];
      if(!deleting){
        ci++;
        twText.textContent = word.slice(0, ci);
        if(ci === word.length){
          deleting = true;
          setTimeout(tick, 1500);
          return;
        }
      } else {
        ci--;
        twText.textContent = word.slice(0, ci);
        if(ci === 0){
          deleting = false;
          wi = (wi + 1) % words.length;
        }
      }
      setTimeout(tick, deleting ? 40 : 65);
    }
    tick();
  }

  /* ---------- PARTICLE CANVAS ---------- */
  function initParticles(id, opts){
    var canvas = document.getElementById(id);
    if(!canvas) return;
    var ctx = canvas.getContext('2d');
    var particles = [];
    var count = (opts && opts.count) || 46;
    var color = (opts && opts.color) || 'rgba(201,162,75,';
    var w, h, dpr;

    function resize(){
      var rect = canvas.parentElement.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.width = rect.width * dpr;
      h = canvas.height = rect.height * dpr;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
    }
    function makeParticles(){
      particles = [];
      for(var i=0;i<count;i++){
        particles.push({
          x: Math.random()*w, y: Math.random()*h,
          vx: (Math.random()-.5)*.35*dpr, vy: (Math.random()-.5)*.35*dpr,
          r: (Math.random()*1.6+.6)*dpr
        });
      }
    }
    function step(){
      ctx.clearRect(0,0,w,h);
      for(var i=0;i<particles.length;i++){
        var p = particles[i];
        p.x += p.vx; p.y += p.vy;
        if(p.x < 0 || p.x > w) p.vx *= -1;
        if(p.y < 0 || p.y > h) p.vy *= -1;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI*2);
        ctx.fillStyle = color + '.85)';
        ctx.fill();
        for(var j=i+1;j<particles.length;j++){
          var q = particles[j];
          var dx = p.x-q.x, dy = p.y-q.y;
          var dist = Math.sqrt(dx*dx+dy*dy);
          var maxDist = 120*dpr;
          if(dist < maxDist){
            ctx.beginPath();
            ctx.moveTo(p.x,p.y); ctx.lineTo(q.x,q.y);
            ctx.strokeStyle = color + (0.18*(1-dist/maxDist)) + ')';
            ctx.lineWidth = 1;
            ctx.stroke();
          }
        }
      }
      requestAnimationFrame(step);
    }
    resize(); makeParticles();
    window.addEventListener('resize', function(){ resize(); makeParticles(); });
    if(!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches)){
      requestAnimationFrame(step);
    }
  }
  initParticles('pcanvas', {count:56, color:'rgba(201,162,75,'});
  initParticles('pcanvasWhy', {count:40, color:'rgba(232,197,103,'});
  initParticles('pcanvasGaleria', {count:40, color:'rgba(201,162,75,'});

  /* ---------- PROJECT "Cotizar" pre-fill ---------- */
  document.querySelectorAll('.prod-pill[data-service]').forEach(function(btn){
    btn.addEventListener('click', function(){
      var sel = document.getElementById('fs');
      var val = btn.getAttribute('data-service');
      if(sel){
        Array.prototype.forEach.call(sel.options, function(opt){
          if(opt.value === val) sel.value = val;
        });
      }
    });
  });

  /* ---------- CONTACT FORM (no backend — graceful confirmation) ---------- */
  var cForm = document.getElementById('cForm');
  var formNote = document.getElementById('formNote');
  if(cForm){
    cForm.addEventListener('submit', function(e){
      e.preventDefault();
      if(!cForm.checkValidity()){
        cForm.reportValidity();
        return;
      }
      if(formNote){
        formNote.textContent = '¡Gracias! Escríbenos por Facebook o Instagram para una respuesta más rápida — con gusto te ayudamos con tu proyecto.';
      }
      cForm.reset();
    });
  }

})();
