// Keep the original HTML, links and native scrolling usable if a library fails.
(() => {
  const {gsap, ScrollTrigger, SplitText, Lenis} = window;
  if (!gsap || !ScrollTrigger || !SplitText || !Lenis) return;
  gsap.registerPlugin(ScrollTrigger, SplitText);

  const media = gsap.matchMedia();
  const allowMotion = '(prefers-reduced-motion: no-preference)';
  const finePointer = '(hover: hover) and (pointer: fine)';
  const root = document.documentElement;

  media.add(allowMotion, () => {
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
        aria:heroTitle ? 'none' : 'auto'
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
  });

  // Pointer-only motion avoids sticky hover states on touch screens.
  media.add(allowMotion + ' and ' + finePointer, () => {
    const controller = new AbortController();
    const {signal} = controller;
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
    return () => controller.abort();
  });
})();
