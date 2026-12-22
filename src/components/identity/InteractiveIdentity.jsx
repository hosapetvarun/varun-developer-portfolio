import { useEffect, useRef, useState } from 'react';

import './InteractiveIdentity.css';

const CDN =
  'https://cdn.jsdelivr.net/gh/devicons/devicon@latest/icons/';

const TECH = [
  { name: 'Java', file: 'java/java-original.svg', side: 'left' },
  { name: 'JavaScript', file: 'javascript/javascript-original.svg', side: 'left' },
  { name: 'HTML5', file: 'html5/html5-original.svg', side: 'left' },
  { name: 'CSS3', file: 'css3/css3-original.svg', side: 'left' },
  { name: 'React', file: 'react/react-original.svg', side: 'right' },
  { name: 'MySQL', file: 'mysql/mysql-original.svg', side: 'right' },
  { name: 'Node.js', file: 'nodejs/nodejs-original.svg', side: 'right' },
  { name: 'MongoDB', file: 'mongodb/mongodb-original.svg', side: 'right' }
];

const clamp = (v, min, max) => Math.max(min, Math.min(max, v));

function TechCard({ tech, index }) {
  const [failed, setFailed] = useState(false);

  return (
    <div
      className="identity-tech"
      tabIndex={0}
      style={{ '--index': index }}
    >
      <span className="identity-tech-icon">
        {failed ? (
          <span>{tech.name.slice(0, 2)}</span>
        ) : (
          <img
            src={CDN + tech.file}
            alt=""
            draggable="false"
            loading="lazy"
            onError={() => setFailed(true)}
          />
        )}
      </span>

      <span className="identity-tech-name">{tech.name}</span>

      <span className="identity-tech-arrow" aria-hidden="true">
        ↗
      </span>
    </div>
  );
}

/* ============================================
   PORTRAIT POINTER FIX

   Why the face / white dot stopped:

   The 8 tech cards sit ON TOP of the portrait.
   While the mouse is over a card, the portrait
   never receives pointer events, and when the
   mouse leaves the portrait it gets a
   "pointerleave", which parks the light at the
   centre.

   Fix: listen on the WHOLE section and forward
   the pointer to the portrait canvas. Outside
   the portrait the position is clamped to its
   edge, so the face and the white dot keep
   following the cursor over the cards, the
   heading and the signature - but only inside
   this section. When the mouse leaves the
   section, the portrait gets a normal "leave".
============================================ */

function usePortraitPointer(hostRef) {
  useEffect(() => {
    const host = hostRef.current;
    const section = host?.closest('.identity-section');

    if (!host || !section) return undefined;

    const fine = window.matchMedia('(hover: hover) and (pointer: fine)');

    if (!fine.matches) return undefined;

    let forwarding = false;
    let lastX = 0;
    let lastY = 0;

    // fires both the pointer* and mouse* flavour so it works
    // whichever one the portrait engine listens to
    const fire = (name, x, y) => {
      const target = host.querySelector('canvas') || host;

      const init = {
        bubbles: name !== 'enter' && name !== 'leave',
        composed: true,
        clientX: x,
        clientY: y,
        screenX: x,
        screenY: y,
        view: window
      };

      target.dispatchEvent(
        new PointerEvent(`pointer${name}`, {
          ...init,
          pointerId: 1,
          pointerType: 'mouse',
          isPrimary: true
        })
      );

      target.dispatchEvent(new MouseEvent(`mouse${name}`, init));
    };

    const onMove = event => {
      // ignore our own synthetic events (they bubble up to the section)
      if (!event.isTrusted || event.pointerType === 'touch') return;

      // pointer is really over the portrait: the engine already gets it
      if (host.contains(event.target)) {
        forwarding = false;
        return;
      }

      const rect = host.getBoundingClientRect();

      lastX = clamp(event.clientX, rect.left + 1, rect.right - 1);
      lastY = clamp(event.clientY, rect.top + 1, rect.bottom - 1);

      if (!forwarding) {
        forwarding = true;
        fire('over', lastX, lastY);
        fire('enter', lastX, lastY);
      }

      fire('move', lastX, lastY);
    };

    const onLeave = event => {
      if (!event.isTrusted || !forwarding) return;

      forwarding = false;
      fire('out', lastX, lastY);
      fire('leave', lastX, lastY);
    };

    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave);

    return () => {
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('pointerleave', onLeave);
    };
  }, [hostRef]);
}

function Portrait() {
  const hostRef = useRef(null);
  const visibleRef = useRef(false);

  const [phase, setPhase] = useState('waiting');
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');

  usePortraitPointer(hostRef);

  useEffect(() => {
    const host = hostRef.current;

    if (!host) return;

    let gone = false;
    let started = false;
    let dispose = null;

    const observer = new IntersectionObserver(
      ([entry]) => {
        visibleRef.current = entry.isIntersecting;

        if (started || !entry.isIntersecting) return;

        started = true;
        setPhase('loading');

        import('../../effects/portrait/portraitEngine.js')
          .then(({ startPortrait }) => {
            if (gone) return;

            dispose = startPortrait({
              host,
              visibleRef,

              reducedMotion: window.matchMedia(
                '(prefers-reduced-motion: reduce)'
              ).matches,

              onProgress: value => {
                if (!gone) setProgress(value);
              },

              onReady: () => {
                if (!gone) setPhase('ready');
              },

              onError: errorMessage => {
                if (!gone) {
                  setMessage(errorMessage);
                  setPhase('error');
                }
              }
            });
          })
          .catch(error => {
            if (!gone) {
              setMessage(
                error?.message || 'Could not initialize portrait'
              );

              setPhase('error');
            }
          });
      },
      { rootMargin: '220px 0px', threshold: 0 }
    );

    observer.observe(host);

    return () => {
      gone = true;
      observer.disconnect();
      dispose?.();
    };
  }, []);

  return (
    <div className="portrait-frame" data-phase={phase}>
      <div
        ref={hostRef}
        className="portrait-stage"
        aria-hidden="true"
      />

      {phase !== 'ready' && (
        <div
          className="portrait-loader"
          role="status"
          aria-live="polite"
        >
          {phase === 'error' ? (
            <div className="portrait-error">
              <strong>Portrait unavailable</strong>

              <p>The original model could not load.</p>

              <small>{message}</small>
            </div>
          ) : (
            <>
              <div className="portrait-counter">
                {String(progress).padStart(3, '0')}%
              </div>

              <span className="portrait-loader-caption">
                66,000 POINTS / ASSEMBLING
              </span>
            </>
          )}
        </div>
      )}
    </div>
  );
}

/* ============================================
   CARD ORBIT (unchanged)
============================================ */

function useCardOrbit(stageRef) {
  useEffect(() => {
    const stage = stageRef.current;

    if (!stage) return;

    const cards = [...stage.querySelectorAll('.identity-tech')];

    const order = [
      cards[0],
      cards[4],
      cards[5],
      cards[6],
      cards[7],
      cards[3],
      cards[2],
      cards[1]
    ];

    const motionQuery = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    );

    let frame = 0;

    let width = 0;
    let height = 0;

    let visible = true;
    let mobile = false;

    let cardSizes = [];

    let elapsed = 0;
    let previous = performance.now();

    const clearPositions = () => {
      order.forEach(card => {
        if (!card) return;

        card.style.removeProperty('left');
        card.style.removeProperty('right');
        card.style.removeProperty('top');
      });
    };

    const place = () => {
      if (mobile || !width || !height) return;

      const largestCard = Math.max(
        0,
        ...cardSizes.map(size => size.width)
      );

      const rx = Math.max(0, width / 2 - largestCard / 2 - 22);
      const ry = height * 0.385;

      order.forEach((card, index) => {
        if (!card) return;

        const angle =
          -Math.PI / 2 +
          (index * Math.PI) / 4 +
          elapsed * 0.000075;

        const variation =
          1 + 0.045 * Math.sin(angle * 2 + index * 0.77);

        const x = width / 2 + Math.cos(angle) * rx * variation;
        const y = height / 2 + Math.sin(angle) * ry * variation;

        card.style.left = `${x - cardSizes[index].width / 2}px`;
        card.style.top = `${y - cardSizes[index].height / 2}px`;
        card.style.right = 'auto';
      });
    };

    const resize = () => {
      const bounds = stage.getBoundingClientRect();

      width = bounds.width;
      height = bounds.height;

      cardSizes = order.map(card => ({
        width: card?.offsetWidth || 0,
        height: card?.offsetHeight || 0
      }));

      const wasMobile = mobile;

      mobile = window.innerWidth <= 650;

      if (mobile && !wasMobile) clearPositions();

      if (!mobile) place();
    };

    const tick = now => {
      const dt = Math.min(60, Math.max(0, now - previous));

      previous = now;

      if (!mobile && visible && !document.hidden) {
        if (!motionQuery.matches) elapsed += dt;

        place();
      }

      frame = requestAnimationFrame(tick);
    };

    const resizeObserver = new ResizeObserver(resize);

    resizeObserver.observe(stage);

    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      previous = performance.now();
    });

    visibilityObserver.observe(stage);

    const onMotionChange = () => {
      if (motionQuery.matches) elapsed = 0;

      place();
    };

    motionQuery.addEventListener('change', onMotionChange);
    window.addEventListener('resize', resize);

    resize();

    frame = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(frame);

      resizeObserver.disconnect();
      visibilityObserver.disconnect();

      motionQuery.removeEventListener('change', onMotionChange);
      window.removeEventListener('resize', resize);

      clearPositions();
    };
  }, [stageRef]);
}

/* ============================================
   SECTION

   The page-wide CursorSpotlight is removed:
   the only light is the white dot on the
   portrait, and it only exists in this section.
============================================ */

export default function InteractiveIdentity() {
  const stageRef = useRef(null);

  useCardOrbit(stageRef);

  return (
    <section
      className="identity-section"
      id="identity"
      aria-labelledby="identity-title"
    >
      <div className="identity-section-label">
        <span>TECH TOOLS</span>
        <i aria-hidden="true" />
      </div>

      <header className="identity-heading reveal">
        <p className="eyebrow">THE TOOLS AND THE PERSON</p>

        <h2 id="identity-title">
          TECHNOLOGIES <em>I WORK WITH</em>
        </h2>
      </header>

      <div ref={stageRef} className="identity-stage">
        <div className="identity-side identity-side-left">
          {TECH.filter(tech => tech.side === 'left').map(
            (tech, index) => (
              <TechCard key={tech.name} tech={tech} index={index} />
            )
          )}
        </div>

        <Portrait />

        <div className="identity-side identity-side-right">
          {TECH.filter(tech => tech.side === 'right').map(
            (tech, index) => (
              <TechCard
                key={tech.name}
                tech={tech}
                index={index + 4}
              />
            )
          )}
        </div>
      </div>

      <div className="identity-signature">
        <div>
          <strong>Varun Hosapet</strong>
          <span>SOFTWARE DEVELOPER</span>
        </div>

        <p>
          <i aria-hidden="true" />
          MOVE THE LIGHT
        </p>
      </div>
    </section>
  );
}