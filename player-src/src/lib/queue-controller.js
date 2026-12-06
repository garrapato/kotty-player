// Starts playback of a selection on whichever adapter is attached
// (Spotify, radio or both combined). Requests are serialized: an adapter must
// finish (or reject) one selection before the next queue replaces its state,
// otherwise late SDK events of the first track are compared against the new
// queue. A newer request makes older pending ones skip their remaining steps.

export function createQueueController({ onError = error => console.warn('[kotty-player]', error) } = {}) {
  let chain = Promise.resolve();
  let latest = 0;
  let queue = [];

  return {
    /** Song ids of the queue last sent to the adapter. */
    get queue() { return queue; },

    play(playback, songIds, index) {
      const request = ++latest;
      const stale = () => request !== latest;
      const ids = [...songIds];
      chain = chain.then(async () => {
        if (stale() || !playback) return;
        queue = ids;
        await playback.setQueue(ids);
        if (stale()) return;
        await playback.changeToQueueItem(ids[index], index);
        if (stale()) return;
        // Adapters usually start playing on their own; resume() is a no-op then.
        if (!playback.isPlaying.get()) await playback.resume();
      }).catch(error => { if (!stale()) onError(error); });
      return chain;
    },

    /** Forget the queue, e.g. when the catalog or the adapter is replaced. */
    reset() { latest++; queue = []; },
  };
}
