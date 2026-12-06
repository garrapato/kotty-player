<script>
  let { title, isPlaying, hasLoadedItem } = $props();
</script>

<div class="bar">
  <span class="state" aria-hidden="true">
    {#if hasLoadedItem}
      {#if isPlaying}
        <svg viewBox="0 0 10 10"><path d="M2 1 L9 5 L2 9 Z" /></svg>
      {:else}
        <svg viewBox="0 0 10 10"><rect x="2" y="1.5" width="2.2" height="7" /><rect x="5.8" y="1.5" width="2.2" height="7" /></svg>
      {/if}
    {/if}
  </span>
  <span class="title">{title}</span>
  <span class="battery" aria-hidden="true">
    <svg viewBox="0 0 26 14">
      <rect x="0.9" y="0.9" width="21.7" height="12.2" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.8" />
      <rect x="23.4" y="4.3" width="2.6" height="5.4" />
      {#each [0, 1, 2, 3] as cell}<rect x={3 + cell * 4.6} y="3.2" width="3.6" height="7.6" />{/each}
    </svg>
  </span>
</div>

<style>
  .bar {
    position: absolute;
    inset: 0 0 auto 0;
    height: 8cqw;
    display: grid;
    grid-template-columns: 9cqw 1fr 9cqw;
    align-items: center;
    padding: 0 2cqw;
    border-bottom: 0.6cqw solid var(--ink);
  }
  .title {
    text-align: center;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-size: 4.1cqw;
  }
  .state svg { width: 2.9cqw; height: 2.9cqw; fill: currentColor; display: block; }
  .battery { justify-self: end; }
  .battery svg { width: 7.6cqw; height: 4.1cqw; fill: currentColor; display: block; }
</style>
