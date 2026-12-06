<script>
  // Boot screen: a centered logo in the highlight gray on the lit background.
  // A custom logo is drawn through a CSS mask, so any silhouette image (SVG or
  // PNG with transparency) takes the same highlight gray.
  import { fade } from 'svelte/transition';

  let { logo = null } = $props();
</script>

<div class="boot" out:fade={{ duration: 350 }}>
  {#if logo}
    <div class="logo custom" style:--logo="url({JSON.stringify(String(logo))})" role="img" aria-label="Logo"></div>
  {:else}
    <!-- Built-in logo: the Kotty face (icons/kotty-icon.svg, by the project
         owner). Its eyes are cut out, so the LCD background shows through. -->
    <svg class="logo" viewBox="7.91 6.92 347.6 348" aria-hidden="true">
      <path fill-rule="evenodd" d="M181.51,354.92c96.1,0,174-77.9,174-174S277.61,6.92,181.51,6.92c-92,0-167.3,71.4-173.6,161.8v24.4C14.21,283.52,89.51,354.92,181.51,354.92ZM255.61,126.22c33.3-7.5,65,6.8,70.6,32,5.8,25.2-16.7,51.8-50,59.3s-65-6.8-70.6-32C199.91,160.32,222.21,133.82,255.61,126.22ZM110.61,126.22c33.2,7.5,55.7,34.1,50,59.3-5.7,25.2-37.3,39.6-70.6,32-33.3-7.5-55.7-34.1-50-59.3C45.61,133.02,77.21,118.72,110.61,126.22Z" />
    </svg>
  {/if}
</div>

<style>
  .boot {
    position: absolute;
    inset: 0;
    z-index: 2;
    display: grid;
    place-items: center;
    /* Same lit LCD background as the parent, so it fully covers the menu. */
    background: inherit;
    box-shadow: inherit;
  }
  /* The logo uses the highlight gray (#3C3B3B) rather than the text ink. */
  .logo {
    width: 24cqw;
    height: 24cqw;
    fill: var(--highlight);
  }
  .custom {
    background: var(--highlight);
    -webkit-mask: var(--logo) center / contain no-repeat;
    mask: var(--logo) center / contain no-repeat;
  }
</style>
