<script>
  // Device shell: case, screen and wheel. Translates keyboard and mouse-wheel
  // input into model actions. All sizes use container units (cqw), so the
  // whole device scales with --player-width.
  import Screen from './Screen.svelte';
  import ClickWheel from './ClickWheel.svelte';
  import { VISIBLE_ROWS } from '../lib/model.svelte.js';
  import photoUrl from '../assets/ipod-photo.webp?inline';

  let { model } = $props();

  const KEYS = {
    ArrowUp: m => m.scroll(-1),
    ArrowDown: m => m.scroll(1),
    PageUp: m => m.scroll(-VISIBLE_ROWS),
    PageDown: m => m.scroll(VISIBLE_ROWS),
    Home: m => m.scroll(-Infinity),
    End: m => m.scroll(Infinity),
    Enter: m => m.select(),
    Escape: m => m.menu(),
    Backspace: m => m.menu(),
    ' ': m => m.playPause(),
    ArrowRight: m => m.next(),
    ArrowLeft: m => m.previous(),
  };

  function onkeydown(event) {
    const action = KEYS[event.key];
    if (!action || event.metaKey || event.ctrlKey || event.altKey) return;
    event.preventDefault();
    action(model);
  }

  // Trackpads send many small deltas; convert them to wheel detents.
  const PIXELS_PER_STEP = 40;
  let wheelRemainder = 0;
  function onwheel(event) {
    event.preventDefault();
    wheelRemainder += event.deltaY;
    const steps = Math.trunc(wheelRemainder / PIXELS_PER_STEP);
    if (steps) { wheelRemainder -= steps * PIXELS_PER_STEP; model.scroll(steps); }
  }

  // Svelte's onwheel is passive; preventDefault needs a non-passive listener.
  function nonPassiveWheel(node) {
    node.addEventListener('wheel', onwheel, { passive: false });
    return () => node.removeEventListener('wheel', onwheel);
  }
</script>

<!-- The device is one focusable widget that handles its own keys, like a media player. -->
<!-- svelte-ignore a11y_no_noninteractive_tabindex, a11y_no_noninteractive_element_interactions -->
<div class="frame" role="application" aria-label="Kotty Player" aria-roledescription="Kotty Player" tabindex="0"
  {onkeydown} {@attach nonPassiveWheel}>
  <div class="player" class:photo={model.skin === 'photo'} data-case={model.caseColor} style:--photo="url({photoUrl})">
    <div class="bezel">
      <Screen {model} />
    </div>
    <ClickWheel {model} photo={model.skin === 'photo'} />
  </div>
</div>

<style>
  :global(:host) {
    display: block;
    width: var(--player-width, min(320px, calc(100vw - 32px)));
  }
  .frame {
    container-type: inline-size;
    width: 100%;
    outline: none;
    user-select: none;
    -webkit-user-select: none;
    -webkit-tap-highlight-color: transparent;
    touch-action: manipulation;
  }

  .player {
    --case-shadow: 0 2cqw 6cqw rgb(0 0 0 / 0.45);
    /* Base tone of the white plastic (case and click wheel). Highlights and
       shades are mixed from it, so changing it here recolors everything. */
    --plastic: #e6e6e6;
    --plastic-light: color-mix(in srgb, var(--plastic), white 45%);
    --plastic-dark: color-mix(in srgb, var(--plastic), black 5%);
    /* Case color of the drawn skin (the same as the wheel). */
    --case: var(--plastic);
    --case-light: color-mix(in srgb, var(--case), white 45%);
    position: relative;
    width: 100cqw;
    /* Same proportions as the photo (844 × 1393 px), so both skins match
       exactly; close to the 1st-generation front (61.8 × 102 mm). */
    aspect-ratio: 844 / 1393;
    border-radius: 9.8cqw / 9.98cqw; /* same corners as the photo */
    /* Polycarbonate front, without a drawn chrome edge. Nothing is drawn
       outside the box, so both skins take up exactly the same area. */
    background:
      radial-gradient(120% 60% at 50% 0%, var(--case-light) 0%, var(--case) 55%);
    /* Rounded edges: the rim catches light at the top and rolls into shade
       at the sides and bottom. Only inset shadows, so the size is unchanged. */
    box-shadow:
      inset 0 0.7cqw 0.9cqw rgb(255 255 255 / 0.6),
      inset 0 -1cqw 1.4cqw rgb(0 0 0 / 0.18),
      inset 0 0 2.2cqw rgb(0 0 0 / 0.13),
      inset 0 -1.5cqw 3cqw rgb(0 0 0 / 0.06),
      var(--case-shadow);
    -webkit-box-reflect: below 2cqw linear-gradient(transparent 72%, rgb(255 255 255 / 0.16));
  }
  /* Colored plastic: case and click wheel take the same color. The case is
     flat (no gradient or sheen); the wheel keeps a subtle relief, with its
     highlights and shades mixed lightly from the color. Its lines and labels
     are darker shades of it. */
  .player[data-case='red']    { --plastic: #d0545b; }
  .player[data-case='blue']   { --plastic: #4f86c6; }
  .player[data-case='orange'] { --plastic: #f07d32; }
  .player[data-case='yellow'] { --plastic: #f5c518; }
  .player[data-case='green']  { --plastic: #5bae6e; }
  .player[data-case='steel']  { --plastic: #71797e; }
  .player:not([data-case='white']) {
    --plastic-light: color-mix(in srgb, var(--plastic), white 10%);
    --plastic-dark: color-mix(in srgb, var(--plastic), black 6%);
    --case-light: var(--case);
    --case-line: color-mix(in srgb, var(--plastic), black 22%);
    --case-label: color-mix(in srgb, var(--plastic), black 45%);
    --case-label-pressed: color-mix(in srgb, var(--plastic), black 65%);
  }
  /* Photo skin ("realista"). The image is 844 × 1393 px and the device fills
     it, with transparent corners. It keeps the drawn skin's size (320 × 528 by
     default): the original 844 × 1338 render got a 30 px band of plain case
     between screen and wheel and a 1.8 % vertical stretch. Positions below are
     in % of the image width, measured on it; the live screen and an invisible
     wheel sit on top. */
  .player.photo {
    background: var(--photo) 0 0 / 100% 100% no-repeat;
    box-shadow: 0 2cqw 6cqw rgb(0 0 0 / 0.35);
  }
  /* The image draws its own edge around the screen opening. */
  .player.photo .bezel { box-shadow: none; }
  /* iOS WebKit renders a reflected live screen poorly; skip the reflection there. */
  @supports (-webkit-touch-callout: none) {
    .player { -webkit-box-reflect: none; }
  }

  /* Screen window, the same in both skins: placed where the photo's LCD
     opening is (in % of the case width) and set straight into the case,
     without a frame. The drawn skin adds the thin dark edge that the photo
     shows around the opening. */
  .bezel {
    position: absolute;
    left: 16.94cqw;
    top: 9.53cqw;
    width: 65.99cqw;
    height: 52.24cqw;
    --lcd-radius: 1.9cqw;
    border-radius: var(--lcd-radius);
    box-shadow: 0 0 0 0.15cqw rgb(0 0 0 / 0.55), 0 0.3cqw 0 rgb(255 255 255 / 0.8);
  }
</style>
