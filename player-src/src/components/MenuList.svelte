<script>
  // A scrolling menu. Only VISIBLE_ROWS rows are drawn, starting at firstVisible,
  // so lists with thousands of songs stay cheap. A scrollbar appears when needed.
  import { VISIBLE_ROWS } from '../lib/model.svelte.js';

  let { items, selectedIndex, firstVisible } = $props();
  let rows = $derived(items.slice(firstVisible, firstVisible + VISIBLE_ROWS));
  let scrollable = $derived(items.length > VISIBLE_ROWS);
  let thumbHeight = $derived(Math.max(10, (VISIBLE_ROWS / items.length) * 100));
  let thumbTop = $derived(items.length > VISIBLE_ROWS
    ? (firstVisible / (items.length - VISIBLE_ROWS)) * (100 - thumbHeight) : 0);
</script>

<ul class="menu" class:scrollable role="listbox" aria-label="Menu">
  {#each rows as item, offset (item.key)}
    {@const index = firstVisible + offset}
    <li id={`row-${index}`} role="option" aria-selected={index === selectedIndex}
      class:selected={index === selectedIndex} class:disabled={item.action === 'none'}>
      <span class="label">{item.label}</span>
      {#if item.value}<span class="value">{item.value}</span>{/if}
      {#if item.check}
        <svg class="check" viewBox="0 0 10 10" aria-label="Selected"><path d="M1.5 5.5 L4 8 L8.5 2" /></svg>
      {/if}
      {#if item.chevron}
        <svg class="chevron" viewBox="0 0 6 10" aria-hidden="true"><path d="M1 1 L5 5 L1 9" /></svg>
      {/if}
    </li>
  {/each}
</ul>
{#if scrollable}
  <div class="scrollbar" aria-hidden="true">
    <div class="thumb" style:top="{thumbTop}%" style:height="{thumbHeight}%"></div>
  </div>
{/if}

<style>
  .menu {
    list-style: none;
    margin: 0.4cqw 0 0;
    padding: 0;
  }
  .menu.scrollable { margin-right: 3cqw; }
  li {
    display: flex;
    align-items: center;
    gap: 1.5cqw;
    height: var(--row-height);
    /* The highlight stops short of the bezel, as on the real LCD. */
    margin: 0 1.3cqw;
    padding: 0 1.1cqw;
    white-space: nowrap;
  }
  li.selected {
    color: var(--paper);
    background: var(--highlight);
    transition: color 0.35s ease;
  }
  li.disabled { color: var(--ink-soft); }
  .label {
    flex: 1;
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .value { flex: none; }
  .chevron {
    flex: none;
    width: 1.9cqw;
    height: 3.2cqw;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.6;
  }
  .check {
    flex: none;
    width: 3.2cqw;
    height: 3.2cqw;
    fill: none;
    stroke: currentColor;
    stroke-width: 1.8;
  }
  .scrollbar {
    position: absolute;
    top: 0.4cqw;
    right: 0.6cqw;
    width: 2cqw;
    height: calc(var(--row-height) * 6);
    border: 0.3cqw solid var(--ink-soft);
    background: transparent;
  }
  .thumb {
    position: absolute;
    left: 0;
    right: 0;
    background: var(--ink-soft);
  }
</style>
