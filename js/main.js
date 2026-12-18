import { createScene } from './scene.js';

const { gsap } = window;
const ScrollTrigger = window.ScrollTrigger;
gsap.registerPlugin(ScrollTrigger);

const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ------------------------------------------------------------------ *
 * 3D scene
 * ------------------------------------------------------------------ */

let scene = null;
try {
  scene = createScene(document.getElementById('scene'));
} catch (error) {
  console.warn('3D scene unavailable, falling back to a flat hero.', error);
  document.body.classList.add('no-webgl');
}

/* ------------------------------------------------------------------ *
 * intro choreography
 * ------------------------------------------------------------------ */

const objects = scene?.objects;

if (objects) {
  const { mugPivot, splashPivot, ribbonPivot, pedestal, steamGroup, beanHolders, iceHolders, bokehBeans } = objects;

  if (reduceMotion) {
    steamGroup.position.y = 0.95;
  } else {
    const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });

    intro
      .from(mugPivot.position, { y: -2.1, duration: 1.9, ease: 'power4.out' }, 0)
      .from(mugPivot.scale, { x: 0.72, y: 0.72, z: 0.72, duration: 1.9 }, 0)
      .from(mugPivot.rotation, { y: -0.9, duration: 2.3 }, 0)
      .from(pedestal.scale, { x: 0.6, z: 0.6, duration: 1.6 }, 0)
      .from(pedestal.position, { y: -0.5, duration: 1.6 }, 0)
      .from(splashPivot.scale, { x: 0.35, y: 0.35, z: 0.35, duration: 1.6 }, 0.35)
      .from(splashPivot.rotation, { y: 1.4, duration: 1.9 }, 0.35)
      .from(ribbonPivot.scale, { x: 0.55, y: 0.55, z: 0.55, duration: 1.8 }, 0.2)
      .from(ribbonPivot.rotation, { y: 2.2, duration: 2.1 }, 0.2)
      .from(steamGroup.position, { y: 1.6, duration: 1.6 }, 0.6)
      .from(steamGroup.scale, { x: 0.6, y: 0.6, z: 0.6, duration: 1.6 }, 0.6);

    beanHolders.forEach((holder, i) => {
      const dir = holder.position.clone().normalize();
      intro.from(holder.scale, { x: 0, y: 0, z: 0, duration: 1.1, ease: 'back.out(1.6)' }, 0.35 + i * 0.045);
      intro.from(holder.position, {
        x: holder.position.x + dir.x * 1.6,
        y: holder.position.y + dir.y * 1.6 + 0.4,
        z: holder.position.z - 2.4,
        duration: 1.4,
      }, 0.35 + i * 0.045);
    });

    iceHolders.forEach((holder, i) => {
      intro.from(holder.scale, { x: 0, y: 0, z: 0, duration: 1.2, ease: 'back.out(1.4)' }, 0.6 + i * 0.07);
      intro.from(holder.position, { z: holder.position.z - 2.2, duration: 1.5 }, 0.6 + i * 0.07);
    });

    bokehBeans.forEach((sprite, i) => {
      const base = sprite.material.opacity;
      intro.from(sprite.material, { opacity: 0, duration: 1.4 }, 0.9 + i * 0.08);
      intro.from(sprite.scale, { x: sprite.scale.x * 0.6, y: sprite.scale.y * 0.6, duration: 1.6 }, 0.9 + i * 0.08);
      sprite.material.opacity = base;
    });
  }
}

/* ------------------------------------------------------------------ *
 * hero copy intro
 * ------------------------------------------------------------------ */

const heroBits = gsap.utils.toArray('.hero__copy > *');

if (reduceMotion) {
  gsap.set(heroBits, { clearProps: 'all' });
} else {
  gsap.from(heroBits, {
    y: 26,
    opacity: 0,
    duration: 1.1,
    stagger: 0.09,
    ease: 'power3.out',
    delay: 0.25,
  });
}

/* ------------------------------------------------------------------ *
 * scroll: camera travel through the scene
 * ------------------------------------------------------------------ */

if (scene) {
  const syncScene = () => {
    // the camera finishes its travel within the first couple of viewports
    const span = window.innerHeight * 2.2;
    scene.setScroll(window.scrollY / span);
  };

  ScrollTrigger.create({
    start: 0,
    end: 'max',
    invalidateOnRefresh: true,
    onUpdate: syncScene,
    onRefresh: syncScene,
  });

  syncScene();
}

gsap.to('.hero__copy', {
  y: -90,
  opacity: 0,
  ease: 'none',
  scrollTrigger: {
    trigger: '.hero',
    start: 'top top',
    end: 'bottom top',
    scrub: true,
  },
});

/* ------------------------------------------------------------------ *
 * section reveals
 * ------------------------------------------------------------------ */

const reveals = gsap.utils.toArray('.reveal');

if (reduceMotion) {
  gsap.set(reveals, { opacity: 1, y: 0 });
} else {
  reveals.forEach((el) => {
    gsap.from(el, {
      y: 64,
      opacity: 0,
      duration: 1.05,
      ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%', once: true },
    });
  });

  gsap.utils.toArray('.card--media img').forEach((img) => {
    gsap.fromTo(img, { yPercent: -5 }, {
      yPercent: 5,
      ease: 'none',
      scrollTrigger: { trigger: img, start: 'top bottom', end: 'bottom top', scrub: true },
    });
  });
}

window.addEventListener('load', () => ScrollTrigger.refresh());
