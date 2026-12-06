<script>
  // Song info plus a bar at the bottom. The bar shows progress, or the volume
  // while the wheel changes it, or a seek marker in scrub mode. While the
  // adapter buffers (a radio station connecting or stalling), a static
  // "Buffering…" takes the place of the bar.
  import { formatTime } from '../lib/format.js';

  let { model } = $props();
  // A track outside the playlists (picked in another app) shows too.
  let song = $derived(model.nowPlayingSong ?? model.outsideSong);
  let outside = $derived(!model.nowPlayingSong && Boolean(model.outsideSong));
  let player = $derived(model.player);
  // Live radio has no end: the bar stays full, with the listening time and "Live".
  let live = $derived(player.live && !outside);
  let progress = $derived(live ? 1 : player.duration > 0 ? Math.min(1, player.time / player.duration) : 0);
  let showVolume = $derived(model.overlayVisible && model.wheelMode === 'volume');
  let scrubbing = $derived(model.overlayVisible && model.wheelMode === 'scrub');
</script>

<div class="now-playing">
  {#if song}
    <p class="position">{outside ? 'Outside your playlists' : `${player.index + 1} of ${model.playingQueue.length}`}</p>
    <div class="info">
      <p class="song">{song.name}</p>
      <p class="detail">{song.artistName}</p>
      <p class="detail">{song.albumName}</p>
    </div>
    {#if showVolume && player.volumeFixed}
      <p class="volume hint" role="status">Use the volume buttons</p>
    {:else if showVolume}
      <div class="volume" aria-label="Volume">
        <svg class="speaker" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3.5h2l3-2.5v8l-3-2.5h-2z" /></svg>
        <div class="bar"><div class="fill" style:width="{player.volume * 100}%"></div></div>
        <svg class="speaker" viewBox="0 0 14 10" aria-hidden="true">
          <path d="M1 3.5h2l3-2.5v8l-3-2.5h-2z" /><path class="wave" d="M8 3a3 3 0 0 1 0 4M10 1.5a5 5 0 0 1 0 7" />
        </svg>
      </div>
    {:else if player.buffering}
      <p class="volume hint" role="status">Buffering…</p>
    {:else}
      <div class="progress" aria-label="Playback progress">
        <div class="bar" class:scrubbing>
          <div class="fill" style:width="{progress * 100}%"></div>
          {#if scrubbing}<div class="marker" style:left="{progress * 100}%"></div>{/if}
        </div>
        <div class="times">
          <span>{formatTime(player.time)}</span>
          {#if live}<span>Live</span>{:else}<span>-{formatTime(player.duration - player.time)}</span>{/if}
        </div>
      </div>
    {/if}
  {:else}
    <p class="empty">No song</p>
  {/if}
</div>

<style>
  .now-playing {
    position: absolute;
    inset: 0;
    padding: 1.6cqw 2.6cqw 0;
  }
  p { margin: 0; }
  .position { font-size: 3.4cqw; }
  .info {
    margin-top: 3cqw;
    text-align: center;
    display: grid;
    gap: 2.2cqw;
  }
  .info p {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .song { font-size: 4.5cqw; }
  .hint { font-size: 3.4cqw; text-align: center; }
  .detail { font-size: 3.7cqw; }
  .progress, .volume {
    position: absolute;
    left: 3.4cqw;
    right: 3.4cqw;
    bottom: 3.2cqw;
  }
  .bar {
    position: relative;
    height: 2.6cqw;
    border: 0.35cqw solid var(--ink);
    /* Empty part: the bare LCD shows through, lit or not. */
    background: transparent;
  }
  .fill {
    height: 100%;
    background: var(--ink);
  }
  /* In scrub mode only the diamond marks the position, on a rounded track. */
  .bar.scrubbing { border-radius: 999px; }
  .bar.scrubbing .fill { visibility: hidden; }
  .marker {
    position: absolute;
    top: 50%;
    width: 2.6cqw;
    height: 2.6cqw;
    background: var(--ink);
    transform: translate(-50%, -50%) rotate(45deg);
  }
  .times {
    display: flex;
    justify-content: space-between;
    margin-top: 1.2cqw;
    font-size: 3.2cqw;
  }
  .volume {
    display: flex;
    align-items: center;
    gap: 1.6cqw;
    bottom: 5.6cqw;
  }
  .volume .bar { flex: 1; }
  /* Text in place of the bar (iOS volume hint, Buffering…): centered like the song info. */
  .volume.hint { justify-content: center; }
  .speaker { height: 3cqw; fill: var(--ink); }
  .speaker .wave { fill: none; stroke: var(--ink); stroke-width: 1.1; }
  .empty { margin-top: 12cqw; text-align: center; }
</style>
