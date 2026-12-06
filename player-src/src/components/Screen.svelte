<script>
  // The LCD: status bar plus the view for the current screen kind.
  import StatusBar from './StatusBar.svelte';
  import MenuList from './MenuList.svelte';
  import NowPlaying from './NowPlaying.svelte';
  import About from './About.svelte';
  import Boot from './Boot.svelte';

  let { model } = $props();
</script>

<div class="lcd" class:lit={model.backlightOn || model.booting}>
  <StatusBar title={model.screen.title} isPlaying={model.player.isPlaying} hasLoadedItem={model.hasPlayback} />
  <div class="content">
    {#if model.screen.kind === 'now-playing'}
      <NowPlaying {model} />
    {:else if model.screen.kind === 'about'}
      <About stats={model.radioStats} version={model.version} />
    {:else}
      <MenuList items={model.screen.items} selectedIndex={model.selectedIndex} firstVisible={model.firstVisible} />
    {/if}
  </div>
  {#if model.booting}<Boot logo={model.bootLogo} />{/if}
</div>

<style>
  .lcd {
    /* Dark like the real LCD's text and icons; same in both skins. */
    --ink: #2a2a2d;
    --ink-soft: #6c6c70; /* disabled rows: lighter than --ink */
    --highlight: #3c3b3b; /* background of the selected menu row */
    /* Mid tone of the LCD background. The highlighted text uses it, so it
       looks like the bare LCD showing through, lit or not. */
    --paper: #aeb3a5;
    --row-height: 7.15cqw;
    position: relative;
    height: 100%;
    overflow: hidden;
    border-radius: var(--lcd-radius, 0.8cqw);
    color: var(--ink);
    font-family: 'ChicagoFLF', 'Chicago', 'Charcoal', 'Geneva', 'Helvetica Neue', Arial, sans-serif;
    /* Bold for the fallback fonts; ChicagoFLF has a single (already heavy)
       weight, so no synthetic bold is drawn on top of it. */
    font-weight: 700;
    font-synthesis: none;
    font-size: 4.3cqw;
    /* Room for descenders (g, j, p, y): elements with overflow: hidden clip
       anything outside the line box, and ChicagoFLF descends below 1em. */
    line-height: 1.3;
    /* Unlit: the grey-green of a passive LCD. */
    background: linear-gradient(#b4b8ab, #a9ae9f);
    /* Recessed under the bezel: the edges fall into shadow. */
    box-shadow:
      inset 0 0.9cqw 1.4cqw rgb(0 0 0 / 0.38),
      inset 0 0 2.6cqw rgb(0 0 0 / 0.32);
    transition: background 0.35s ease;
    contain: paint;
    isolation: isolate;
  }
  /* Backlight on: the bluish glow. */
  .lcd.lit {
    --paper: #d3ddf5;
    background:
      radial-gradient(130% 90% at 50% 0%, rgb(255 255 255 / 0.55), transparent 60%),
      linear-gradient(#c2cee9, #d3ddf5 60%, #dbe4fa);
  }
  .content {
    position: absolute;
    inset: 8.4cqw 0 0 0;
  }
</style>
