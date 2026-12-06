<script>
  // First-generation style wheel: an outer ring with four buttons, an inner
  // disc that scrolls when rotated, and a center select button.
  //
  // One pointer handler covers the whole control, using the distance from the
  // center to tell parts apart:
  //   center (r < center)  tap -> select
  //   ring   (r > ring)    tap -> menu / next / play-pause / previous,
  //                        hold next/previous -> seek
  //   anywhere but center  rotate -> scroll, one step every STEP_DEGREES
  let { model, photo = false } = $props();

  // Radius ratios (of the wheel radius) where the center button and the ring
  // start. Drawn: from the CSS below. Photo: measured on the image.
  const RADII = {
    // Both skins share the photo's wheel geometry.
    drawn: { center: 0.277, ring: 0.786 },
    photo: { center: 0.277, ring: 0.786 },
  };
  let radii = $derived(photo ? RADII.photo : RADII.drawn);
  const STEP_DEGREES = 15;
  const ROTATION_THRESHOLD = 10;
  const HOLD_MS = 500;

  let pressed = $state(null); // part drawn as pressed: 'center' | button name
  let gesture = null;

  const BUTTON_ACTIONS = {
    menu: () => model.menu(),
    next: () => model.next(),
    play: () => model.playPause(),
    previous: () => model.previous(),
  };

  function polar(event, element) {
    const box = element.getBoundingClientRect();
    const dx = event.clientX - (box.left + box.width / 2);
    const dy = event.clientY - (box.top + box.height / 2);
    // Normalized per axis, so a slightly oval wheel (photo skin) still maps to 0-1.
    return { angle: (Math.atan2(dy, dx) * 180) / Math.PI, radius: Math.hypot(dx / (box.width / 2), dy / (box.height / 2)) };
  }

  // Screen angles: 0° is right, 90° is down, -90° is up.
  function buttonAt(angle) {
    if (angle >= -135 && angle < -45) return 'menu';
    if (angle >= -45 && angle < 45) return 'next';
    if (angle >= 45 && angle < 135) return 'play';
    return 'previous';
  }

  function onpointerdown(event) {
    if (event.button !== 0) return;
    const element = event.currentTarget;
    element.setPointerCapture(event.pointerId);
    element.closest('.frame')?.focus({ preventScroll: true });
    const { angle, radius } = polar(event, element);
    if (radius > 1) return;
    const part = radius < radii.center ? 'center' : radius > radii.ring ? buttonAt(angle) : 'disc';
    gesture = { part, lastAngle: angle, rotated: 0, remainder: 0, rotating: false, holding: false, timer: 0 };
    if (part !== 'disc') pressed = part;
    if (part === 'next' || part === 'previous') {
      gesture.timer = setTimeout(() => {
        gesture.holding = true;
        model.startSeeking(part === 'next' ? 1 : -1);
      }, HOLD_MS);
    }
  }

  function onpointermove(event) {
    if (!gesture || gesture.part === 'center' || gesture.holding) return;
    const { angle } = polar(event, event.currentTarget);
    let delta = angle - gesture.lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    gesture.lastAngle = angle;
    gesture.rotated += delta;
    if (!gesture.rotating && Math.abs(gesture.rotated) > ROTATION_THRESHOLD) {
      gesture.rotating = true;
      clearTimeout(gesture.timer);
      pressed = null;
    }
    if (!gesture.rotating) return;
    gesture.remainder += delta;
    const steps = Math.trunc(gesture.remainder / STEP_DEGREES);
    if (steps) {
      gesture.remainder -= steps * STEP_DEGREES;
      model.scroll(steps);
    }
  }

  function onpointerup() {
    if (!gesture) return;
    clearTimeout(gesture.timer);
    if (gesture.holding) model.stopSeeking();
    else if (!gesture.rotating) {
      if (gesture.part === 'center') model.select();
      else BUTTON_ACTIONS[gesture.part]?.();
    }
    gesture = null;
    pressed = null;
  }

  function onpointercancel() {
    if (gesture?.holding) model.stopSeeking();
    clearTimeout(gesture?.timer);
    gesture = null;
    pressed = null;
  }
</script>

<div class="wheel" class:photo role="presentation" {onpointerdown} {onpointermove} {onpointerup} {onpointercancel}>
  <div class="ring">
    {#each [45, 135, 225, 315] as angle}
      <span class="separator" style:transform="rotate({angle}deg)"></span>
    {/each}
    <!-- "menu" follows a curve slightly tighter than the ring: an arc of
         radius 36 whose top stays where the label sits (y = 7.2, the middle
         of the ring band), so the word bends a little more without moving
         (viewBox units: the wheel is 100 × 100, stretched to its box). -->
    <svg class="label menu" class:pressed={pressed === 'menu'} viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
      <path id="menu-arc" d="M14 43.2 A36 36 0 0 1 86 43.2" fill="none" />
      <text><textPath href="#menu-arc" startOffset="50%" text-anchor="middle">menu</textPath></text>
    </svg>
    <svg class="label previous" class:pressed={pressed === 'previous'} viewBox="0 0 20 10" aria-hidden="true">
      <rect x="1" y="1" width="1.8" height="8" /><path d="M10 1v8L3 5zM18 1v8l-7-4z" />
    </svg>
    <svg class="label next" class:pressed={pressed === 'next'} viewBox="0 0 20 10" aria-hidden="true">
      <path d="M2 1v8l7-4zM10 1v8l7-4z" /><rect x="17.2" y="1" width="1.8" height="8" />
    </svg>
    <svg class="label play" class:pressed={pressed === 'play'} viewBox="0 0 20 10" aria-hidden="true">
      <path d="M2 1v8l7-4z" /><rect x="11" y="1" width="2.4" height="8" /><rect x="15.4" y="1" width="2.4" height="8" />
    </svg>
  </div>
  <div class="disc"></div>
  <div class="center" class:pressed={pressed === 'center'}></div>
</div>

<!-- Accessible buttons for screen readers; the wheel itself is pointer-only. -->
<div class="sr-only">
  <button type="button" onclick={() => model.menu()}>Menu</button>
  <button type="button" onclick={() => model.previous()}>Previous</button>
  <button type="button" onclick={() => model.playPause()}>Play/Pause</button>
  <button type="button" onclick={() => model.next()}>Next</button>
  <button type="button" onclick={() => model.select()}>Select</button>
</div>

<style>
  .wheel {
    /* Engraved lines: outer edge, seams, disc edge and center button. */
    /* Colored cases override these three (Player.svelte). */
    --wheel-line: var(--case-line, #afafaf);
    position: absolute;
    /* Same box as the wheel in the photo: 1.8 % taller than wide, because
       the photo was stretched that much to reach the case proportions. */
    left: 8.89cqw;
    top: 72.09cqw;
    width: 81.4cqw;
    height: 82.89cqw;
    border-radius: 50%;
    touch-action: none;
    cursor: pointer;
  }
  /* The ring is a very low torus (a flattened doughnut), as subtle as the real one. Its visible band runs from
     the disc edge (78.6% of the radius) to the outer edge (100%); "closest-side"
     makes 100% the outer radius. Only this band is seen: the disc covers the rest. */
  .ring {
    position: absolute;
    inset: 0;
    border-radius: 50%;
    background:
      /* Cross-section: both slopes fall into shade, the crest catches light. */
      radial-gradient(ellipse closest-side,
        transparent 77.8%,
        rgb(0 0 0 / 0.07) 79.3%,
        rgb(0 0 0 / 0.02) 82%,
        rgb(255 255 255 / 0.12) 87.6%,
        rgb(255 255 255 / 0.05) 92.2%,
        rgb(0 0 0 / 0.025) 96.8%,
        rgb(0 0 0 / 0.08) 100%),
      /* Light from above: the upper half is brighter, the lower half dimmer. */
      linear-gradient(rgb(255 255 255 / 0.15), transparent 45%, transparent 60%, rgb(0 0 0 / 0.05)),
      var(--plastic);
    box-shadow:
      inset 0 0 0 0.35cqw var(--wheel-line),
      0 0.4cqw 0.8cqw rgb(0 0 0 / 0.12);
  }
  /* Specular reflections: thin bright arcs on the crest, strongest at the
     sides, faint at the top. Drawn under the seams and labels. */
  .ring::before {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: 50%;
    pointer-events: none;
    background: conic-gradient(
      rgb(255 255 255 / 0.07) 0deg,
      transparent 35deg,
      rgb(255 255 255 / 0.2) 80deg 100deg,
      transparent 145deg 215deg,
      rgb(255 255 255 / 0.2) 260deg 280deg,
      transparent 325deg,
      rgb(255 255 255 / 0.07) 360deg);
    --band: radial-gradient(ellipse closest-side, transparent 86.2%, #000 89%, #000 90.8%, transparent 94%);
    -webkit-mask: var(--band);
    mask: var(--band);
  }
  /* The four seams between ring buttons, drawn from the disc edge outwards. */
  .separator {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 50%;
    height: 0.3cqw;
    margin-top: -0.15cqw;
    transform-origin: 0 50%;
    background: linear-gradient(90deg, transparent 75%, var(--wheel-line) 76%, var(--wheel-line) 99%, transparent);
  }
  .label {
    position: absolute;
    color: var(--case-label, #7a7a7a);
    fill: var(--case-label, #7a7a7a);
    transition: color 0.1s, fill 0.1s;
  }
  .label.pressed { color: var(--case-label-pressed, #4f4f4f); fill: var(--case-label-pressed, #4f4f4f); }
  .menu {
    inset: 0;
    width: 100%;
    height: 100%;
    overflow: visible;
    pointer-events: none;
    /* Sizes in viewBox units (4.9 ≈ 4cqw on the 81.4cqw wheel). */
    font: 700 4.9px 'Helvetica Neue', Helvetica, Arial, sans-serif;
    letter-spacing: 0.12px;
  }
  .previous, .next, .play { width: 5.6cqw; height: 2.8cqw; }
  /* Icons centered across the ring band: it is 10.7% of the wheel, 8.71cqw
     across (81.4cqw wide) and 8.87cqw down (82.89cqw tall), so its middle is
     4.36cqw from the sides and 4.44cqw from the bottom. */
  .previous { left: 1.56cqw; top: 50%; transform: translateY(-50%); }
  .next { right: 1.56cqw; top: 50%; transform: translateY(-50%); }
  .play { bottom: 3.04cqw; left: 50%; transform: translateX(-50%); }

  .disc {
    position: absolute;
    inset: 10.7%;
    border-radius: 50%;
    background: radial-gradient(circle at 50% 35%, var(--plastic-light), var(--plastic) 60%, var(--plastic-dark));
    box-shadow: 0 0 0 0.35cqw var(--wheel-line);
  }
  .center {
    position: absolute;
    inset: 36.17%;
    border-radius: 50%;
    /* Flush with the touch disc: no fill of its own (the disc's shading shows
       through), only the engraved outline and a hairline of shade in the gap. */
    background: transparent;
    box-shadow:
      0 0 0 0.35cqw var(--wheel-line),
      inset 0 0.15cqw 0.3cqw rgb(0 0 0 / 0.06);
    transition: background 0.1s, box-shadow 0.1s;
  }
  /* Pressed: it sinks slightly, shaded from the top edge. */
  .center.pressed {
    background: rgb(0 0 0 / 0.03);
    box-shadow:
      0 0 0 0.35cqw var(--wheel-line),
      inset 0 0.4cqw 0.8cqw rgb(0 0 0 / 0.12);
  }

  /* Photo skin: the wheel in the image is the visible one. This layer only
     takes input (measured: 82.42 wide, centered at 49.70 / 110.69), and the
     center button darkens slightly while pressed. */
    .wheel.photo .ring, .wheel.photo .disc, .wheel.photo .center {
    background: none;
    box-shadow: none;
    filter: none;
  }
  .wheel.photo .ring::before, .wheel.photo .separator, .wheel.photo .label { display: none; }
    /* In the image the center button sits 6.6 px above and 1 px left of the
     wheel's center (of 844 px), so its pressed shade is nudged to match. */
  .wheel.photo .center { inset: 36.17%; transform: translate(-0.12cqw, -0.78cqw); }
  .wheel.photo .center.pressed { background: rgb(0 0 0 / 0.07); }

  .sr-only {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
  }
</style>
