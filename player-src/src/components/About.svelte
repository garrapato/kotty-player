<script>
  // About: the author, the size of the radio directory the page reaches
  // (kotty.radioStats) and the deployed version (kotty.version). Rows without
  // data are hidden. It shows what is out there, not what you already have.
  let { stats = null, version = null } = $props();
  const count = value => Number(value).toLocaleString('en-US');
  let rows = $derived([
    ...(stats ? [['Stations', count(stats.stations)], ['Countries', count(stats.countries)], ['Languages', count(stats.languages)]] : []),
    ...(version ? [['Version', version]] : []),
  ]);
</script>

<div class="about">
  <p class="name">Kotty Player</p>
  <p class="by">By Garrapato</p>
  <dl>
    {#each rows as [label, value]}
      <div><dt>{label}</dt><dd>{value}</dd></div>
    {/each}
  </dl>
</div>

<style>
  .about { padding: 2cqw 3cqw 0; }
  .name { margin: 0; text-align: center; font-size: 4.6cqw; }
  .by { margin: 0.6cqw 0 2.4cqw; text-align: center; font-size: 3.2cqw; }
  dl { margin: 0; display: grid; gap: 1.6cqw; font-size: 3.8cqw; }
  dl div { display: flex; justify-content: space-between; }
  dd { margin: 0; }
</style>
