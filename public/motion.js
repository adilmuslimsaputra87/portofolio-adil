// Keep the original HTML, links and native scrolling usable if a library fails.
(() => {
  const {gsap, ScrollTrigger, SplitText, Lenis} = window;
  if (!gsap || !ScrollTrigger || !SplitText || !Lenis) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);

  let media;
  const allowMotion = '(prefers-reduced-motion: no-preference)';
  const finePointer = '(hover: hover) and (pointer: fine)';
  const root = document.documentElement;

  function setupScroll() {
    root.classList.add('motion');
    const controller = new AbortController();
    const {signal} = controller;
    const lenis = new Lenis({autoRaf:false, lerp:0.105, smoothWheel:true});
    const frame = seconds => lenis.raf(seconds * 1000);
    gsap.ticker.add(frame);
    lenis.on('scroll', ScrollTrigger.update);

    // Browser scroll-padding accounts for the header at each breakpoint.
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href^="#"]');
      if (!link || event.defaultPrevented || event.button || event.metaKey ||
          event.ctrlKey || event.altKey || event.shiftKey) return;
      const section = document.getElementById(link.hash.slice(1));
      if (!section) return;
      event.preventDefault();
      if (location.hash !== link.hash) history.pushState(null, '', link.hash);
      section.tabIndex = -1;
      section.focus({preventScroll:true});
      lenis.scrollTo(section, {
        duration:0.95,
        easing:t => 1 - (1 - t) ** 4
      });
    }, {signal});

    const splits = [];
    const smooth = 'power3.out';
    function revealWords(element, delay, stagger) {
      const heroTitle = element.matches('h1');
      const split = SplitText.create(element, {
        type:'words', tag:'span', wordsClass:'word',
        aria:'none'
      });
      splits.push(split);
      gsap.from(split.words, {
        yPercent:heroTitle ? 35 : 48, opacity:0, duration:0.82, delay, stagger,
        ease:smooth, clearProps:'transform,opacity',
        scrollTrigger:{
          trigger:element, start:'top 90%', end:'bottom top',
          toggleActions:heroTitle ? 'play none restart none' : 'play none none reset'
        }
      });
    }
    revealWords(document.querySelector('h1'), 0, 0.115);
    document.querySelectorAll('h2 > span').forEach(title => revealWords(title, 0, 0.09));
    revealWords(document.querySelector('.lead'), 0.04, 0.032);
    gsap.from('.role', {opacity:0, y:12, duration:0.65, ease:smooth});
    gsap.to('.portrait', {
      yPercent:9, ease:'none',
      scrollTrigger:{trigger:'.hero', start:'top top', end:'bottom top', scrub:0.55}
    });

    // Each card enters independently, including after another project expands.
    document.querySelectorAll('details, .info > div, .line, .handle').forEach(card => {
      const tween = gsap.from(card, {
        opacity:0, y:28, duration:0.74, ease:smooth, clearProps:'opacity,transform',
        scrollTrigger:{trigger:card, start:'top 93%', once:true}
      });
      card.addEventListener('focusin', () => tween.progress(1), {signal});
    });
    document.querySelectorAll('.line ul').forEach(list => {
      gsap.from(list.children, {
        scale:0.94, opacity:0, y:10, stagger:0.045, duration:0.48,
        ease:smooth, clearProps:'opacity,transform',
        scrollTrigger:{trigger:list, start:'top 92%', once:true}
      });
    });

    let refreshId;
    function refreshLayout() {
      cancelAnimationFrame(refreshId);
      refreshId = requestAnimationFrame(() => {
        lenis.resize();
        ScrollTrigger.refresh();
      });
    }
    document.querySelectorAll('details').forEach(card => {
      const panel = card.querySelector('.project');
      const open = gsap.timeline({paused:true, defaults:{ease:smooth}})
        .fromTo(panel.querySelector('.art'),
          {clipPath:'inset(0% 0% 100% 0%)'},
          {clipPath:'inset(0% 0% 0% 0%)', duration:0.72, immediateRender:false})
        .from(panel.querySelectorAll('.copy > *'), {
          y:16, opacity:0, duration:0.5, stagger:0.06, immediateRender:false
        }, 0.1);
      card.addEventListener('toggle', () => {
        if (card.open) open.restart();
        else open.pause();
        refreshLayout();
      }, {signal});
    });
    document.fonts.ready.then(() => { if (!signal.aborted) refreshLayout(); });

    return () => {
      controller.abort();
      cancelAnimationFrame(refreshId);
      gsap.ticker.remove(frame);
      lenis.destroy();
      splits.forEach(split => split.revert());
      root.classList.remove('motion');
    };
  }

  // Pointer-only motion avoids sticky hover states on touch screens.
  function setupPointer() {
    const controller = new AbortController();
    const {signal} = controller;
    const follower = document.querySelector('.follower');
    const cover = document.querySelector('.hero');
    const glow = cover.querySelector('.glow');
    const background = cover.querySelector('.atmosphere');
    const photo = cover.querySelector('.photo');
    const star = cover.querySelector('.role svg');
    const follow = (target, property, duration) =>
      gsap.quickTo(target, property, {duration, ease:'power3.out'});
    gsap.set([follower, glow], {xPercent:-50, yPercent:-50});
    const cursorX = follow(follower, 'x', 0.21);
    const cursorY = follow(follower, 'y', 0.21);
    const enlarge = gsap.to(follower, {scale:1.55, duration:0.26, paused:true, ease:'power2.out'});
    const lightX = follow(glow, 'x', 0.6);
    const lightY = follow(glow, 'y', 0.6);
    const driftX = follow(background, 'x', 1.05);
    const driftY = follow(background, 'y', 1.05);
    const shiftX = follow(photo, 'x', 0.85);
    const shiftY = follow(photo, 'y', 0.85);
    const spin = follow(star, 'rotation', 0.72);
    const highlight = gsap.to(glow,{opacity:1,duration:0.45,paused:true});
    const show = gsap.to(follower,{autoAlpha:0.9,duration:0.16,paused:true});
    let idleTimer;
    let visible = false;
    function hide() {
      clearTimeout(idleTimer);
      show.reverse();
      visible = false;
    }
    function resetHero() {
      highlight.reverse();
      driftX(0);
      driftY(0);
      shiftX(0);
      shiftY(0);
      spin(0);
    }
    // Only update composited layers. Leave the browser cursor and hit targets intact.
    document.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const {clientX:x, clientY:y} = event;
      if (!visible) {
        cursorX(x, x);
        cursorY(y, y);
        visible = true;
        show.play();
      } else {
        cursorX(x);
        cursorY(y);
      }
      if (event.target.closest('a,button,summary')) enlarge.play();
      else enlarge.reverse();
      clearTimeout(idleTimer);
      idleTimer = setTimeout(hide, 1000);
    }, {signal, passive:true});
    cover.addEventListener('pointermove', event => {
      if (event.pointerType !== 'mouse') return;
      const x = event.clientX;
      const y = event.clientY + window.scrollY;
      const u = x / window.innerWidth - 0.5;
      const v = y / window.innerHeight - 0.5;
      lightX(x);
      lightY(y);
      highlight.play();
      driftX(-u * 28);
      driftY(-v * 12);
      shiftX(u * 18);
      shiftY(v * 8);
      spin(120 * u - 60 * v);
    }, {signal, passive:true});
    cover.addEventListener('pointerleave', resetHero, {signal});
    document.documentElement.addEventListener('pointerleave', hide, {signal});
    window.addEventListener('blur', hide, {signal});
    window.addEventListener('keydown', hide, {signal});

    document.querySelectorAll('details').forEach(card => {
      const summary = card.querySelector('summary');
      const art = card.querySelector('.art');
      const preview = art.firstElementChild;
      const hover = gsap.timeline({paused:true, defaults:{duration:0.42,ease:'power3.out'}})
        .to(summary.querySelector('span'), {x:10})
        .to(summary.querySelector('small'), {color:'#111', x:5}, 0);
      summary.addEventListener('pointerenter', () => hover.play(), {signal});
      summary.addEventListener('pointerleave', () => hover.reverse(), {signal});

      const zoom = gsap.to(preview, {
        scale:1.065, rotation:0, duration:0.62, ease:'power3.out', paused:true
      });
      const tilt = axis => gsap.quickTo(preview, axis, {duration:0.48, ease:'power3.out'});
      const tiltX = tilt('rotationX');
      const tiltY = tilt('rotationY');
      art.addEventListener('pointerenter', () => zoom.play(), {signal});
      art.addEventListener('pointermove', event => {
        const bounds = art.getBoundingClientRect();
        tiltX((0.5 - (event.clientY - bounds.top) / bounds.height) * 12);
        tiltY(((event.clientX - bounds.left) / bounds.width - 0.5) * 16);
      }, {signal});
      art.addEventListener('pointerleave', () => {
        tiltX(0);
        tiltY(0);
        zoom.reverse();
      }, {signal});
    });
    return () => {
      controller.abort();
      clearTimeout(idleTimer);
    };
  }

  const toggle = document.querySelector('#motion');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let paused = false;
  try { paused = localStorage.getItem('pauseMotion') === 'true'; } catch {}
  function syncMotion() {
    // Revert the whole context before re-enabling so listeners never accumulate.
    media?.revert();
    media = null;
    toggle.hidden = preference.matches;
    root.classList.toggle('paused', paused);
    toggle.title = paused ? 'Aktifkan animasi' : 'Jeda animasi';
    toggle.setAttribute('aria-label', toggle.title);
    if (paused || preference.matches) return;
    media = gsap.matchMedia();
    media.add(allowMotion, setupScroll);
    media.add(allowMotion + ' and ' + finePointer, setupPointer);
  }
  toggle.addEventListener('click', () => {
    paused = !paused;
    try { localStorage.setItem('pauseMotion', String(paused)); } catch {}
    syncMotion();
  });
  preference.addEventListener('change', syncMotion);
  syncMotion();
})();
