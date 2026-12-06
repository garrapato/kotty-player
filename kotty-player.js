const DEV = false;
var is_array = Array.isArray;
var index_of = Array.prototype.indexOf;
var includes = Array.prototype.includes;
var array_from = Array.from;
var define_property = Object.defineProperty;
var get_descriptor = Object.getOwnPropertyDescriptor;
var get_descriptors = Object.getOwnPropertyDescriptors;
var object_prototype = Object.prototype;
var array_prototype = Array.prototype;
var get_prototype_of = Object.getPrototypeOf;
var is_extensible = Object.isExtensible;
function is_function(thing) {
  return typeof thing === "function";
}
const noop = () => {
};
function run_all(arr) {
  for (var i = 0; i < arr.length; i++) {
    arr[i]();
  }
}
function deferred() {
  var resolve;
  var reject;
  var promise = new Promise((res, rej) => {
    resolve = res;
    reject = rej;
  });
  return { promise, resolve, reject };
}
function to_array(value, n) {
  if (Array.isArray(value)) {
    return value;
  }
  if (!(Symbol.iterator in value)) {
    return Array.from(value);
  }
  const array = [];
  for (const element of value) {
    array.push(element);
    if (array.length === n) break;
  }
  return array;
}
const DERIVED = 1 << 1;
const EFFECT = 1 << 2;
const RENDER_EFFECT = 1 << 3;
const MANAGED_EFFECT = 1 << 24;
const BLOCK_EFFECT = 1 << 4;
const BRANCH_EFFECT = 1 << 5;
const ROOT_EFFECT = 1 << 6;
const BOUNDARY_EFFECT = 1 << 7;
const PAUSED = 1 << 8;
const CONNECTED = 1 << 9;
const CLEAN = 1 << 10;
const DIRTY = 1 << 11;
const MAYBE_DIRTY = 1 << 12;
const INERT = 1 << 13;
const DESTROYED = 1 << 14;
const REACTION_RAN = 1 << 15;
const DESTROYING = 1 << 25;
const EFFECT_TRANSPARENT = 1 << 16;
const EAGER_EFFECT = 1 << 17;
const HEAD_EFFECT = 1 << 18;
const EFFECT_PRESERVED = 1 << 19;
const USER_EFFECT = 1 << 20;
const EFFECT_OFFSCREEN = 1 << 25;
const REACTION_IS_UPDATING = 1 << 21;
const ASYNC = 1 << 22;
const ERROR_VALUE = 1 << 23;
const STATE_SYMBOL = Symbol("$state");
const COMPONENT_SYMBOL = Symbol("component");
const LOADING_ATTR_SYMBOL = Symbol("");
const ATTRIBUTES_CACHE = Symbol("attributes");
const CLASS_CACHE = Symbol("class");
const STYLE_CACHE = Symbol("style");
const TEXT_CACHE = Symbol("text");
const STALE_REACTION = new class StaleReactionError extends Error {
  name = "StaleReactionError";
  message = "The reaction that called `getAbortSignal()` was re-run or destroyed";
}();
const EACH_ITEM_REACTIVE = 1;
const EACH_INDEX_REACTIVE = 1 << 1;
const EACH_IS_CONTROLLED = 1 << 2;
const EACH_IS_ANIMATED = 1 << 3;
const EACH_ITEM_IMMUTABLE = 1 << 4;
const TRANSITION_GLOBAL = 1 << 2;
const TEMPLATE_FRAGMENT = 1;
const TEMPLATE_USE_IMPORT_NODE = 1 << 1;
const HYDRATION_ERROR = {};
const UNINITIALIZED = Symbol("uninitialized");
const NAMESPACE_HTML = "http://www.w3.org/1999/xhtml";
function derived_inert() {
  {
    console.warn(`https://svelte.dev/e/derived_inert`);
  }
}
function svelte_boundary_reset_noop() {
  {
    console.warn(`https://svelte.dev/e/svelte_boundary_reset_noop`);
  }
}
function equals(value) {
  return value === this.v;
}
function safe_not_equal(a, b) {
  return a != a ? b == b : a !== b || a !== null && typeof a === "object" || typeof a === "function";
}
function safe_equals(value) {
  return !safe_not_equal(value, this.v);
}
function async_derived_orphan() {
  {
    throw new Error(`https://svelte.dev/e/async_derived_orphan`);
  }
}
function each_key_duplicate(a, b, value) {
  {
    throw new Error(`https://svelte.dev/e/each_key_duplicate`);
  }
}
function effect_update_depth_exceeded() {
  {
    throw new Error(`https://svelte.dev/e/effect_update_depth_exceeded`);
  }
}
function state_descriptors_fixed() {
  {
    throw new Error(`https://svelte.dev/e/state_descriptors_fixed`);
  }
}
function state_prototype_fixed() {
  {
    throw new Error(`https://svelte.dev/e/state_prototype_fixed`);
  }
}
function state_unsafe_mutation() {
  {
    throw new Error(`https://svelte.dev/e/state_unsafe_mutation`);
  }
}
function svelte_boundary_reset_onerror() {
  {
    throw new Error(`https://svelte.dev/e/svelte_boundary_reset_onerror`);
  }
}
let tracing_mode_flag = false;
let component_context = null;
function set_component_context(context2) {
  component_context = context2;
}
function push(props, runes = false, fn) {
  component_context = {
    p: component_context,
    i: false,
    c: null,
    e: null,
    s: props,
    x: null,
    r: (
      /** @type {Effect} */
      active_effect
    ),
    l: null
  };
}
function pop(component) {
  var context2 = (
    /** @type {ComponentContext} */
    component_context
  );
  var effects = context2.e;
  if (effects !== null) {
    context2.e = null;
    for (var fn of effects) {
      create_user_effect(fn);
    }
  }
  context2.i = true;
  component_context = context2.p;
  return mark_as_component(component);
}
function mark_as_component(component = {}) {
  define_property(component, COMPONENT_SYMBOL, { value: true });
  return component;
}
function is_runes() {
  return true;
}
let micro_tasks = [];
function run_micro_tasks() {
  var tasks = micro_tasks;
  micro_tasks = [];
  run_all(tasks);
}
function queue_micro_task(fn) {
  if (micro_tasks.length === 0 && true) {
    var tasks = micro_tasks;
    queueMicrotask(() => {
      if (tasks === micro_tasks) run_micro_tasks();
    });
  }
  micro_tasks.push(fn);
}
const STATUS_MASK = -7169;
function set_signal_status(signal, status) {
  signal.f = signal.f & STATUS_MASK | status;
}
function update_derived_status(derived2) {
  if ((derived2.f & CONNECTED) !== 0 || derived2.deps === null) {
    set_signal_status(derived2, CLEAN);
  } else {
    set_signal_status(derived2, MAYBE_DIRTY);
  }
}
function defer_effect(effect2, dirty_reactions) {
  if ((effect2.f & DIRTY) !== 0) {
    dirty_reactions.set(effect2, DIRTY);
  } else if ((effect2.f & MAYBE_DIRTY) !== 0 && dirty_reactions.get(effect2) !== DIRTY) {
    dirty_reactions.set(effect2, MAYBE_DIRTY);
  }
  set_signal_status(effect2, CLEAN);
}
function without_reactive_context(fn) {
  var previous_reaction = active_reaction;
  var previous_effect = active_effect;
  set_active_reaction(null);
  set_active_effect(null);
  try {
    return fn();
  } finally {
    set_active_reaction(previous_reaction);
    set_active_effect(previous_effect);
  }
}
function flatten(blockers, sync, async, fn) {
  const d = derived;
  var pending = blockers.filter((b) => !b.settled);
  var deriveds = sync.map(d);
  if (async.length === 0 && pending.length === 0) {
    fn(deriveds);
    return;
  }
  var parent = (
    /** @type {Effect} */
    active_effect
  );
  var restore = capture();
  var blocker_promise = pending.length === 1 ? pending[0].promise : pending.length > 1 ? Promise.all(pending.map((b) => b.promise)) : null;
  function finish(async2) {
    if ((parent.f & DESTROYED) !== 0) {
      return;
    }
    restore();
    try {
      fn([...deriveds, ...async2]);
    } catch (error) {
      invoke_error_boundary(error, parent);
    }
    unset_context();
  }
  var decrement_pending = increment_pending();
  if (async.length === 0) {
    blocker_promise.then(() => finish([])).finally(decrement_pending);
    return;
  }
  function run() {
    Promise.all(async.map((expression) => /* @__PURE__ */ async_derived(expression))).then(finish).catch((error) => invoke_error_boundary(error, parent)).finally(decrement_pending);
  }
  if (blocker_promise) {
    blocker_promise.then(() => {
      if ((parent.f & DESTROYED) !== 0) {
        decrement_pending();
        return;
      }
      restore();
      run();
      unset_context();
    });
  } else {
    run();
  }
}
function capture() {
  var previous_effect = (
    /** @type {Effect} */
    active_effect
  );
  var previous_reaction = active_reaction;
  var previous_component_context = component_context;
  var previous_batch2 = (
    /** @type {Batch} */
    current_batch
  );
  return function restore(activate_batch = true) {
    set_active_effect(previous_effect);
    set_active_reaction(previous_reaction);
    set_component_context(previous_component_context);
    if (activate_batch && (previous_effect.f & DESTROYED) === 0) {
      previous_batch2?.activate();
      previous_batch2?.apply();
    }
  };
}
function unset_context(deactivate_batch = true) {
  set_active_effect(null);
  set_active_reaction(null);
  set_component_context(null);
  if (deactivate_batch) current_batch?.deactivate();
}
function increment_pending() {
  var effect2 = (
    /** @type {Effect} */
    active_effect
  );
  var boundary2 = effect2.b;
  var batch = (
    /** @type {Batch} */
    current_batch
  );
  var blocking = !!boundary2?.is_rendered();
  boundary2?.update_pending_count(1, batch);
  batch.increment(blocking, effect2);
  return () => {
    boundary2?.update_pending_count(-1, batch);
    batch.decrement(blocking, effect2);
  };
}
// @__NO_SIDE_EFFECTS__
function derived(fn) {
  var flags2 = DERIVED | DIRTY;
  if (active_effect !== null) {
    active_effect.f |= EFFECT_PRESERVED;
  }
  const signal = {
    ctx: component_context,
    deps: null,
    effects: null,
    equals,
    f: flags2,
    fn,
    reactions: null,
    rv: 0,
    v: (
      /** @type {V} */
      UNINITIALIZED
    ),
    wv: 0,
    parent: active_effect,
    ac: null
  };
  return signal;
}
const OBSOLETE = Symbol("obsolete");
// @__NO_SIDE_EFFECTS__
function async_derived(fn, label, location) {
  let parent = (
    /** @type {Effect | null} */
    active_effect
  );
  if (parent === null) {
    async_derived_orphan();
  }
  var promise = (
    /** @type {Promise<V>} */
    /** @type {unknown} */
    void 0
  );
  var signal = source(
    /** @type {V} */
    UNINITIALIZED
  );
  var should_suspend = !active_reaction;
  var deferreds = /* @__PURE__ */ new Set();
  async_effect(() => {
    var effect2 = (
      /** @type {Effect} */
      active_effect
    );
    var d = deferred();
    promise = d.promise;
    try {
      Promise.resolve(fn()).then(d.resolve, (e) => {
        if (e !== STALE_REACTION) d.reject(e);
      }).finally(unset_context);
    } catch (error) {
      d.reject(error);
      unset_context();
    }
    var batch = (
      /** @type {Batch} */
      current_batch
    );
    if (should_suspend) {
      if ((effect2.f & REACTION_RAN) !== 0) {
        var decrement_pending = increment_pending();
      }
      if (
        // boundary can be null if the async derived is inside an $effect.root not connected to the component render tree
        parent.b?.is_rendered()
      ) {
        batch.async_deriveds.get(effect2)?.reject(OBSOLETE);
      } else {
        for (const d2 of deferreds.values()) {
          d2.reject(OBSOLETE);
        }
      }
      deferreds.add(d);
      batch.async_deriveds.set(effect2, d);
    }
    const handler = (value, error = void 0) => {
      decrement_pending?.();
      deferreds.delete(d);
      if (error === OBSOLETE) return;
      batch.activate();
      if (error) {
        signal.f |= ERROR_VALUE;
        internal_set(signal, error);
      } else {
        if ((signal.f & ERROR_VALUE) !== 0) {
          signal.f ^= ERROR_VALUE;
        }
        internal_set(signal, value);
      }
      batch.deactivate();
    };
    d.promise.then(handler, (e) => handler(null, e || "unknown"));
  });
  teardown(() => {
    for (const d of deferreds) {
      d.reject(OBSOLETE);
    }
  });
  return new Promise((fulfil) => {
    function next(p) {
      function go() {
        if (p === promise) {
          fulfil(signal);
        } else {
          next(promise);
        }
      }
      p.then(go, go);
    }
    next(promise);
  });
}
// @__NO_SIDE_EFFECTS__
function user_derived(fn) {
  const d = /* @__PURE__ */ derived(fn);
  push_reaction_value(d);
  return d;
}
// @__NO_SIDE_EFFECTS__
function derived_safe_equal(fn) {
  const signal = /* @__PURE__ */ derived(fn);
  signal.equals = safe_equals;
  return signal;
}
function destroy_derived_effects(derived2) {
  var effects = derived2.effects;
  if (effects !== null) {
    derived2.effects = null;
    for (var i = 0; i < effects.length; i += 1) {
      destroy_effect(
        /** @type {Effect} */
        effects[i]
      );
    }
  }
}
function execute_derived(derived2) {
  var value;
  var prev_active_effect = active_effect;
  var parent = derived2.parent;
  if (!is_destroying_effect && parent !== null && derived2.v !== UNINITIALIZED && // if it was never evaluated before, it's guaranteed to fail downstream, so we try to execute instead
  (parent.f & (DESTROYED | INERT)) !== 0) {
    derived_inert();
    return derived2.v;
  }
  set_active_effect(parent);
  {
    try {
      destroy_derived_effects(derived2);
      value = update_reaction(derived2);
    } finally {
      set_active_effect(prev_active_effect);
    }
  }
  return value;
}
function update_derived(derived2) {
  var value = execute_derived(derived2);
  if (!derived2.equals(value)) {
    derived2.wv = increment_write_version();
    if (!current_batch?.is_fork || derived2.deps === null) {
      if (current_batch !== null) {
        current_batch.capture(derived2, value, true);
        previous_batch?.capture(derived2, value, true);
      } else {
        derived2.v = value;
      }
      if (derived2.deps === null) {
        set_signal_status(derived2, CLEAN);
        return;
      }
    }
  }
  if (is_destroying_effect) {
    return;
  }
  if (batch_values !== null) {
    if (effect_tracking() || current_batch?.is_fork) {
      batch_values.set(derived2, value);
    }
  } else {
    update_derived_status(derived2);
  }
}
function freeze_derived_effects(derived2) {
  if (derived2.effects === null) return;
  for (const e of derived2.effects) {
    if (e.teardown || e.ac) {
      e.teardown?.();
      if (e.ac !== null) {
        without_reactive_context(() => {
          e.ac.abort(STALE_REACTION);
          e.ac = null;
        });
      }
      if (e.fn !== null) e.teardown = noop;
      remove_reactions(e, 0);
      destroy_effect_children(e);
    }
  }
}
function unfreeze_derived_effects(derived2) {
  if (derived2.effects === null) return;
  for (const e of derived2.effects) {
    if (e.teardown && e.fn !== null) {
      update_effect(e);
    }
  }
}
let first_batch = null;
let last_batch = null;
let current_batch = null;
let previous_batch = null;
let batch_values = null;
let last_scheduled_effect = null;
let is_processing = false;
let collected_effects = null;
let legacy_updates = null;
var flush_count = 0;
var source_stacks = /* @__PURE__ */ new Set();
let uid = 1;
class Batch {
  id = uid++;
  /** True as soon as `#process` was called */
  started = false;
  linked = true;
  /** @type {Batch | null} */
  prev = null;
  /** @type {Batch | null} */
  next = null;
  /** @type {Map<Effect, ReturnType<typeof deferred<any>>>} */
  async_deriveds = /* @__PURE__ */ new Map();
  /**
   * The current values of any signals that are updated in this batch.
   * Tuple format: [value, is_derived] (note: is_derived is false for deriveds, too, if they were overridden via assignment)
   * The keys of this map are identical to `this.previous`
   * @type {Map<Value, [any, boolean]>}
   */
  current = /* @__PURE__ */ new Map();
  /**
   * The values of any signals (sources and deriveds) that are updated in this batch _before_ those updates took place.
   * The keys of this map are identical to `this.current`
   * @type {Map<Value, any>}
   */
  previous = /* @__PURE__ */ new Map();
  /**
   * When the batch is committed (and the DOM is updated), we need to remove old branches
   * and append new ones by calling the functions added inside (if/each/key/etc) blocks
   * @type {Set<(batch: Batch) => void>}
   */
  #commit_callbacks = /* @__PURE__ */ new Set();
  /**
   * If a fork is discarded, we need to destroy any effects that are no longer needed
   * @type {Set<(batch: Batch) => void>}
   */
  #discard_callbacks = /* @__PURE__ */ new Set();
  /**
   * The number of async effects that are currently in flight
   */
  #pending = 0;
  /**
   * Async effects that are currently in flight, _not_ inside a pending boundary
   * @type {Map<Effect, number>}
   */
  #blocking_pending = /* @__PURE__ */ new Map();
  /**
   * A deferred that resolves when the batch is committed, used with `settled()`
   * TODO replace with Promise.withResolvers once supported widely enough
   * @type {{ promise: Promise<void>, resolve: (value?: any) => void, reject: (reason: unknown) => void } | null}
   */
  #deferred = null;
  /**
   * Effects that were scheduled in this batch but not yet 'resolved' into the
   * root effects that need to be flushed. Resolving — the upwards traversal that
   * marks the path to each effect on the shared effect tree (see #resolve) — is
   * deferred until the batch is processed, so that the markers are created and
   * consumed within a single traversal. Scheduling into other batches (which can
   * happen concurrently, e.g. while a batch is committed) can therefore never
   * observe (and be confused by) this batch's markers.
   * May contain duplicates — deduplication happens during resolving
   * @type {Effect[]}
   */
  #scheduled = [];
  /**
   * Effects created while this batch was active.
   * @type {Effect[]}
   */
  #new_effects = [];
  /**
   * Deferred effects (which run after async work has completed) and their status (DIRTY or MAYBE_DIRTY)
   * @type {Map<Effect, number>}
   */
  #dirty_reactions = /* @__PURE__ */ new Map();
  /**
   * A map of branches that still exist, but will be destroyed when this batch
   * is committed — we skip over these during `process`.
   * The value contains child effects that were dirty/maybe_dirty before being reset,
   * so they can be rescheduled if the branch survives.
   * @type {Map<Effect, { d: Effect[], m: Effect[] }>}
   */
  #skipped_branches = /* @__PURE__ */ new Map();
  /**
   * Inverse of #skipped_branches which we need to tell prior batches to unskip them when committing
   * @type {Set<Effect>}
   */
  #unskipped_branches = /* @__PURE__ */ new Set();
  is_fork = false;
  #decrement_queued = false;
  constructor() {
    if (last_batch === null) {
      first_batch = last_batch = this;
    } else {
      last_batch.next = this;
      this.prev = last_batch;
    }
    last_batch = this;
  }
  #is_deferred() {
    if (this.is_fork) return true;
    for (const effect2 of this.#blocking_pending.keys()) {
      if (!this.#is_skipped(effect2)) {
        return true;
      }
    }
    return false;
  }
  /**
   * Whether `effect` is inside a branch that this batch skips
   * @param {Effect} effect
   */
  #is_skipped(effect2) {
    for (var e = (
      /** @type {Effect | null} */
      effect2
    ); e !== null; e = e.parent) {
      if (this.#skipped_branches.has(e)) return true;
    }
    return false;
  }
  /**
   * Add an effect to the #skipped_branches map and reset its children
   * @param {Effect} effect
   */
  skip_effect(effect2) {
    if (!this.#skipped_branches.has(effect2)) {
      this.#skipped_branches.set(effect2, { d: [], m: [] });
    }
    this.#unskipped_branches.delete(effect2);
  }
  /**
   * Remove an effect from the #skipped_branches map and reschedule
   * any tracked dirty/maybe_dirty child effects
   * @param {Effect} effect
   * @param {(e: Effect) => void} callback
   */
  unskip_effect(effect2, callback = (e) => this.schedule(e)) {
    var tracked = this.#skipped_branches.get(effect2);
    if (tracked) {
      this.#skipped_branches.delete(effect2);
      for (var e of tracked.d) {
        set_signal_status(e, DIRTY);
        callback(e);
      }
      for (e of tracked.m) {
        set_signal_status(e, MAYBE_DIRTY);
        callback(e);
      }
    }
    this.#unskipped_branches.add(effect2);
  }
  /**
   * Convert the effects that were scheduled in this batch into the root effects
   * that need to be traversed, marking the path to each effect (by clearing the
   * `CLEAN` flag on ancestor branches) so that the traversal can find them.
   * This happens right before traversal rather than at scheduling time, so that
   * the markers left on the (shared) effect tree are created and consumed within
   * a single traversal — scheduling into other batches can never observe them
   * @returns {Effect[]}
   */
  #resolve() {
    var roots = [];
    for (const effect2 of this.#scheduled) {
      if ((effect2.f & DESTROYED) !== 0 || (effect2.f & (DIRTY | MAYBE_DIRTY)) === 0) continue;
      var e = effect2;
      var covered = false;
      while (e.parent !== null) {
        e = e.parent;
        var flags2 = e.f;
        if ((flags2 & (ROOT_EFFECT | BRANCH_EFFECT)) !== 0) {
          if ((flags2 & CLEAN) === 0) {
            covered = true;
            break;
          }
          e.f ^= CLEAN;
        }
      }
      if (!covered) {
        roots.push(e);
      }
    }
    this.#scheduled = [];
    return roots;
  }
  #process() {
    this.started = true;
    for (const [e, status] of this.#dirty_reactions) {
      set_signal_status(e, status);
      this.schedule(e);
    }
    this.apply();
    var effects = collected_effects = [];
    var render_effects = [];
    var updates = legacy_updates = [];
    while (this.#scheduled.length > 0) {
      if (flush_count++ > 1e3) {
        this.#unlink();
        infinite_loop_guard();
      }
      for (const root2 of this.#resolve()) {
        try {
          this.#traverse(root2, effects, render_effects);
        } catch (e) {
          reset_all(root2);
          if (!this.#is_deferred()) this.discard();
          throw e;
        }
      }
    }
    current_batch = null;
    if (updates.length > 0) {
      var batch = Batch.ensure();
      for (const e of updates) {
        batch.schedule(e);
      }
    }
    collected_effects = null;
    legacy_updates = null;
    if (this.#is_deferred()) {
      this.#defer_effects(render_effects);
      this.#defer_effects(effects);
      for (const [e, t] of this.#skipped_branches) {
        reset_branch(e, t);
      }
      if (updates.length > 0) {
        /** @type {unknown} */
        current_batch.#process();
      }
      return;
    }
    const earlier_batch = this.#find_earlier_batch();
    if (earlier_batch) {
      this.#defer_effects(render_effects);
      this.#defer_effects(effects);
      earlier_batch.#merge(this);
      return;
    }
    this.#dirty_reactions.clear();
    for (const fn of this.#commit_callbacks) fn(this);
    this.#commit_callbacks.clear();
    previous_batch = this;
    flush_queued_effects(render_effects);
    flush_queued_effects(effects);
    previous_batch = null;
    this.#deferred?.resolve();
    var next_batch = (
      /** @type {Batch | null} */
      /** @type {unknown} */
      current_batch
    );
    if (this.#pending === 0 && (this.#scheduled.length === 0 || next_batch !== null)) {
      this.#unlink();
    }
    if (next_batch !== null) {
      old_values.clear();
      next_batch.#process();
    }
  }
  /**
   * Traverse the effect tree, executing effects or stashing
   * them for later execution as appropriate
   * @param {Effect} root
   * @param {Effect[]} effects
   * @param {Effect[]} render_effects
   */
  #traverse(root2, effects, render_effects) {
    root2.f ^= CLEAN;
    var effect2 = root2.first;
    while (effect2 !== null) {
      var flags2 = effect2.f;
      var is_branch = (flags2 & (BRANCH_EFFECT | ROOT_EFFECT)) !== 0;
      var is_skippable_branch = is_branch && (flags2 & CLEAN) !== 0;
      var skip = is_skippable_branch || (flags2 & INERT) !== 0 || this.#skipped_branches.has(effect2);
      if (!skip && effect2.fn !== null) {
        if (is_branch) {
          effect2.f ^= CLEAN;
        } else if ((flags2 & EFFECT) !== 0) {
          effects.push(effect2);
        } else if (is_dirty(effect2)) {
          if ((flags2 & BLOCK_EFFECT) !== 0) this.add_dirty_reaction(effect2, MAYBE_DIRTY);
          update_effect(effect2);
        }
        var child2 = effect2.first;
        if (child2 !== null) {
          effect2 = child2;
          continue;
        }
      }
      while (effect2 !== null) {
        var next = effect2.next;
        if (next !== null) {
          effect2 = next;
          break;
        }
        effect2 = effect2.parent;
      }
    }
  }
  #find_earlier_batch() {
    for (var batch = this.prev; batch !== null; batch = batch.prev) {
      if (!batch.is_fork && this.#intersects(batch)) return batch;
    }
    return null;
  }
  /** @param {Batch} batch */
  #intersects(batch) {
    for (const [source2, [, is_derived]] of this.current) {
      if (is_derived) continue;
      if (batch.current.has(source2)) return true;
    }
    return false;
  }
  /**
   * @param {Batch} batch
   */
  #merge(batch) {
    for (const [source2, value] of batch.current) {
      if (!this.previous.has(source2) && batch.previous.has(source2)) {
        this.previous.set(source2, batch.previous.get(source2));
      }
      this.current.set(source2, value);
    }
    for (const [effect2, deferred2] of batch.async_deriveds) {
      const d = this.async_deriveds.get(effect2);
      if (d) deferred2.promise.then(d.resolve).catch(d.reject);
    }
    batch.async_deriveds.clear();
    this.transfer_reactions(batch.#dirty_reactions);
    const mark = (value) => {
      var reactions = value.reactions;
      if (reactions === null) return;
      if ((value.f & DERIVED) !== 0 && (value.f & (DIRTY | MAYBE_DIRTY)) === 0) {
        return;
      }
      for (const reaction of reactions) {
        var flags2 = reaction.f;
        if ((flags2 & DERIVED) !== 0) {
          mark(
            /** @type {Derived} */
            reaction
          );
        } else {
          var effect2 = (
            /** @type {Effect} */
            reaction
          );
          if (flags2 & (ASYNC | BLOCK_EFFECT) && !this.async_deriveds.has(effect2)) {
            this.#dirty_reactions.delete(effect2);
            set_signal_status(effect2, DIRTY);
            this.schedule(effect2);
          }
        }
      }
    };
    for (const source2 of this.current.keys()) {
      mark(source2);
    }
    this.oncommit(() => batch.discard());
    batch.#unlink();
    current_batch = this;
    this.#process();
  }
  /**
   * @param {Effect[]} effects
   */
  #defer_effects(effects) {
    for (var i = 0; i < effects.length; i += 1) {
      defer_effect(effects[i], this.#dirty_reactions);
    }
  }
  /**
   * Associate a change to a given source with the current
   * batch, noting its previous and current values
   * @param {Value} source
   * @param {any} value
   * @param {boolean} [is_derived]
   */
  capture(source2, value, is_derived = false) {
    if (source2.v !== UNINITIALIZED && !this.previous.has(source2)) {
      this.previous.set(source2, source2.v);
    }
    if ((source2.f & ERROR_VALUE) === 0) {
      this.current.set(source2, [value, is_derived]);
      batch_values?.set(source2, value);
    }
    if (!this.is_fork) {
      source2.v = value;
    }
  }
  activate() {
    current_batch = this;
  }
  deactivate() {
    current_batch = null;
    batch_values = null;
  }
  flush() {
    try {
      if (DEV) ;
      is_processing = true;
      current_batch = this;
      this.#process();
    } finally {
      flush_count = 0;
      last_scheduled_effect = null;
      collected_effects = null;
      legacy_updates = null;
      is_processing = false;
      current_batch = null;
      batch_values = null;
      old_values.clear();
    }
  }
  discard() {
    for (const fn of this.#discard_callbacks) fn(this);
    this.#discard_callbacks.clear();
    for (const deferred2 of this.async_deriveds.values()) {
      deferred2.reject(OBSOLETE);
    }
    this.#unlink();
    this.#deferred?.resolve();
  }
  /**
   * @param {Effect} effect
   */
  register_created_effect(effect2) {
    this.#new_effects.push(effect2);
  }
  #commit() {
    for (let batch = first_batch; batch !== null; batch = batch.next) {
      var is_earlier = batch.id < this.id;
      var sources = [];
      for (const [source3, [value, is_derived]] of this.current) {
        if (batch.current.has(source3)) {
          var batch_value = (
            /** @type {[any, boolean]} */
            batch.current.get(source3)[0]
          );
          if (is_earlier && value !== batch_value) {
            batch.current.set(source3, [value, is_derived]);
          } else {
            continue;
          }
        }
        sources.push(source3);
      }
      if (is_earlier) {
        for (const [effect2, deferred2] of this.async_deriveds) {
          const d = batch.async_deriveds.get(effect2);
          if (d) deferred2.promise.then(d.resolve).catch(d.reject);
        }
      }
      var current = [...batch.current.keys()].filter(
        (source3) => !/** @type {[any, boolean]} */
        batch.current.get(source3)[1]
      );
      if (!batch.started || current.length === 0) continue;
      var others = current.filter((source3) => !this.current.has(source3));
      if (others.length === 0) {
        if (is_earlier) {
          batch.discard();
        }
      } else if (sources.length > 0) {
        if (is_earlier) {
          for (const unskipped of this.#unskipped_branches) {
            batch.unskip_effect(unskipped, (e) => {
              if ((e.f & (BLOCK_EFFECT | ASYNC)) !== 0) {
                batch.schedule(e);
              } else {
                batch.#defer_effects([e]);
              }
            });
          }
        }
        batch.activate();
        var marked = /* @__PURE__ */ new Set();
        var checked = /* @__PURE__ */ new Map();
        for (var source2 of sources) {
          mark_effects(source2, others, marked, checked);
        }
        checked = /* @__PURE__ */ new Map();
        var current_unequal = [...batch.current].filter(([c, v1]) => {
          const v2 = this.current.get(c);
          if (!v2) return true;
          return v2[0] !== v1[0] || v2[1] !== v1[1];
        }).map(([c]) => c);
        if (current_unequal.length > 0) {
          for (const effect2 of this.#new_effects) {
            if ((effect2.f & (DESTROYED | INERT | EAGER_EFFECT)) === 0 && depends_on(effect2, current_unequal, checked)) {
              if ((effect2.f & (ASYNC | BLOCK_EFFECT)) !== 0) {
                set_signal_status(effect2, DIRTY);
                batch.schedule(effect2);
              } else {
                batch.add_dirty_reaction(effect2, DIRTY);
              }
            }
          }
        }
        if (batch.#scheduled.length > 0 && !batch.#decrement_queued) {
          batch.apply();
          for (var root2 of batch.#resolve()) {
            batch.#traverse(root2, [], []);
          }
        }
        batch.deactivate();
      }
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  increment(blocking, effect2) {
    this.#pending += 1;
    if (blocking) {
      let blocking_pending_count = this.#blocking_pending.get(effect2) ?? 0;
      this.#blocking_pending.set(effect2, blocking_pending_count + 1);
    }
  }
  /**
   * @param {boolean} blocking
   * @param {Effect} effect
   */
  decrement(blocking, effect2) {
    this.#pending -= 1;
    if (blocking) {
      let blocking_pending_count = this.#blocking_pending.get(effect2) ?? 0;
      if (blocking_pending_count === 1) {
        this.#blocking_pending.delete(effect2);
      } else {
        this.#blocking_pending.set(effect2, blocking_pending_count - 1);
      }
    }
    if (this.#decrement_queued) return;
    this.#decrement_queued = true;
    queue_micro_task(() => {
      this.#decrement_queued = false;
      if (this.linked) {
        this.flush();
      }
    });
  }
  /**
   * @param {Map<Effect, number>} dirty_reactions
   */
  transfer_reactions(dirty_reactions) {
    for (const [effect2, status] of dirty_reactions) {
      this.add_dirty_reaction(effect2, status);
    }
    dirty_reactions.clear();
  }
  /**
   * @param {Effect} effect
   * @param {number} status
   */
  add_dirty_reaction(effect2, status) {
    if (status === DIRTY || this.#dirty_reactions.get(effect2) !== DIRTY) {
      this.#dirty_reactions.set(effect2, status);
    }
  }
  /** @param {(batch: Batch) => void} fn */
  oncommit(fn) {
    this.#commit_callbacks.add(fn);
  }
  /** @param {(batch: Batch) => void} fn */
  ondiscard(fn) {
    this.#discard_callbacks.add(fn);
  }
  settled() {
    return (this.#deferred ??= deferred()).promise;
  }
  static ensure() {
    if (current_batch === null) {
      const batch = current_batch = new Batch();
      if (!is_processing && true) {
        queue_micro_task(() => {
          if (!batch.started) {
            batch.flush();
          }
        });
      }
    }
    return current_batch;
  }
  apply() {
    {
      batch_values = null;
      return;
    }
  }
  /**
   *
   * @param {Effect} effect
   */
  schedule(effect2) {
    last_scheduled_effect = effect2;
    if (effect2.b?.is_pending && (effect2.f & (EFFECT | RENDER_EFFECT | MANAGED_EFFECT)) !== 0 && (effect2.f & REACTION_RAN) === 0) {
      effect2.b.defer_effect(effect2);
      return;
    }
    this.#scheduled.push(effect2);
  }
  #unlink() {
    if (!this.linked) return;
    var prev = this.prev;
    var next = this.next;
    if (prev === null) {
      first_batch = next;
    } else {
      prev.next = next;
    }
    if (next === null) {
      last_batch = prev;
    } else {
      next.prev = prev;
    }
    this.linked = false;
  }
}
function infinite_loop_guard() {
  try {
    effect_update_depth_exceeded();
  } catch (error) {
    invoke_error_boundary(error, last_scheduled_effect);
  }
}
let eager_block_effects = null;
function flush_queued_effects(effects) {
  var length = effects.length;
  if (length === 0) return;
  var i = 0;
  while (i < length) {
    var effect2 = effects[i++];
    if ((effect2.f & (DESTROYED | INERT)) === 0 && is_dirty(effect2)) {
      eager_block_effects = /* @__PURE__ */ new Set();
      update_effect(effect2);
      if (effect2.deps === null && effect2.first === null && effect2.nodes === null && effect2.teardown === null && effect2.ac === null) {
        unlink_effect(effect2);
      }
      if (eager_block_effects?.size > 0) {
        old_values.clear();
        for (const e of eager_block_effects) {
          if ((e.f & (DESTROYED | INERT)) !== 0) continue;
          const ordered_effects = [e];
          let ancestor = e.parent;
          while (ancestor !== null) {
            if (eager_block_effects.has(ancestor)) {
              eager_block_effects.delete(ancestor);
              ordered_effects.push(ancestor);
            }
            ancestor = ancestor.parent;
          }
          for (let j = ordered_effects.length - 1; j >= 0; j--) {
            const e2 = ordered_effects[j];
            if ((e2.f & (DESTROYED | INERT)) !== 0) continue;
            update_effect(e2);
          }
        }
        eager_block_effects.clear();
      }
    }
  }
  eager_block_effects = null;
}
function mark_effects(value, sources, marked, checked) {
  if (marked.has(value)) return;
  marked.add(value);
  if (value.reactions !== null) {
    for (const reaction of value.reactions) {
      const flags2 = reaction.f;
      if ((flags2 & DERIVED) !== 0) {
        mark_effects(
          /** @type {Derived} */
          reaction,
          sources,
          marked,
          checked
        );
      } else if ((flags2 & (ASYNC | BLOCK_EFFECT)) !== 0 && (flags2 & DIRTY) === 0 && depends_on(reaction, sources, checked)) {
        set_signal_status(reaction, DIRTY);
        schedule_effect(
          /** @type {Effect} */
          reaction
        );
      }
    }
  }
}
function depends_on(reaction, sources, checked) {
  const depends = checked.get(reaction);
  if (depends !== void 0) return depends;
  if (reaction.deps !== null) {
    for (const dep of reaction.deps) {
      if (includes.call(sources, dep)) {
        return true;
      }
      if ((dep.f & DERIVED) !== 0 && depends_on(
        /** @type {Derived} */
        dep,
        sources,
        checked
      )) {
        checked.set(
          /** @type {Derived} */
          dep,
          true
        );
        return true;
      }
    }
  }
  checked.set(reaction, false);
  return false;
}
function schedule_effect(effect2) {
  current_batch.schedule(effect2);
}
function reset_branch(effect2, tracked) {
  if ((effect2.f & BRANCH_EFFECT) !== 0 && (effect2.f & CLEAN) !== 0) {
    return;
  }
  if ((effect2.f & DIRTY) !== 0) {
    tracked.d.push(effect2);
  } else if ((effect2.f & MAYBE_DIRTY) !== 0) {
    tracked.m.push(effect2);
  }
  set_signal_status(effect2, CLEAN);
  var e = effect2.first;
  while (e !== null) {
    reset_branch(e, tracked);
    e = e.next;
  }
}
function reset_all(effect2) {
  set_signal_status(effect2, CLEAN);
  var e = effect2.first;
  while (e !== null) {
    reset_all(e);
    e = e.next;
  }
}
let eager_effects = /* @__PURE__ */ new Set();
const old_values = /* @__PURE__ */ new Map();
let eager_effects_deferred = false;
function source(v, stack) {
  var signal = {
    f: 0,
    v,
    reactions: null,
    equals,
    rv: 0,
    wv: 0
  };
  return signal;
}
// @__NO_SIDE_EFFECTS__
function state(v, stack) {
  const s = source(v);
  push_reaction_value(s);
  return s;
}
// @__NO_SIDE_EFFECTS__
function mutable_source(initial_value, immutable = false, trackable = true) {
  const s = source(initial_value);
  if (!immutable) {
    s.equals = safe_equals;
  }
  return s;
}
function set(source2, value, should_proxy = false) {
  if (active_reaction !== null && // since we are untracking the function inside `$inspect.with` we need to add this check
  // to ensure we error if state is set inside an inspect effect
  (!untracking || (active_reaction.f & EAGER_EFFECT) !== 0) && is_runes() && (active_reaction.f & (DERIVED | BLOCK_EFFECT | ASYNC | EAGER_EFFECT)) !== 0 && (current_sources === null || !current_sources.has(source2))) {
    state_unsafe_mutation();
  }
  let new_value = should_proxy ? proxy(value) : value;
  return internal_set(source2, new_value, legacy_updates);
}
var seen = null;
var count_deps = 0;
function internal_set(source2, value, updated_during_traversal = null) {
  if (!source2.equals(value)) {
    if (is_destroying_effect) {
      old_values.set(source2, value);
    } else if (!old_values.has(source2)) {
      old_values.set(source2, source2.v);
    }
    var batch = Batch.ensure();
    batch.capture(source2, value);
    if ((source2.f & DERIVED) !== 0) {
      const derived2 = (
        /** @type {Derived} */
        source2
      );
      if ((source2.f & DIRTY) !== 0) {
        execute_derived(derived2);
      }
      if (batch_values === null) {
        update_derived_status(derived2);
      }
    }
    source2.wv = increment_write_version();
    seen = null;
    count_deps = 0;
    mark_reactions(source2, DIRTY, updated_during_traversal);
    seen = null;
    if (active_effect !== null && (active_effect.f & CLEAN) !== 0 && (active_effect.f & (BRANCH_EFFECT | ROOT_EFFECT)) === 0) {
      if (untracked_writes === null) {
        set_untracked_writes([source2]);
      } else {
        untracked_writes.push(source2);
      }
    }
    if (!batch.is_fork && eager_effects.size > 0 && !eager_effects_deferred) {
      flush_eager_effects();
    }
  }
  return value;
}
function flush_eager_effects() {
  eager_effects_deferred = false;
  for (const effect2 of eager_effects) {
    if ((effect2.f & CLEAN) !== 0) {
      set_signal_status(effect2, MAYBE_DIRTY);
    }
    let dirty;
    try {
      dirty = is_dirty(effect2);
    } catch {
      dirty = true;
    }
    if (dirty) {
      update_effect(effect2);
    }
  }
  eager_effects.clear();
}
function increment(source2) {
  set(source2, source2.v + 1);
}
function mark_reactions(signal, status, updated_during_traversal) {
  var reactions = signal.reactions;
  if (reactions === null) return;
  var length = reactions.length;
  count_deps += length;
  if (count_deps > 1e5 && seen === null) seen = /* @__PURE__ */ new Set();
  if (seen !== null) {
    if (seen.has(signal)) return;
    seen.add(signal);
  }
  for (var i = 0; i < length; i++) {
    var reaction = reactions[i];
    var flags2 = reaction.f;
    var not_dirty = (flags2 & DIRTY) === 0;
    if (not_dirty) {
      set_signal_status(reaction, status);
    }
    if ((flags2 & EAGER_EFFECT) !== 0) {
      eager_effects.add(
        /** @type {Effect} */
        reaction
      );
    } else if ((flags2 & DERIVED) !== 0) {
      var derived2 = (
        /** @type {Derived} */
        reaction
      );
      batch_values?.delete(derived2);
      mark_reactions(derived2, MAYBE_DIRTY, updated_during_traversal);
    } else if (not_dirty) {
      var effect2 = (
        /** @type {Effect} */
        reaction
      );
      if ((flags2 & BLOCK_EFFECT) !== 0 && eager_block_effects !== null) {
        eager_block_effects.add(effect2);
      }
      if (updated_during_traversal !== null) {
        updated_during_traversal.push(effect2);
      } else {
        schedule_effect(effect2);
      }
    }
  }
}
function proxy(value) {
  if (typeof value !== "object" || value === null || STATE_SYMBOL in value || COMPONENT_SYMBOL in value) {
    return value;
  }
  const prototype = get_prototype_of(value);
  if (prototype !== object_prototype && prototype !== array_prototype) {
    return value;
  }
  var sources = /* @__PURE__ */ new Map();
  var is_proxied_array = is_array(value);
  var version = /* @__PURE__ */ state(0);
  var parent_version = update_version;
  var with_parent = (fn) => {
    if (update_version === parent_version) {
      return fn();
    }
    var reaction = active_reaction;
    var version2 = update_version;
    set_active_reaction(null);
    set_update_version(parent_version);
    var result = fn();
    set_active_reaction(reaction);
    set_update_version(version2);
    return result;
  };
  if (is_proxied_array) {
    sources.set("length", /* @__PURE__ */ state(
      /** @type {any[]} */
      value.length
    ));
  }
  return new Proxy(
    /** @type {any} */
    value,
    {
      defineProperty(_, prop2, descriptor) {
        if (!("value" in descriptor) || descriptor.configurable === false || descriptor.enumerable === false || descriptor.writable === false) {
          state_descriptors_fixed();
        }
        var s = sources.get(prop2);
        if (s === void 0) {
          with_parent(() => {
            var s2 = /* @__PURE__ */ state(descriptor.value);
            sources.set(prop2, s2);
            return s2;
          });
        } else {
          set(s, descriptor.value, true);
        }
        return true;
      },
      deleteProperty(target, prop2) {
        var s = sources.get(prop2);
        if (s === void 0) {
          if (prop2 in target) {
            const s2 = with_parent(() => /* @__PURE__ */ state(UNINITIALIZED));
            sources.set(prop2, s2);
            increment(version);
          }
        } else {
          set(s, UNINITIALIZED);
          increment(version);
        }
        return true;
      },
      get(target, prop2, receiver) {
        if (prop2 === STATE_SYMBOL) {
          return value;
        }
        var s = sources.get(prop2);
        var exists = prop2 in target;
        if (s === void 0 && (!exists || get_descriptor(target, prop2)?.writable)) {
          s = with_parent(() => {
            var p = proxy(exists ? target[prop2] : UNINITIALIZED);
            var s2 = /* @__PURE__ */ state(p);
            return s2;
          });
          sources.set(prop2, s);
        }
        if (s !== void 0) {
          var v = get(s);
          return v === UNINITIALIZED ? void 0 : v;
        }
        return Reflect.get(target, prop2, receiver);
      },
      getOwnPropertyDescriptor(target, prop2) {
        this.has?.(target, prop2);
        var descriptor = Reflect.getOwnPropertyDescriptor(target, prop2);
        var s = sources.get(prop2);
        if (s !== void 0) {
          var value2 = get(s);
          if (value2 === UNINITIALIZED) {
            return void 0;
          }
          if (descriptor && "value" in descriptor) {
            descriptor.value = value2;
          } else {
            return {
              enumerable: true,
              configurable: true,
              value: value2,
              writable: true
            };
          }
        }
        return descriptor;
      },
      has(target, prop2) {
        if (prop2 === STATE_SYMBOL) {
          return true;
        }
        var s = sources.get(prop2);
        var has = s !== void 0 && s.v !== UNINITIALIZED || Reflect.has(target, prop2);
        if (s !== void 0 || (active_effect !== null || active_reaction !== null) && (!has || get_descriptor(target, prop2)?.writable)) {
          if (s === void 0) {
            s = with_parent(() => {
              var p = has ? proxy(target[prop2]) : UNINITIALIZED;
              var s2 = /* @__PURE__ */ state(p);
              return s2;
            });
            sources.set(prop2, s);
          }
          var value2 = get(s);
          if (value2 === UNINITIALIZED) {
            return false;
          }
        }
        return has;
      },
      set(target, prop2, value2, receiver) {
        var s = sources.get(prop2);
        var has = prop2 in target;
        if (is_proxied_array && prop2 === "length") {
          for (var i = value2; i < /** @type {Source<number>} */
          s.v; i += 1) {
            var other_s = sources.get(i + "");
            if (other_s !== void 0) {
              set(other_s, UNINITIALIZED);
            } else if (i in target) {
              other_s = with_parent(() => /* @__PURE__ */ state(UNINITIALIZED));
              sources.set(i + "", other_s);
            }
          }
        }
        if (s === void 0) {
          if (!has || get_descriptor(target, prop2)?.writable) {
            s = with_parent(() => /* @__PURE__ */ state(void 0));
            set(s, proxy(value2));
            sources.set(prop2, s);
          }
        } else {
          has = s.v !== UNINITIALIZED;
          var p = with_parent(() => proxy(value2));
          set(s, p);
        }
        var descriptor = Reflect.getOwnPropertyDescriptor(target, prop2);
        if (descriptor?.set) {
          descriptor.set.call(receiver, value2);
        }
        if (!has) {
          if (is_proxied_array && typeof prop2 === "string") {
            var ls = (
              /** @type {Source<number>} */
              sources.get("length")
            );
            var n = Number(prop2);
            if (Number.isInteger(n) && n >= ls.v) {
              set(ls, n + 1);
            }
          }
          increment(version);
        }
        return true;
      },
      ownKeys(target) {
        get(version);
        var own_keys = Reflect.ownKeys(target).filter((key2) => {
          var source3 = sources.get(key2);
          return source3 === void 0 || source3.v !== UNINITIALIZED;
        });
        for (var [key, source2] of sources) {
          if (source2.v !== UNINITIALIZED && !(key in target)) {
            own_keys.push(key);
          }
        }
        return own_keys;
      },
      setPrototypeOf() {
        state_prototype_fixed();
      }
    }
  );
}
var $window;
var is_firefox;
var first_child_getter;
var next_sibling_getter;
function init_operations() {
  if ($window !== void 0) {
    return;
  }
  $window = window;
  is_firefox = /Firefox/.test(navigator.userAgent);
  var element_prototype = Element.prototype;
  var node_prototype = Node.prototype;
  var text_prototype = Text.prototype;
  first_child_getter = get_descriptor(node_prototype, "firstChild").get;
  next_sibling_getter = get_descriptor(node_prototype, "nextSibling").get;
  if (is_extensible(element_prototype)) {
    element_prototype[CLASS_CACHE] = void 0;
    element_prototype[ATTRIBUTES_CACHE] = null;
    element_prototype[STYLE_CACHE] = void 0;
    element_prototype.__e = void 0;
  }
  if (is_extensible(text_prototype)) {
    text_prototype[TEXT_CACHE] = void 0;
  }
}
function create_text(value = "") {
  return document.createTextNode(value);
}
// @__NO_SIDE_EFFECTS__
function get_first_child(node) {
  return (
    /** @type {TemplateNode | null} */
    first_child_getter.call(node)
  );
}
// @__NO_SIDE_EFFECTS__
function get_next_sibling(node) {
  return (
    /** @type {TemplateNode | null} */
    next_sibling_getter.call(node)
  );
}
function child(node, is_text) {
  {
    return /* @__PURE__ */ get_first_child(node);
  }
}
function first_child(node, is_text = false) {
  {
    var first = /* @__PURE__ */ get_first_child(node);
    if (first instanceof Comment && first.data === "") return /* @__PURE__ */ get_next_sibling(first);
    return first;
  }
}
function only_child(node, is_text = false) {
  {
    return /* @__PURE__ */ get_first_child(node);
  }
}
function sibling(node, count = 1, is_text = false) {
  let next_sibling = node;
  while (count--) {
    next_sibling = /** @type {TemplateNode} */
    /* @__PURE__ */ get_next_sibling(next_sibling);
  }
  {
    return next_sibling;
  }
}
function clear_text_content(node) {
  node.textContent = "";
}
function should_defer_append() {
  return false;
}
function create_element(tag, namespace, is) {
  {
    return (
      /** @type {T extends keyof HTMLElementTagNameMap ? HTMLElementTagNameMap[T] : Element} */
      is ? document.createElement(tag, { is }) : document.createElement(tag)
    );
  }
}
function handle_error(error) {
  var effect2 = active_effect;
  if (effect2 === null) {
    active_reaction.f |= ERROR_VALUE;
    return error;
  }
  if ((effect2.f & REACTION_RAN) === 0 && (effect2.f & EFFECT) === 0) {
    throw error;
  }
  invoke_error_boundary(error, effect2);
}
function invoke_error_boundary(error, effect2) {
  if (error === HYDRATION_ERROR) {
    throw error;
  }
  if (effect2 !== null && (effect2.f & DESTROYED) !== 0) {
    return;
  }
  while (effect2 !== null) {
    if ((effect2.f & BOUNDARY_EFFECT) !== 0 && (effect2.f & (DESTROYED | DESTROYING)) === 0) {
      if ((effect2.f & REACTION_RAN) === 0) {
        throw error;
      }
      try {
        effect2.b.error(error);
        return;
      } catch (e) {
        error = e;
      }
    }
    effect2 = effect2.parent;
  }
  throw error;
}
function push_effect(effect2, parent_effect) {
  var parent_last = parent_effect.last;
  if (parent_last === null) {
    parent_effect.last = parent_effect.first = effect2;
  } else {
    parent_last.next = effect2;
    effect2.prev = parent_last;
    parent_effect.last = effect2;
  }
}
function create_effect(type, fn) {
  var parent = active_effect;
  if (parent !== null && (parent.f & INERT) !== 0) {
    type |= INERT;
  }
  var effect2 = {
    ctx: component_context,
    deps: null,
    nodes: null,
    f: type | DIRTY | CONNECTED,
    first: null,
    fn,
    last: null,
    next: null,
    parent,
    b: parent && parent.b,
    prev: null,
    teardown: null,
    wv: 0,
    ac: null
  };
  current_batch?.register_created_effect(effect2);
  var e = effect2;
  if ((type & EFFECT) !== 0) {
    if (collected_effects !== null) {
      collected_effects.push(effect2);
    } else {
      Batch.ensure().schedule(effect2);
    }
  } else if (fn !== null) {
    try {
      update_effect(effect2);
    } catch (e2) {
      destroy_effect(effect2);
      throw e2;
    }
    if (e.deps === null && e.teardown === null && e.nodes === null && e.first === e.last && // either `null`, or a singular child
    (e.f & EFFECT_PRESERVED) === 0) {
      e = e.first;
      if ((type & BLOCK_EFFECT) !== 0 && (type & EFFECT_TRANSPARENT) !== 0 && e !== null) {
        e.f |= EFFECT_TRANSPARENT;
      }
    }
  }
  if (e !== null) {
    e.parent = parent;
    if (parent !== null) {
      push_effect(e, parent);
    }
    if (active_reaction !== null && (active_reaction.f & DERIVED) !== 0 && (type & ROOT_EFFECT) === 0) {
      var derived2 = (
        /** @type {Derived} */
        active_reaction
      );
      (derived2.effects ??= []).push(e);
    }
  }
  return effect2;
}
function effect_tracking() {
  return active_reaction !== null && !untracking;
}
function teardown(fn) {
  const effect2 = create_effect(RENDER_EFFECT, null);
  set_signal_status(effect2, CLEAN);
  effect2.teardown = fn;
  return effect2;
}
function create_user_effect(fn) {
  return create_effect(EFFECT | USER_EFFECT, fn);
}
function component_root(fn) {
  Batch.ensure();
  const effect2 = create_effect(ROOT_EFFECT | EFFECT_PRESERVED, fn);
  return (options = {}) => {
    return new Promise((fulfil) => {
      if (options.outro) {
        pause_effect(effect2, () => {
          destroy_effect(effect2);
          fulfil(void 0);
        });
      } else {
        destroy_effect(effect2);
        fulfil(void 0);
      }
    });
  };
}
function effect(fn) {
  return create_effect(EFFECT, fn);
}
function async_effect(fn) {
  return create_effect(ASYNC | EFFECT_PRESERVED, fn);
}
function render_effect(fn, flags2 = 0) {
  return create_effect(RENDER_EFFECT | flags2, fn);
}
function template_effect(fn, sync = [], async = [], blockers = []) {
  flatten(blockers, sync, async, (values) => {
    create_effect(RENDER_EFFECT, () => {
      fn(...values.map(get));
    });
  });
}
function block(fn, flags2 = 0) {
  var effect2 = create_effect(BLOCK_EFFECT | flags2, fn);
  return effect2;
}
function managed(fn, flags2 = 0) {
  var effect2 = create_effect(MANAGED_EFFECT | flags2, fn);
  return effect2;
}
function branch(fn) {
  return create_effect(BRANCH_EFFECT | EFFECT_PRESERVED, fn);
}
function execute_effect_teardown(effect2) {
  var teardown2 = effect2.teardown;
  if (teardown2 !== null) {
    const previously_destroying_effect = is_destroying_effect;
    const previous_reaction = active_reaction;
    set_is_destroying_effect(true);
    set_active_reaction(null);
    try {
      teardown2.call(null);
    } catch (error) {
      invoke_error_boundary(error, effect2.parent);
    } finally {
      set_is_destroying_effect(previously_destroying_effect);
      set_active_reaction(previous_reaction);
    }
  }
}
function destroy_effect_children(signal, remove_dom = false) {
  var effect2 = signal.first;
  signal.first = signal.last = null;
  while (effect2 !== null) {
    const controller = effect2.ac;
    if (controller !== null) {
      without_reactive_context(() => {
        controller.abort(STALE_REACTION);
      });
    }
    var next = effect2.next;
    if ((effect2.f & ROOT_EFFECT) !== 0) {
      effect2.parent = null;
    } else {
      destroy_effect(effect2, remove_dom);
    }
    effect2 = next;
  }
}
function destroy_block_effect_children(signal) {
  var effect2 = signal.first;
  while (effect2 !== null) {
    var next = effect2.next;
    if ((effect2.f & BRANCH_EFFECT) === 0) {
      destroy_effect(effect2);
    }
    effect2 = next;
  }
}
function destroy_effect(effect2, remove_dom = true) {
  var removed = false;
  if ((remove_dom || (effect2.f & HEAD_EFFECT) !== 0) && effect2.nodes !== null && effect2.nodes.end !== null) {
    remove_effect_dom(
      effect2.nodes.start,
      /** @type {TemplateNode} */
      effect2.nodes.end
    );
    removed = true;
  }
  effect2.f |= DESTROYING;
  destroy_effect_children(effect2, remove_dom && !removed);
  remove_reactions(effect2, 0);
  var transitions = effect2.nodes && effect2.nodes.t;
  if (transitions !== null) {
    for (const transition2 of transitions) {
      transition2.stop();
    }
  }
  execute_effect_teardown(effect2);
  effect2.f ^= DESTROYING;
  effect2.f |= DESTROYED;
  var parent = effect2.parent;
  if (parent !== null && parent.first !== null) {
    unlink_effect(effect2);
  }
  effect2.next = effect2.prev = effect2.teardown = effect2.ctx = effect2.deps = effect2.fn = effect2.nodes = effect2.ac = effect2.b = null;
}
function remove_effect_dom(node, end) {
  while (node !== null) {
    var next = node === end ? null : /* @__PURE__ */ get_next_sibling(node);
    node.remove();
    node = next;
  }
}
function unlink_effect(effect2) {
  var parent = effect2.parent;
  var prev = effect2.prev;
  var next = effect2.next;
  if (prev !== null) prev.next = next;
  if (next !== null) next.prev = prev;
  if (parent !== null) {
    if (parent.first === effect2) parent.first = next;
    if (parent.last === effect2) parent.last = prev;
  }
}
function pause_effect(effect2, callback, destroy = true) {
  var transitions = [];
  effect2.f |= PAUSED;
  pause_children(effect2, transitions, true);
  var fn = () => {
    if (destroy) destroy_effect(effect2);
    if (callback) callback();
  };
  var remaining = transitions.length;
  if (remaining > 0) {
    var check = () => --remaining || fn();
    for (var transition2 of transitions) {
      transition2.out(check);
    }
  } else {
    fn();
  }
}
function pause_children(effect2, transitions, local) {
  if ((effect2.f & INERT) !== 0) return;
  effect2.f ^= INERT;
  var t = effect2.nodes && effect2.nodes.t;
  if (t !== null) {
    for (const transition2 of t) {
      if (transition2.is_global || local) {
        transitions.push(transition2);
      }
    }
  }
  var child2 = effect2.first;
  while (child2 !== null) {
    var sibling2 = child2.next;
    if ((child2.f & ROOT_EFFECT) === 0) {
      var transparent = (child2.f & EFFECT_TRANSPARENT) !== 0 || // If this is a branch effect without a block effect parent,
      // it means the parent block effect was pruned. In that case,
      // transparency information was transferred to the branch effect.
      (child2.f & BRANCH_EFFECT) !== 0 && (effect2.f & BLOCK_EFFECT) !== 0;
      pause_children(child2, transitions, transparent ? local : false);
    }
    child2 = sibling2;
  }
}
function resume_effect(effect2) {
  effect2.f &= ~PAUSED;
  resume_children(effect2, true);
}
function resume_children(effect2, local) {
  if ((effect2.f & PAUSED) !== 0) return;
  if ((effect2.f & INERT) === 0) return;
  effect2.f ^= INERT;
  if ((effect2.f & CLEAN) === 0) {
    set_signal_status(effect2, DIRTY);
    Batch.ensure().schedule(effect2);
  }
  var child2 = effect2.first;
  while (child2 !== null) {
    var sibling2 = child2.next;
    var transparent = (child2.f & EFFECT_TRANSPARENT) !== 0 || (child2.f & BRANCH_EFFECT) !== 0;
    resume_children(child2, transparent ? local : false);
    child2 = sibling2;
  }
  var t = effect2.nodes && effect2.nodes.t;
  if (t !== null) {
    for (const transition2 of t) {
      if (transition2.is_global || local) {
        transition2.in();
      }
    }
  }
}
function move_effect(effect2, fragment) {
  if (!effect2.nodes) return;
  var node = effect2.nodes.start;
  var end = effect2.nodes.end;
  while (node !== null) {
    var next = node === end ? null : /* @__PURE__ */ get_next_sibling(node);
    fragment.append(node);
    node = next;
  }
}
let is_destroying_effect = false;
function set_is_destroying_effect(value) {
  is_destroying_effect = value;
}
let active_reaction = null;
let untracking = false;
function set_active_reaction(reaction) {
  active_reaction = reaction;
}
let active_effect = null;
function set_active_effect(effect2) {
  active_effect = effect2;
}
let current_sources = null;
function push_reaction_value(value) {
  if (active_reaction !== null && ((active_reaction.f & REACTION_IS_UPDATING) !== 0 || (active_reaction.f & DERIVED) !== 0)) {
    (current_sources ??= /* @__PURE__ */ new Set()).add(value);
  }
}
let new_deps = null;
let skipped_deps = 0;
let untracked_writes = null;
function set_untracked_writes(value) {
  untracked_writes = value;
}
let write_version = 1;
let read_version = 0;
let update_version = read_version;
function set_update_version(value) {
  update_version = value;
}
function increment_write_version() {
  return ++write_version;
}
function is_dirty(reaction) {
  var flags2 = reaction.f;
  if ((flags2 & DIRTY) !== 0) {
    return true;
  }
  if ((flags2 & MAYBE_DIRTY) !== 0) {
    var dependencies = (
      /** @type {Value[]} */
      reaction.deps
    );
    var length = dependencies.length;
    for (var i = 0; i < length; i++) {
      var dependency = dependencies[i];
      if (is_dirty(
        /** @type {Derived} */
        dependency
      )) {
        update_derived(
          /** @type {Derived} */
          dependency
        );
      }
      if (dependency.wv > reaction.wv) {
        return true;
      }
    }
    if ((flags2 & CONNECTED) !== 0 && // During time traveling we don't want to reset the status so that
    // traversal of the graph in the other batches still happens
    batch_values === null) {
      set_signal_status(reaction, CLEAN);
    }
  }
  return false;
}
function schedule_possible_effect_self_invalidation(signal, effect2, root2 = true) {
  var reactions = signal.reactions;
  if (reactions === null) return;
  if (current_sources !== null && current_sources.has(signal)) {
    return;
  }
  for (var i = 0; i < reactions.length; i++) {
    var reaction = reactions[i];
    if ((reaction.f & DERIVED) !== 0) {
      schedule_possible_effect_self_invalidation(
        /** @type {Derived} */
        reaction,
        effect2,
        false
      );
    } else if (effect2 === reaction) {
      if (root2) {
        set_signal_status(reaction, DIRTY);
      } else if ((reaction.f & CLEAN) !== 0) {
        set_signal_status(reaction, MAYBE_DIRTY);
      }
      schedule_effect(
        /** @type {Effect} */
        reaction
      );
    }
  }
}
function update_reaction(reaction) {
  var previous_deps = new_deps;
  var previous_skipped_deps = skipped_deps;
  var previous_untracked_writes = untracked_writes;
  var previous_reaction = active_reaction;
  var previous_sources = current_sources;
  var previous_component_context = component_context;
  var previous_untracking = untracking;
  var previous_update_version = update_version;
  var flags2 = reaction.f;
  new_deps = /** @type {null | Value[]} */
  null;
  skipped_deps = 0;
  untracked_writes = null;
  active_reaction = (flags2 & (BRANCH_EFFECT | ROOT_EFFECT)) === 0 ? reaction : null;
  current_sources = null;
  set_component_context(reaction.ctx);
  untracking = false;
  update_version = ++read_version;
  if (reaction.ac !== null) {
    without_reactive_context(() => {
      reaction.ac.abort(STALE_REACTION);
    });
    reaction.ac = null;
  }
  try {
    reaction.f |= REACTION_IS_UPDATING;
    var fn = (
      /** @type {Function} */
      reaction.fn
    );
    var result = fn();
    reaction.f |= REACTION_RAN;
    var deps = update_dependencies(reaction);
    if (is_runes() && untracked_writes !== null && !untracking && deps !== null && (reaction.f & (DERIVED | MAYBE_DIRTY | DIRTY)) === 0) {
      for (var i = 0; i < /** @type {Source[]} */
      untracked_writes.length; i++) {
        schedule_possible_effect_self_invalidation(
          untracked_writes[i],
          /** @type {Effect} */
          reaction
        );
      }
    }
    if (previous_reaction !== null && previous_reaction !== reaction) {
      read_version++;
      if (previous_reaction.deps !== null) {
        for (let i2 = 0; i2 < previous_skipped_deps; i2 += 1) {
          previous_reaction.deps[i2].rv = read_version;
        }
      }
      if (previous_deps !== null) {
        for (const dep of previous_deps) {
          dep.rv = read_version;
        }
      }
      if (untracked_writes !== null) {
        if (previous_untracked_writes === null) {
          previous_untracked_writes = untracked_writes;
        } else {
          previous_untracked_writes.push(.../** @type {Source[]} */
          untracked_writes);
        }
      }
    }
    if ((reaction.f & ERROR_VALUE) !== 0) {
      reaction.f ^= ERROR_VALUE;
    }
    return result;
  } catch (error) {
    update_dependencies(reaction);
    return handle_error(error);
  } finally {
    reaction.f ^= REACTION_IS_UPDATING;
    new_deps = previous_deps;
    skipped_deps = previous_skipped_deps;
    untracked_writes = previous_untracked_writes;
    active_reaction = previous_reaction;
    current_sources = previous_sources;
    set_component_context(previous_component_context);
    untracking = previous_untracking;
    update_version = previous_update_version;
  }
}
function update_dependencies(reaction) {
  var deps = reaction.deps;
  var is_fork = current_batch?.is_fork;
  if (new_deps !== null) {
    var i;
    if (!is_fork) {
      remove_reactions(reaction, skipped_deps);
    }
    if (deps !== null && skipped_deps > 0) {
      deps.length = skipped_deps + new_deps.length;
      for (i = 0; i < new_deps.length; i++) {
        deps[skipped_deps + i] = new_deps[i];
      }
    } else {
      reaction.deps = deps = new_deps;
    }
    if (effect_tracking() && (reaction.f & CONNECTED) !== 0) {
      for (i = skipped_deps; i < deps.length; i++) {
        (deps[i].reactions ??= []).push(reaction);
      }
    }
  } else if (!is_fork && deps !== null && skipped_deps < deps.length) {
    remove_reactions(reaction, skipped_deps);
    deps.length = skipped_deps;
  }
  return deps;
}
function remove_reaction(signal, dependency) {
  let reactions = dependency.reactions;
  if (reactions !== null) {
    var index2 = index_of.call(reactions, signal);
    if (index2 !== -1) {
      var new_length = reactions.length - 1;
      if (new_length === 0) {
        reactions = dependency.reactions = null;
      } else {
        reactions[index2] = reactions[new_length];
        reactions.pop();
      }
    }
  }
  if (reactions === null && (dependency.f & DERIVED) !== 0 && // Destroying a child effect while updating a parent effect can cause a dependency to appear
  // to be unused, when in fact it is used by the currently-updating parent. Checking `new_deps`
  // allows us to skip the expensive work of disconnecting and immediately reconnecting it
  (new_deps === null || !includes.call(new_deps, dependency))) {
    var derived2 = (
      /** @type {Derived} */
      dependency
    );
    if ((derived2.f & CONNECTED) !== 0) {
      derived2.f ^= CONNECTED;
    }
    if (derived2.v !== UNINITIALIZED) {
      update_derived_status(derived2);
    }
    if (derived2.ac !== null) {
      without_reactive_context(() => {
        derived2.ac.abort(STALE_REACTION);
        derived2.ac = null;
        set_signal_status(derived2, DIRTY);
      });
    }
    freeze_derived_effects(derived2);
    remove_reactions(derived2, 0);
  }
}
function remove_reactions(signal, start_index) {
  var dependencies = signal.deps;
  if (dependencies === null) return;
  for (var i = start_index; i < dependencies.length; i++) {
    remove_reaction(signal, dependencies[i]);
  }
}
function update_effect(effect2) {
  var flags2 = effect2.f;
  if ((flags2 & DESTROYED) !== 0) {
    return;
  }
  set_signal_status(effect2, CLEAN);
  var previous_effect = active_effect;
  active_effect = effect2;
  try {
    if ((flags2 & (BLOCK_EFFECT | MANAGED_EFFECT)) !== 0) {
      destroy_block_effect_children(effect2);
    } else {
      destroy_effect_children(effect2);
    }
    execute_effect_teardown(effect2);
    var teardown2 = update_reaction(effect2);
    effect2.teardown = typeof teardown2 === "function" ? teardown2 : null;
    effect2.wv = write_version;
    var dep;
    if (DEV && tracing_mode_flag && (effect2.f & DIRTY) !== 0 && effect2.deps !== null) ;
  } finally {
    active_effect = previous_effect;
  }
}
function get(signal) {
  var flags2 = signal.f;
  var is_derived = (flags2 & DERIVED) !== 0;
  if (active_reaction !== null && !untracking) {
    var destroyed = active_effect !== null && (active_effect.f & DESTROYED) !== 0;
    if (!destroyed && (current_sources === null || !current_sources.has(signal))) {
      var deps = active_reaction.deps;
      if ((active_reaction.f & REACTION_IS_UPDATING) !== 0) {
        if (signal.rv < read_version) {
          signal.rv = read_version;
          if (new_deps === null && deps !== null && deps[skipped_deps] === signal) {
            skipped_deps++;
          } else if (new_deps === null) {
            new_deps = [signal];
          } else {
            new_deps.push(signal);
          }
        }
      } else {
        active_reaction.deps ??= [];
        if (!includes.call(active_reaction.deps, signal)) {
          active_reaction.deps.push(signal);
        }
        var reactions = signal.reactions;
        if (reactions === null) {
          signal.reactions = [active_reaction];
        } else if (!includes.call(reactions, active_reaction)) {
          reactions.push(active_reaction);
        }
      }
    }
  }
  if (is_destroying_effect && old_values.has(signal)) {
    return old_values.get(signal);
  }
  if (is_derived) {
    var derived2 = (
      /** @type {Derived} */
      signal
    );
    if (is_destroying_effect) {
      var value = derived2.v;
      if ((derived2.f & CLEAN) === 0 && derived2.reactions !== null || depends_on_old_values(derived2)) {
        value = execute_derived(derived2);
      }
      old_values.set(derived2, value);
      return value;
    }
    var should_connect = (derived2.f & CONNECTED) === 0 && !untracking && active_reaction !== null && (active_reaction.f & CONNECTED) !== 0;
    var is_new = (derived2.f & REACTION_RAN) === 0;
    if (is_dirty(derived2)) {
      if (should_connect) {
        derived2.f |= CONNECTED;
      }
      update_derived(derived2);
    }
    if (should_connect && !is_new) {
      unfreeze_derived_effects(derived2);
      reconnect(derived2);
    }
  }
  if (batch_values?.has(signal)) {
    return batch_values.get(signal);
  }
  if ((signal.f & ERROR_VALUE) !== 0) {
    throw signal.v;
  }
  return signal.v;
}
function reconnect(derived2) {
  derived2.f |= CONNECTED;
  if (derived2.deps === null) return;
  for (const dep of derived2.deps) {
    var reactions = dep.reactions;
    if (reactions === null) {
      dep.reactions = [derived2];
    } else if (!includes.call(reactions, derived2)) {
      reactions.push(derived2);
    }
    if ((dep.f & DERIVED) !== 0 && (dep.f & CONNECTED) === 0) {
      unfreeze_derived_effects(
        /** @type {Derived} */
        dep
      );
      reconnect(
        /** @type {Derived} */
        dep
      );
    }
  }
}
function depends_on_old_values(derived2) {
  if (derived2.v === UNINITIALIZED) return true;
  if (derived2.deps === null) return false;
  for (const dep of derived2.deps) {
    if (old_values.has(dep)) {
      return true;
    }
    if ((dep.f & DERIVED) !== 0 && depends_on_old_values(
      /** @type {Derived} */
      dep
    )) {
      return true;
    }
  }
  return false;
}
function untrack(fn) {
  var previous_untracking = untracking;
  try {
    untracking = true;
    return fn();
  } finally {
    untracking = previous_untracking;
  }
}
const PASSIVE_EVENTS = ["touchstart", "touchmove"];
function is_passive_event(name) {
  return PASSIVE_EVENTS.includes(name);
}
const event_symbol = Symbol("events");
const all_registered_events = /* @__PURE__ */ new Set();
const root_event_handles = /* @__PURE__ */ new Set();
function create_event(event_name, dom, handler, options = {}) {
  function target_handler(event2) {
    if (!options.capture) {
      handle_event_propagation.call(dom, event2);
    }
    if (!event2.cancelBubble) {
      return without_reactive_context(() => {
        return handler?.call(this, event2);
      });
    }
  }
  if (event_name.startsWith("pointer") || event_name.startsWith("touch") || event_name === "wheel") {
    target_handler.__removed = false;
    queue_micro_task(() => {
      if (!target_handler.__removed) {
        dom.addEventListener(event_name, target_handler, options);
      }
    });
  } else {
    dom.addEventListener(event_name, target_handler, options);
  }
  return target_handler;
}
function event(event_name, dom, handler, capture2, passive) {
  var options = { capture: capture2, passive };
  var target_handler = create_event(event_name, dom, handler, options);
  if (dom === document.body || // @ts-ignore
  dom === window || // @ts-ignore
  dom === document || // Firefox has quirky behavior, it can happen that we still get "canplay" events when the element is already removed
  dom instanceof HTMLMediaElement) {
    teardown(() => {
      target_handler.__removed = true;
      dom.removeEventListener(event_name, target_handler, options);
    });
  }
}
function delegated(event_name, element, handler) {
  (element[event_symbol] ??= {})[event_name] = handler;
}
function delegate(events) {
  for (var i = 0; i < events.length; i++) {
    all_registered_events.add(events[i]);
  }
  for (var fn of root_event_handles) {
    fn(events);
  }
}
let last_propagated_event = null;
let last_propagated_event_clear_scheduled = false;
function handle_event_propagation(event2) {
  var handler_element = this;
  var owner_document = (
    /** @type {Node} */
    handler_element.ownerDocument
  );
  var event_name = event2.type;
  var path = event2.composedPath?.() || [];
  var current_target = (
    /** @type {null | Element} */
    path[0] || event2.target
  );
  last_propagated_event = event2;
  if (!last_propagated_event_clear_scheduled) {
    last_propagated_event_clear_scheduled = true;
    setTimeout(() => {
      last_propagated_event_clear_scheduled = false;
      last_propagated_event = null;
    });
  }
  var path_idx = 0;
  var handled_at = last_propagated_event === event2 && event2[event_symbol];
  if (handled_at) {
    var at_idx = path.indexOf(handled_at);
    if (at_idx !== -1 && (handler_element === document || handler_element === /** @type {any} */
    window)) {
      event2[event_symbol] = handler_element;
      return;
    }
    var handler_idx = path.indexOf(handler_element);
    if (handler_idx === -1) {
      return;
    }
    if (at_idx <= handler_idx) {
      path_idx = at_idx;
    }
  }
  current_target = /** @type {Element} */
  path[path_idx] || event2.target;
  if (current_target === handler_element) return;
  define_property(event2, "currentTarget", {
    configurable: true,
    get() {
      return current_target || owner_document;
    }
  });
  var previous_reaction = active_reaction;
  var previous_effect = active_effect;
  set_active_reaction(null);
  set_active_effect(null);
  try {
    var throw_error;
    var other_errors = [];
    while (current_target !== null) {
      if (current_target === handler_element) break;
      try {
        var delegated2 = current_target[event_symbol]?.[event_name];
        if (delegated2 != null && (!/** @type {any} */
        current_target.disabled || // DOM could've been updated already by the time this is reached, so we check this as well
        // -> the target could not have been disabled because it emits the event in the first place
        event2.target === current_target)) {
          delegated2.call(current_target, event2);
        }
      } catch (error) {
        if (throw_error) {
          other_errors.push(error);
        } else {
          throw_error = error;
        }
      }
      if (event2.cancelBubble) break;
      path_idx++;
      current_target = path_idx < path.length ? (
        /** @type {Element} */
        path[path_idx]
      ) : null;
    }
    if (throw_error) {
      for (let error of other_errors) {
        queueMicrotask(() => {
          throw error;
        });
      }
      throw throw_error;
    }
  } finally {
    event2[event_symbol] = handler_element;
    delete event2.currentTarget;
    set_active_reaction(previous_reaction);
    set_active_effect(previous_effect);
  }
}
const policy = (
  // We gotta write it like this because after downleveling the pure comment may end up in the wrong location
  globalThis?.window?.trustedTypes && /* @__PURE__ */ globalThis.window.trustedTypes.createPolicy("svelte-trusted-html", {
    /** @param {string} html */
    createHTML: (html) => {
      return html;
    }
  })
);
function create_trusted_html(html) {
  return (
    /** @type {string} */
    policy?.createHTML(html) ?? html
  );
}
function create_fragment_from_html(html) {
  var elem = create_element("template");
  elem.innerHTML = create_trusted_html(html.replaceAll("<!>", "<!---->"));
  return elem.content;
}
function assign_nodes(start, end) {
  var effect2 = (
    /** @type {Effect} */
    active_effect
  );
  if (effect2.nodes === null) {
    effect2.nodes = { start, end, a: null, t: null };
  }
}
// @__NO_SIDE_EFFECTS__
function from_html(content, flags2) {
  var is_fragment = (flags2 & TEMPLATE_FRAGMENT) !== 0;
  var use_import_node = (flags2 & TEMPLATE_USE_IMPORT_NODE) !== 0;
  var node;
  var has_start = !content.startsWith("<!>");
  return () => {
    if (node === void 0) {
      node = create_fragment_from_html(has_start ? content : "<!>" + content);
      if (!is_fragment) node = /** @type {TemplateNode} */
      /* @__PURE__ */ get_first_child(node);
    }
    var clone = (
      /** @type {TemplateNode} */
      use_import_node || is_firefox ? document.importNode(node, true) : node.cloneNode(true)
    );
    if (is_fragment) {
      var start = (
        /** @type {TemplateNode} */
        /* @__PURE__ */ get_first_child(clone)
      );
      var end = (
        /** @type {TemplateNode} */
        clone.lastChild
      );
      assign_nodes(start, end);
    } else {
      assign_nodes(clone, clone);
    }
    return clone;
  };
}
// @__NO_SIDE_EFFECTS__
function from_namespace(content, flags2, ns = "svg") {
  var has_start = !content.startsWith("<!>");
  var wrapped = `<${ns}>${has_start ? content : "<!>" + content}</${ns}>`;
  var node;
  return () => {
    if (!node) {
      var fragment = (
        /** @type {DocumentFragment} */
        create_fragment_from_html(wrapped)
      );
      var root2 = (
        /** @type {Element} */
        /* @__PURE__ */ get_first_child(fragment)
      );
      {
        node = /** @type {Element} */
        /* @__PURE__ */ get_first_child(root2);
      }
    }
    var clone = (
      /** @type {TemplateNode} */
      node.cloneNode(true)
    );
    {
      assign_nodes(clone, clone);
    }
    return clone;
  };
}
// @__NO_SIDE_EFFECTS__
function from_svg(content, flags2) {
  return /* @__PURE__ */ from_namespace(content, flags2, "svg");
}
function comment() {
  var frag = document.createDocumentFragment();
  var start = document.createComment("");
  var anchor = create_text();
  frag.append(start, anchor);
  assign_nodes(start, anchor);
  return frag;
}
function append(anchor, dom) {
  if (anchor === null) {
    return;
  }
  anchor.before(
    /** @type {Node} */
    dom
  );
}
function createSubscriber(start) {
  let subscribers = 0;
  let version = source(0);
  let stop;
  return () => {
    if (effect_tracking()) {
      get(version);
      render_effect(() => {
        if (subscribers === 0) {
          stop = untrack(() => start(() => increment(version)));
        }
        subscribers += 1;
        return () => {
          queue_micro_task(() => {
            subscribers -= 1;
            if (subscribers === 0) {
              stop?.();
              stop = void 0;
              increment(version);
            }
          });
        };
      });
    }
  };
}
var flags = EFFECT_TRANSPARENT | EFFECT_PRESERVED;
function boundary(node, props, children, transform_error) {
  new Boundary(node, props, children, transform_error);
}
class Boundary {
  /** @type {Boundary | null} */
  parent;
  is_pending = false;
  /**
   * API-level transformError transform function. Transforms errors before they reach the `failed` snippet.
   * Inherited from parent boundary, or defaults to identity.
   * @type {(error: unknown) => unknown}
   */
  transform_error;
  /** @type {TemplateNode} */
  #anchor;
  /** @type {TemplateNode | null} */
  #hydrate_open = null;
  /** @type {BoundaryProps} */
  #props;
  /** @type {((anchor: Node) => void)} */
  #children;
  /** @type {Effect} */
  #effect;
  /** @type {Effect | null} */
  #main_effect = null;
  /** @type {Effect | null} */
  #pending_effect = null;
  /** @type {Effect | null} */
  #failed_effect = null;
  /** @type {DocumentFragment | null} */
  #offscreen_fragment = null;
  #local_pending_count = 0;
  #pending_count = 0;
  #pending_count_update_queued = false;
  /** @type {Map<Effect, number>} */
  #dirty_reactions = /* @__PURE__ */ new Map();
  /**
   * A source containing the number of pending async deriveds/expressions.
   * Only created if `$effect.pending()` is used inside the boundary,
   * otherwise updating the source results in needless `Batch.ensure()`
   * calls followed by no-op flushes
   * @type {Source<number> | null}
   */
  #effect_pending = null;
  #effect_pending_subscriber = createSubscriber(() => {
    this.#effect_pending = source(this.#local_pending_count);
    return () => {
      this.#effect_pending = null;
    };
  });
  /**
   * @param {TemplateNode} node
   * @param {BoundaryProps} props
   * @param {((anchor: Node) => void)} children
   * @param {((error: unknown) => unknown) | undefined} [transform_error]
   */
  constructor(node, props, children, transform_error) {
    this.#anchor = node;
    this.#props = props;
    this.#children = (anchor) => {
      var effect2 = (
        /** @type {Effect} */
        active_effect
      );
      effect2.b = this;
      effect2.f |= BOUNDARY_EFFECT;
      children(anchor);
    };
    this.parent = /** @type {Effect} */
    active_effect.b;
    this.transform_error = transform_error ?? this.parent?.transform_error ?? ((e) => e);
    this.#effect = block(() => {
      {
        this.#render();
      }
    }, flags);
  }
  #hydrate_resolved_content() {
    try {
      this.#main_effect = branch(() => this.#children(this.#anchor));
    } catch (error) {
      this.error(error);
    }
  }
  /**
   * @param {unknown} error The deserialized error from the server's hydration comment
   */
  #hydrate_failed_content(error) {
    const failed = this.#props.failed;
    const { reset, invoke_onerror } = this.#create_reset(error);
    queue_micro_task(invoke_onerror);
    if (!failed) return;
    this.#failed_effect = branch(() => {
      failed(
        this.#anchor,
        () => error,
        () => reset
      );
    });
  }
  /**
   * Creates the `reset` function for a failed boundary, along with a function
   * that invokes `onerror` with it (if provided)
   * @param {unknown} error
   * @returns {{ reset: () => void, invoke_onerror: () => void }}
   */
  #create_reset(error) {
    var did_reset = false;
    var calling_on_error = false;
    const reset = () => {
      if (this.#is_destroyed()) return;
      if (did_reset) {
        svelte_boundary_reset_noop();
        return;
      }
      did_reset = true;
      if (calling_on_error) {
        svelte_boundary_reset_onerror();
      }
      if (this.#failed_effect !== null) {
        pause_effect(this.#failed_effect, () => {
          this.#failed_effect = null;
        });
      }
      this.#run(() => {
        this.#render();
      });
    };
    const invoke_onerror = () => {
      if (this.#is_destroyed()) return;
      try {
        calling_on_error = true;
        this.#props.onerror?.(error, reset);
        calling_on_error = false;
      } catch (err) {
        invoke_error_boundary(err, this.#effect && this.#effect.parent);
      }
    };
    return { reset, invoke_onerror };
  }
  #is_destroyed() {
    return (this.#effect.f & (DESTROYED | DESTROYING)) !== 0;
  }
  #hydrate_pending_content() {
    const pending = this.#props.pending;
    if (!pending) return;
    this.is_pending = true;
    this.#pending_effect = branch(() => pending(this.#anchor));
    queue_micro_task(() => {
      if (this.#is_destroyed()) return;
      var fragment = this.#offscreen_fragment = document.createDocumentFragment();
      var anchor = create_text();
      var handled = false;
      fragment.append(anchor);
      this.#main_effect = this.#run(() => {
        try {
          return branch(() => this.#children(anchor));
        } catch (error) {
          try {
            this.error(error);
            handled = true;
          } catch (error2) {
            invoke_error_boundary(error2, this.#effect.parent);
          }
          return null;
        }
      });
      if (this.#main_effect === null) {
        this.#offscreen_fragment = null;
        if (handled) this.#resolve(
          /** @type {Batch} */
          current_batch
        );
        return;
      }
      if (this.#pending_count === 0) {
        this.#anchor.before(fragment);
        this.#offscreen_fragment = null;
        pause_effect(
          /** @type {Effect} */
          this.#pending_effect,
          () => {
            this.#pending_effect = null;
          }
        );
        this.#resolve(
          /** @type {Batch} */
          current_batch
        );
      }
    });
  }
  #render() {
    try {
      this.is_pending = this.has_pending_snippet();
      this.#pending_count = 0;
      this.#local_pending_count = 0;
      this.#main_effect = branch(() => {
        this.#children(this.#anchor);
      });
      if (this.#pending_count > 0) {
        var fragment = this.#offscreen_fragment = document.createDocumentFragment();
        move_effect(this.#main_effect, fragment);
        const pending = (
          /** @type {(anchor: Node) => void} */
          this.#props.pending
        );
        this.#pending_effect = branch(() => pending(this.#anchor));
      } else {
        this.#resolve(
          /** @type {Batch} */
          current_batch
        );
      }
    } catch (error) {
      this.error(error);
    }
  }
  /**
   * @param {Batch} batch
   */
  #resolve(batch) {
    this.is_pending = false;
    batch.transfer_reactions(this.#dirty_reactions);
  }
  /**
   * Defer an effect inside a pending boundary until the boundary resolves
   * @param {Effect} effect
   */
  defer_effect(effect2) {
    defer_effect(effect2, this.#dirty_reactions);
  }
  /**
   * Returns `false` if the effect exists inside a boundary whose pending snippet is shown
   * @returns {boolean}
   */
  is_rendered() {
    return !this.is_pending && (!this.parent || this.parent.is_rendered());
  }
  has_pending_snippet() {
    return !!this.#props.pending;
  }
  /**
   * @template T
   * @param {() => T} fn
   */
  #run(fn) {
    var previous_effect = active_effect;
    var previous_reaction = active_reaction;
    var previous_ctx = component_context;
    set_active_effect(this.#effect);
    set_active_reaction(this.#effect);
    set_component_context(this.#effect.ctx);
    try {
      Batch.ensure();
      return fn();
    } finally {
      set_active_effect(previous_effect);
      set_active_reaction(previous_reaction);
      set_component_context(previous_ctx);
    }
  }
  /**
   * Updates the pending count associated with the currently visible pending snippet,
   * if any, such that we can replace the snippet with content once work is done
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  #update_pending_count(d, batch) {
    if (!this.has_pending_snippet()) {
      if (this.parent) {
        this.parent.#update_pending_count(d, batch);
      }
      return;
    }
    this.#pending_count += d;
    if (this.#pending_count === 0) {
      this.#resolve(batch);
      if (this.#pending_effect) {
        pause_effect(this.#pending_effect, () => {
          this.#pending_effect = null;
        });
      }
      if (this.#offscreen_fragment) {
        this.#anchor.before(this.#offscreen_fragment);
        this.#offscreen_fragment = null;
      }
    }
  }
  /**
   * Update the source that powers `$effect.pending()` inside this boundary,
   * and controls when the current `pending` snippet (if any) is removed.
   * Do not call from inside the class
   * @param {1 | -1} d
   * @param {Batch} batch
   */
  update_pending_count(d, batch) {
    this.#update_pending_count(d, batch);
    this.#local_pending_count += d;
    if (!this.#effect_pending || this.#pending_count_update_queued) return;
    this.#pending_count_update_queued = true;
    queue_micro_task(() => {
      this.#pending_count_update_queued = false;
      if (this.#effect_pending) {
        internal_set(this.#effect_pending, this.#local_pending_count);
      }
    });
  }
  get_effect_pending() {
    this.#effect_pending_subscriber();
    return get(
      /** @type {Source<number>} */
      this.#effect_pending
    );
  }
  /** @param {unknown} error */
  error(error) {
    if (error === HYDRATION_ERROR) {
      throw error;
    }
    if (!this.#props.onerror && !this.#props.failed) {
      throw error;
    }
    if (current_batch?.is_fork) {
      if (this.#main_effect) current_batch.skip_effect(this.#main_effect);
      if (this.#pending_effect) current_batch.skip_effect(this.#pending_effect);
      if (this.#failed_effect) current_batch.skip_effect(this.#failed_effect);
      current_batch.oncommit(() => {
        if (!this.#is_destroyed()) this.#handle_error(error);
      });
    } else {
      this.#handle_error(error);
    }
  }
  /**
   * @param {unknown} error
   */
  #handle_error(error) {
    if (this.#main_effect) {
      destroy_effect(this.#main_effect);
      this.#main_effect = null;
    }
    if (this.#pending_effect) {
      destroy_effect(this.#pending_effect);
      this.#pending_effect = null;
    }
    if (this.#failed_effect) {
      destroy_effect(this.#failed_effect);
      this.#failed_effect = null;
    }
    let failed = this.#props.failed;
    const handle_error_result = (transformed_error) => {
      if (this.#is_destroyed()) return;
      const { reset, invoke_onerror } = this.#create_reset(transformed_error);
      invoke_onerror();
      if (failed && !this.#is_destroyed()) {
        this.#failed_effect = this.#run(() => {
          try {
            return branch(() => {
              var effect2 = (
                /** @type {Effect} */
                active_effect
              );
              effect2.b = this;
              effect2.f |= BOUNDARY_EFFECT;
              failed(
                this.#anchor,
                () => transformed_error,
                () => reset
              );
            });
          } catch (error2) {
            invoke_error_boundary(
              error2,
              /** @type {Effect} */
              this.#effect.parent
            );
            return null;
          }
        });
      }
    };
    queue_micro_task(() => {
      if (this.#is_destroyed()) return;
      var result;
      try {
        result = this.transform_error(error);
      } catch (e) {
        invoke_error_boundary(e, this.#effect && this.#effect.parent);
        return;
      }
      if (result !== null && typeof result === "object" && typeof /** @type {any} */
      result.then === "function") {
        result.then(
          handle_error_result,
          /** @param {unknown} e */
          (e) => invoke_error_boundary(e, this.#effect && this.#effect.parent)
        );
      } else {
        handle_error_result(result);
      }
    });
  }
}
function set_text(text, value) {
  var str = value == null ? "" : typeof value === "object" ? `${value}` : value;
  if (str !== /** @type {any} */
  (text[TEXT_CACHE] ??= text.nodeValue)) {
    text[TEXT_CACHE] = str;
    text.nodeValue = `${str}`;
  }
}
function mount(component, options) {
  return _mount(component, options);
}
const listeners = /* @__PURE__ */ new Map();
function _mount(Component, { target, anchor, props = {}, events, context: context2, intro = true, transformError }) {
  init_operations();
  var component = void 0;
  var unmount2 = component_root(() => {
    var anchor_node = anchor ?? target.appendChild(create_text());
    boundary(
      /** @type {TemplateNode} */
      anchor_node,
      {
        pending: () => {
        }
      },
      (anchor_node2) => {
        push({});
        var ctx = (
          /** @type {ComponentContext} */
          component_context
        );
        if (context2) ctx.c = context2;
        if (events) {
          props.$$events = events;
        }
        component = Component(anchor_node2, props) || mark_as_component();
        pop();
      },
      transformError
    );
    var registered_events = /* @__PURE__ */ new Set();
    var event_handle = (events2) => {
      for (var i = 0; i < events2.length; i++) {
        var event_name = events2[i];
        if (registered_events.has(event_name)) continue;
        registered_events.add(event_name);
        var passive = is_passive_event(event_name);
        for (const node of [target, document]) {
          var counts = listeners.get(node);
          if (counts === void 0) {
            counts = /* @__PURE__ */ new Map();
            listeners.set(node, counts);
          }
          var count = counts.get(event_name);
          if (count === void 0) {
            node.addEventListener(event_name, handle_event_propagation, { passive });
            counts.set(event_name, 1);
          } else {
            counts.set(event_name, count + 1);
          }
        }
      }
    };
    event_handle(array_from(all_registered_events));
    root_event_handles.add(event_handle);
    return () => {
      for (var event_name of registered_events) {
        for (const node of [target, document]) {
          var counts = (
            /** @type {Map<string, number>} */
            listeners.get(node)
          );
          var count = (
            /** @type {number} */
            counts.get(event_name)
          );
          if (--count == 0) {
            node.removeEventListener(event_name, handle_event_propagation);
            counts.delete(event_name);
            if (counts.size === 0) {
              listeners.delete(node);
            }
          } else {
            counts.set(event_name, count);
          }
        }
      }
      root_event_handles.delete(event_handle);
      if (anchor_node !== anchor) {
        anchor_node.parentNode?.removeChild(anchor_node);
      }
    };
  });
  mounted_components.set(component, unmount2);
  return component;
}
let mounted_components = /* @__PURE__ */ new WeakMap();
function unmount(component, options) {
  const fn = mounted_components.get(component);
  if (fn) {
    mounted_components.delete(component);
    return fn(options);
  }
  return Promise.resolve();
}
class BranchManager {
  /** @type {TemplateNode} */
  anchor;
  /** @type {Map<Batch, Key>} */
  #batches = /* @__PURE__ */ new Map();
  /**
   * Map of keys to effects that are currently rendered in the DOM.
   * These effects are visible and actively part of the document tree.
   * Example:
   * ```
   * {#if condition}
   * 	foo
   * {:else}
   * 	bar
   * {/if}
   * ```
   * Can result in the entries `true->Effect` and `false->Effect`
   * @type {Map<Key, Effect>}
   */
  #onscreen = /* @__PURE__ */ new Map();
  /**
   * Similar to #onscreen with respect to the keys, but contains branches that are not yet
   * in the DOM, because their insertion is deferred.
   * @type {Map<Key, Branch>}
   */
  #offscreen = /* @__PURE__ */ new Map();
  /**
   * Keys of effects that are currently outroing
   * @type {Set<Key>}
   */
  #outroing = /* @__PURE__ */ new Set();
  /**
   * Whether to pause (i.e. outro) on change, or destroy immediately.
   * This is necessary for `<svelte:element>`
   */
  #transition = true;
  /**
   * @param {TemplateNode} anchor
   * @param {boolean} transition
   */
  constructor(anchor, transition2 = true) {
    this.anchor = anchor;
    this.#transition = transition2;
  }
  /**
   * @param {Batch} batch
   */
  #commit = (batch) => {
    if (!this.#batches.has(batch)) return;
    var key = (
      /** @type {Key} */
      this.#batches.get(batch)
    );
    var onscreen = this.#onscreen.get(key);
    if (onscreen) {
      resume_effect(onscreen);
      this.#outroing.delete(key);
    } else {
      var offscreen = this.#offscreen.get(key);
      if (offscreen) {
        resume_effect(offscreen.effect);
        this.#onscreen.set(key, offscreen.effect);
        this.#offscreen.delete(key);
        offscreen.fragment.lastChild.remove();
        this.anchor.before(offscreen.fragment);
        onscreen = offscreen.effect;
      }
    }
    for (const [b, k] of this.#batches) {
      this.#batches.delete(b);
      if (b === batch) {
        break;
      }
      const offscreen2 = this.#offscreen.get(k);
      if (offscreen2) {
        destroy_effect(offscreen2.effect);
        this.#offscreen.delete(k);
      }
    }
    for (const [k, effect2] of this.#onscreen) {
      if (k === key || this.#outroing.has(k)) continue;
      const on_destroy = () => {
        const keys = Array.from(this.#batches.values());
        if (keys.includes(k)) {
          var fragment = document.createDocumentFragment();
          move_effect(effect2, fragment);
          fragment.append(create_text());
          this.#offscreen.set(k, { effect: effect2, fragment });
        } else {
          destroy_effect(effect2);
        }
        this.#outroing.delete(k);
        this.#onscreen.delete(k);
      };
      if (this.#transition || !onscreen) {
        this.#outroing.add(k);
        pause_effect(effect2, on_destroy, false);
      } else {
        on_destroy();
      }
    }
  };
  /**
   * @param {Batch} batch
   */
  #discard = (batch) => {
    this.#batches.delete(batch);
    const keys = Array.from(this.#batches.values());
    for (const [k, branch2] of this.#offscreen) {
      if (!keys.includes(k)) {
        destroy_effect(branch2.effect);
        this.#offscreen.delete(k);
      }
    }
  };
  /**
   *
   * @param {any} key
   * @param {null | ((target: TemplateNode) => void)} fn
   */
  ensure(key, fn) {
    var batch = (
      /** @type {Batch} */
      current_batch
    );
    var defer = should_defer_append();
    if (fn && !this.#onscreen.has(key) && !this.#offscreen.has(key)) {
      if (defer) {
        var fragment = document.createDocumentFragment();
        var target = create_text();
        fragment.append(target);
        this.#offscreen.set(key, {
          effect: branch(() => fn(target)),
          fragment
        });
      } else {
        this.#onscreen.set(
          key,
          branch(() => fn(this.anchor))
        );
      }
    }
    this.#batches.set(batch, key);
    if (defer) {
      for (const [k, effect2] of this.#onscreen) {
        if (k === key) {
          batch.unskip_effect(effect2);
        } else {
          batch.skip_effect(effect2);
        }
      }
      for (const [k, branch2] of this.#offscreen) {
        if (k === key) {
          batch.unskip_effect(branch2.effect);
        } else {
          batch.skip_effect(branch2.effect);
        }
      }
      batch.oncommit(this.#commit);
      batch.ondiscard(this.#discard);
    } else {
      this.#commit(batch);
    }
  }
}
function if_block(node, fn, elseif = false) {
  var branches = new BranchManager(node);
  var flags2 = elseif ? EFFECT_TRANSPARENT : 0;
  function update_branch(key, fn2) {
    branches.ensure(key, fn2);
  }
  block(() => {
    var has_branch = false;
    fn((fn2, key = 0) => {
      has_branch = true;
      update_branch(key, fn2);
    });
    if (!has_branch) {
      update_branch(-1, null);
    }
  }, flags2);
}
function index(_, i) {
  return i;
}
function pause_effects(state2, to_destroy, controlled_anchor) {
  var transitions = [];
  var length = to_destroy.length;
  var group;
  var remaining = to_destroy.length;
  for (var i = 0; i < length; i++) {
    let effect2 = to_destroy[i];
    pause_effect(
      effect2,
      () => {
        if (group) {
          group.pending.delete(effect2);
          group.done.add(effect2);
          if (group.pending.size === 0) {
            var groups = (
              /** @type {Set<EachOutroGroup>} */
              state2.outrogroups
            );
            destroy_effects(state2, array_from(group.done));
            groups.delete(group);
            if (groups.size === 0) {
              state2.outrogroups = null;
            }
          }
        } else {
          remaining -= 1;
        }
      },
      false
    );
  }
  if (remaining === 0) {
    var fast_path = transitions.length === 0 && controlled_anchor !== null && state2.pending.size === 0;
    if (fast_path) {
      var anchor = (
        /** @type {Element} */
        controlled_anchor
      );
      var parent_node = (
        /** @type {Element} */
        anchor.parentNode
      );
      clear_text_content(parent_node);
      parent_node.append(anchor);
      state2.items.clear();
    }
    destroy_effects(state2, to_destroy, !fast_path);
  } else {
    group = {
      pending: new Set(to_destroy),
      done: /* @__PURE__ */ new Set()
    };
    (state2.outrogroups ??= /* @__PURE__ */ new Set()).add(group);
  }
}
function destroy_effects(state2, to_destroy, remove_dom = true) {
  var preserved_effects;
  if (state2.pending.size > 0) {
    preserved_effects = /* @__PURE__ */ new Set();
    for (const keys of state2.pending.values()) {
      for (const key of keys) {
        preserved_effects.add(
          /** @type {EachItem} */
          state2.items.get(key).e
        );
      }
    }
  }
  for (var i = 0; i < to_destroy.length; i++) {
    var e = to_destroy[i];
    if (preserved_effects?.has(e)) {
      e.f |= EFFECT_OFFSCREEN;
      const fragment = document.createDocumentFragment();
      move_effect(e, fragment);
    } else {
      destroy_effect(to_destroy[i], remove_dom);
    }
  }
}
var offscreen_anchor;
function each(node, flags2, get_collection, get_key, render_fn, fallback_fn = null) {
  var anchor = node;
  var items = /* @__PURE__ */ new Map();
  var is_controlled = (flags2 & EACH_IS_CONTROLLED) !== 0;
  if (is_controlled) {
    var parent_node = (
      /** @type {Element} */
      node
    );
    anchor = parent_node.appendChild(create_text());
  }
  var fallback = null;
  var each_array = /* @__PURE__ */ derived_safe_equal(() => {
    var collection = get_collection();
    return (
      /** @type {V[]} */
      is_array(collection) ? collection : collection == null ? [] : array_from(collection)
    );
  });
  var pending = /* @__PURE__ */ new Map();
  var first_run = true;
  function commit(batch) {
    if ((state2.effect.f & DESTROYED) !== 0) {
      return;
    }
    state2.pending.delete(batch);
    var array = get(each_array);
    state2.fallback = fallback;
    reconcile(state2, array, anchor, flags2, get_key);
    if (fallback !== null) {
      if (array.length === 0) {
        if ((fallback.f & EFFECT_OFFSCREEN) === 0) {
          resume_effect(fallback);
        } else {
          fallback.f ^= EFFECT_OFFSCREEN;
          move(fallback, null, anchor);
        }
      } else {
        pause_effect(fallback, () => {
          fallback = null;
        });
      }
    }
  }
  function discard(batch) {
    state2.pending.delete(batch);
  }
  var effect2 = block(() => {
    var array = (
      /** @type {V[]} */
      get(each_array)
    );
    var length = array.length;
    var keys = /* @__PURE__ */ new Set();
    var batch = (
      /** @type {Batch} */
      current_batch
    );
    var defer = should_defer_append();
    for (var index2 = 0; index2 < length; index2 += 1) {
      var value = array[index2];
      var key = get_key(value, index2);
      var item = first_run ? null : items.get(key);
      if (item) {
        if (item.v) internal_set(item.v, value);
        if (item.i) internal_set(item.i, index2);
        if (defer) {
          batch.unskip_effect(item.e);
        }
      } else {
        item = create_item(
          items,
          first_run ? anchor : offscreen_anchor ??= create_text(),
          value,
          key,
          index2,
          render_fn,
          flags2,
          get_collection
        );
        if (!first_run) {
          item.e.f |= EFFECT_OFFSCREEN;
        }
        items.set(key, item);
      }
      keys.add(key);
    }
    if (length === 0 && fallback_fn && !fallback) {
      if (first_run) {
        fallback = branch(() => fallback_fn(anchor));
      } else {
        fallback = branch(() => fallback_fn(offscreen_anchor ??= create_text()));
        fallback.f |= EFFECT_OFFSCREEN;
      }
    }
    if (length > keys.size) {
      {
        each_key_duplicate();
      }
    }
    if (!first_run) {
      pending.set(batch, keys);
      if (defer) {
        for (const [key2, item2] of items) {
          if (!keys.has(key2)) {
            batch.skip_effect(item2.e);
          }
        }
        batch.oncommit(commit);
        batch.ondiscard(discard);
      } else {
        commit(batch);
      }
    }
    get(each_array);
  });
  var state2 = { effect: effect2, items, pending, outrogroups: null, fallback };
  first_run = false;
}
function skip_to_branch(effect2) {
  while (effect2 !== null && (effect2.f & BRANCH_EFFECT) === 0) {
    effect2 = effect2.next;
  }
  return effect2;
}
function reconcile(state2, array, anchor, flags2, get_key) {
  var is_animated = (flags2 & EACH_IS_ANIMATED) !== 0;
  var length = array.length;
  var items = state2.items;
  var current = skip_to_branch(state2.effect.first);
  var seen2;
  var prev = null;
  var to_animate;
  var matched = [];
  var stashed = [];
  var value;
  var key;
  var effect2;
  var i;
  if (is_animated) {
    for (i = 0; i < length; i += 1) {
      value = array[i];
      key = get_key(value, i);
      effect2 = /** @type {EachItem} */
      items.get(key).e;
      if ((effect2.f & EFFECT_OFFSCREEN) === 0) {
        effect2.nodes?.a?.measure();
        (to_animate ??= /* @__PURE__ */ new Set()).add(effect2);
      }
    }
  }
  for (i = 0; i < length; i += 1) {
    value = array[i];
    key = get_key(value, i);
    effect2 = /** @type {EachItem} */
    items.get(key).e;
    if (state2.outrogroups !== null) {
      for (const group of state2.outrogroups) {
        group.pending.delete(effect2);
        group.done.delete(effect2);
      }
    }
    if ((effect2.f & INERT) !== 0) {
      resume_effect(effect2);
      if (is_animated) {
        effect2.nodes?.a?.unfix();
        (to_animate ??= /* @__PURE__ */ new Set()).delete(effect2);
      }
    }
    if ((effect2.f & EFFECT_OFFSCREEN) !== 0) {
      effect2.f ^= EFFECT_OFFSCREEN;
      if (effect2 === current) {
        move(effect2, null, anchor);
      } else {
        var next = prev ? prev.next : current;
        if (effect2 === state2.effect.last) {
          state2.effect.last = effect2.prev;
        }
        if (effect2.prev) effect2.prev.next = effect2.next;
        if (effect2.next) effect2.next.prev = effect2.prev;
        link(state2, prev, effect2);
        link(state2, effect2, next);
        move(effect2, next, anchor);
        prev = effect2;
        matched = [];
        stashed = [];
        current = skip_to_branch(prev.next);
        continue;
      }
    }
    if (effect2 !== current) {
      if (seen2 !== void 0 && seen2.has(effect2)) {
        if (matched.length < stashed.length) {
          var start = stashed[0];
          var j;
          prev = start.prev;
          var a = matched[0];
          var b = matched[matched.length - 1];
          for (j = 0; j < matched.length; j += 1) {
            move(matched[j], start, anchor);
          }
          for (j = 0; j < stashed.length; j += 1) {
            seen2.delete(stashed[j]);
          }
          link(state2, a.prev, b.next);
          link(state2, prev, a);
          link(state2, b, start);
          current = start;
          prev = b;
          i -= 1;
          matched = [];
          stashed = [];
        } else {
          seen2.delete(effect2);
          move(effect2, current, anchor);
          link(state2, effect2.prev, effect2.next);
          link(state2, effect2, prev === null ? state2.effect.first : prev.next);
          link(state2, prev, effect2);
          prev = effect2;
        }
        continue;
      }
      matched = [];
      stashed = [];
      while (current !== null && current !== effect2) {
        (seen2 ??= /* @__PURE__ */ new Set()).add(current);
        stashed.push(current);
        current = skip_to_branch(current.next);
      }
      if (current === null) {
        continue;
      }
    }
    if ((effect2.f & EFFECT_OFFSCREEN) === 0) {
      matched.push(effect2);
    }
    prev = effect2;
    current = skip_to_branch(effect2.next);
  }
  if (state2.outrogroups !== null) {
    for (const group of state2.outrogroups) {
      if (group.pending.size === 0) {
        destroy_effects(state2, array_from(group.done));
        state2.outrogroups?.delete(group);
      }
    }
    if (state2.outrogroups.size === 0) {
      state2.outrogroups = null;
    }
  }
  if (current !== null || seen2 !== void 0) {
    var to_destroy = [];
    if (seen2 !== void 0) {
      for (effect2 of seen2) {
        if ((effect2.f & INERT) === 0) {
          to_destroy.push(effect2);
        }
      }
    }
    while (current !== null) {
      if ((current.f & INERT) === 0 && current !== state2.fallback) {
        to_destroy.push(current);
      }
      current = skip_to_branch(current.next);
    }
    var destroy_length = to_destroy.length;
    if (destroy_length > 0) {
      var controlled_anchor = (flags2 & EACH_IS_CONTROLLED) !== 0 && length === 0 ? anchor : null;
      if (is_animated) {
        for (i = 0; i < destroy_length; i += 1) {
          to_destroy[i].nodes?.a?.measure();
        }
        for (i = 0; i < destroy_length; i += 1) {
          to_destroy[i].nodes?.a?.fix();
        }
      }
      pause_effects(state2, to_destroy, controlled_anchor);
    }
  }
  if (is_animated) {
    queue_micro_task(() => {
      if (to_animate === void 0) return;
      for (effect2 of to_animate) {
        effect2.nodes?.a?.apply();
      }
    });
  }
}
function create_item(items, anchor, value, key, index2, render_fn, flags2, get_collection) {
  var v = (flags2 & EACH_ITEM_REACTIVE) !== 0 ? (flags2 & EACH_ITEM_IMMUTABLE) === 0 ? /* @__PURE__ */ mutable_source(value, false, false) : source(value) : null;
  var i = (flags2 & EACH_INDEX_REACTIVE) !== 0 ? source(index2) : null;
  return {
    v,
    i,
    e: branch(() => {
      render_fn(anchor, v ?? value, i ?? index2, get_collection);
      return () => {
        items.delete(key);
      };
    })
  };
}
function move(effect2, next, anchor) {
  if (!effect2.nodes) return;
  var node = effect2.nodes.start;
  var end = effect2.nodes.end;
  var dest = next && (next.f & EFFECT_OFFSCREEN) === 0 ? (
    /** @type {EffectNodes} */
    next.nodes.start
  ) : anchor;
  while (node !== null) {
    var next_node = (
      /** @type {TemplateNode} */
      /* @__PURE__ */ get_next_sibling(node)
    );
    dest.before(node);
    if (node === end) {
      return;
    }
    node = next_node;
  }
}
function link(state2, prev, next) {
  if (prev === null) {
    state2.effect.first = next;
  } else {
    prev.next = next;
  }
  if (next === null) {
    state2.effect.last = prev;
  } else {
    next.prev = prev;
  }
}
const now = () => performance.now();
const raf = {
  // don't access requestAnimationFrame eagerly outside method
  // this allows basic testing of user code without JSDOM
  // bunder will eval and remove ternary when the user's app is built
  tick: (
    /** @param {any} _ */
    (_) => requestAnimationFrame(_)
  ),
  now: () => now(),
  tasks: /* @__PURE__ */ new Set()
};
function run_tasks() {
  const now2 = raf.now();
  raf.tasks.forEach((task) => {
    if (!task.c(now2)) {
      raf.tasks.delete(task);
      task.f();
    }
  });
  if (raf.tasks.size !== 0) {
    raf.tick(run_tasks);
  }
}
function loop(callback) {
  let task;
  if (raf.tasks.size === 0) {
    raf.tick(run_tasks);
  }
  return {
    promise: new Promise((fulfill) => {
      raf.tasks.add(task = { c: callback, f: fulfill });
    }),
    abort() {
      raf.tasks.delete(task);
    }
  };
}
function dispatch_event(element, type) {
  without_reactive_context(() => {
    element.dispatchEvent(new CustomEvent(type));
  });
}
function css_property_to_camelcase(style) {
  if (style === "float") return "cssFloat";
  if (style === "offset") return "cssOffset";
  if (style.startsWith("--")) return style;
  const parts = style.split("-");
  if (parts.length === 1) return parts[0];
  return parts[0] + parts.slice(1).map(
    /** @param {any} word */
    (word) => word[0].toUpperCase() + word.slice(1)
  ).join("");
}
function css_to_keyframe(css) {
  const keyframe = {};
  const parts = css.split(";");
  for (const part of parts) {
    const [property, value] = part.split(":");
    if (!property || value === void 0) break;
    const formatted_property = css_property_to_camelcase(property.trim());
    keyframe[formatted_property] = value.trim();
  }
  return keyframe;
}
const linear$1 = (t) => t;
function transition(flags2, element, get_fn, get_params) {
  var is_global = (flags2 & TRANSITION_GLOBAL) !== 0;
  var direction = "out";
  var current_options;
  var inert = element.inert;
  element.style.overflow;
  var intro;
  var outro;
  function get_options() {
    return without_reactive_context(() => {
      return current_options ??= get_fn()(element, get_params?.() ?? /** @type {P} */
      {}, {
        direction
      });
    });
  }
  var transition2 = {
    is_global,
    in() {
      element.inert = inert;
      {
        outro?.abort();
        outro?.reset?.();
        return;
      }
    },
    out(fn) {
      element.inert = true;
      outro = animate(
        element,
        get_options(),
        intro,
        0,
        () => {
          dispatch_event(element, "outrostart");
        },
        () => {
          dispatch_event(element, "outroend");
          fn?.();
        }
      );
    },
    stop: () => {
      outro?.abort();
    }
  };
  var e = (
    /** @type {Effect & { nodes: EffectNodes }} */
    active_effect
  );
  (e.nodes.t ??= []).push(transition2);
}
function animate(element, options, counterpart, t2, on_begin, on_finish) {
  var aborted = false;
  if (is_function(options)) {
    var a;
    queue_micro_task(() => {
      if (aborted) return;
      var o = options({ direction: "out" });
      a = animate(element, o, counterpart, t2, on_begin, on_finish);
    });
    return {
      abort: () => {
        aborted = true;
        a?.abort();
      },
      deactivate: () => a?.deactivate(),
      reset: () => a?.reset(),
      t: () => a?.t() ?? 1 - t2
    };
  }
  if (!options?.duration && !options?.delay) {
    on_begin();
    on_finish();
    return {
      abort: noop,
      deactivate: noop,
      reset: noop,
      t: () => t2
    };
  }
  const { delay = 0, css, tick, easing = linear$1 } = options;
  var animation;
  var get_t = () => 1 - t2;
  queue_micro_task(() => {
    if (aborted) return;
    var keyframes = [];
    animation = element.animate(keyframes, { duration: delay, fill: "forwards" });
    animation.onfinish = () => {
      animation.cancel();
      on_begin();
      var t1 = 1 - t2;
      var delta = t2 - t1;
      var duration = (
        /** @type {number} */
        options.duration * Math.abs(delta)
      );
      var keyframes2 = [];
      if (duration > 0) {
        var needs_overflow_hidden = false;
        if (css) {
          var n = Math.ceil(duration / (1e3 / 60));
          for (var i = 0; i <= n; i += 1) {
            var t = t1 + delta * easing(i / n);
            var styles = css_to_keyframe(css(t, 1 - t));
            keyframes2.push(styles);
            needs_overflow_hidden ||= styles.overflow === "hidden";
          }
        }
        if (needs_overflow_hidden) {
          element.style.overflow = "hidden";
        }
        get_t = () => {
          var time = (
            /** @type {number} */
            /** @type {globalThis.Animation} */
            animation.currentTime
          );
          return t1 + delta * easing(time / duration);
        };
        if (tick) {
          loop(() => {
            if (animation.playState !== "running") return false;
            var t3 = get_t();
            tick(t3, 1 - t3);
            return true;
          });
        }
      }
      animation = element.animate(keyframes2, { duration, fill: "forwards" });
      animation.onfinish = () => {
        get_t = () => t2;
        tick?.(t2, 1 - t2);
        on_finish();
      };
    };
  });
  return {
    abort: () => {
      aborted = true;
      if (animation) {
        animation.cancel();
        animation.effect = null;
        animation.onfinish = noop;
      }
    },
    deactivate: () => {
      on_finish = noop;
    },
    reset: () => {
      {
        tick?.(1, 0);
      }
    },
    t: () => get_t()
  };
}
function append_styles$1(anchor, css) {
  effect(() => {
    anchor = active_effect?.parent?.nodes?.start ?? anchor;
    var root2 = anchor.getRootNode();
    var target = (
      /** @type {ShadowRoot} */
      root2.host ? (
        /** @type {ShadowRoot} */
        root2
      ) : (
        /** @type {Document} */
        root2.head ?? /** @type {Document} */
        root2.ownerDocument.head
      )
    );
    if (!target.querySelector("#" + css.hash)) {
      const style = create_element("style");
      style.id = css.hash;
      style.textContent = css.code;
      target.appendChild(style);
    }
  });
}
function attach(node, get_fn) {
  var fn = void 0;
  var e;
  managed(() => {
    if (fn !== (fn = get_fn())) {
      if (e) {
        destroy_effect(e);
        e = null;
      }
      if (fn) {
        e = branch(() => {
          effect(() => (
            /** @type {(node: Element) => void} */
            fn(node)
          ));
        });
      }
    }
  });
}
const whitespace = [..." 	\n\r\f \v\uFEFF"];
function to_class(value, hash, directives) {
  var classname = value == null ? "" : "" + value;
  if (directives) {
    for (var key of Object.keys(directives)) {
      if (directives[key]) {
        classname = classname ? classname + " " + key : key;
      } else if (classname.length) {
        var len = key.length;
        var a = 0;
        while ((a = classname.indexOf(key, a)) >= 0) {
          var b = a + len;
          if ((a === 0 || whitespace.includes(classname[a - 1])) && (b === classname.length || whitespace.includes(classname[b]))) {
            classname = (a === 0 ? "" : classname.substring(0, a)) + classname.substring(b + 1);
          } else {
            a = b;
          }
        }
      }
    }
  }
  return classname === "" ? null : classname;
}
function append_styles(styles, important = false) {
  var separator = important ? " !important;" : ";";
  var css = "";
  for (var key of Object.keys(styles)) {
    var value = styles[key];
    if (value != null && value !== "") {
      css += " " + key + ": " + value + separator;
    }
  }
  return css;
}
function to_style(value, styles) {
  if (styles) {
    var new_style = "";
    var normal_styles;
    var important_styles;
    if (Array.isArray(styles)) {
      normal_styles = styles[0];
      important_styles = styles[1];
    } else {
      normal_styles = styles;
    }
    if (normal_styles) {
      new_style += append_styles(normal_styles);
    }
    if (important_styles) {
      new_style += append_styles(important_styles, true);
    }
    new_style = new_style.trim();
    return new_style === "" ? null : new_style;
  }
  return String(value);
}
function set_class(dom, is_html, value, hash, prev_classes, next_classes) {
  var prev = (
    /** @type {any} */
    dom[CLASS_CACHE]
  );
  if (prev !== value || prev === void 0) {
    var next_class_name = to_class(value, hash, next_classes);
    {
      if (next_class_name == null) {
        dom.removeAttribute("class");
      } else if (is_html) {
        dom.className = next_class_name;
      } else {
        dom.setAttribute("class", next_class_name);
      }
    }
    dom[CLASS_CACHE] = value;
  } else if (next_classes && prev_classes !== next_classes) {
    for (var key in next_classes) {
      var is_present = !!next_classes[key];
      if (prev_classes == null || is_present !== !!prev_classes[key]) {
        dom.classList.toggle(key, is_present);
      }
    }
  }
  return next_classes;
}
function update_styles(dom, prev = {}, next, priority) {
  for (var key in next) {
    var value = next[key];
    if (prev[key] !== value) {
      if (next[key] == null) {
        dom.style.removeProperty(key);
      } else {
        dom.style.setProperty(key, value, priority);
      }
    }
  }
}
function set_style(dom, value, prev_styles, next_styles) {
  var prev = (
    /** @type {any} */
    dom[STYLE_CACHE]
  );
  if (prev !== value) {
    var next_style_attr = to_style(value, next_styles);
    {
      if (next_style_attr == null) {
        dom.removeAttribute("style");
      } else {
        dom.style.cssText = next_style_attr;
      }
    }
    dom[STYLE_CACHE] = value;
  } else if (next_styles) {
    if (Array.isArray(next_styles)) {
      update_styles(dom, prev_styles?.[0], next_styles[0]);
      update_styles(dom, prev_styles?.[1], next_styles[1], "important");
    } else {
      update_styles(dom, prev_styles, next_styles);
    }
  }
  return next_styles;
}
const IS_CUSTOM_ELEMENT = Symbol("is custom element");
const IS_HTML = Symbol("is html");
function set_attribute(element, attribute, value, skip_warning) {
  var attributes = get_attributes(element);
  var previous = attributes[attribute];
  if (previous === (attributes[attribute] = value)) return;
  if (attribute === "loading") {
    element[LOADING_ATTR_SYMBOL] = value;
  }
  if (value == null) {
    element.removeAttribute(attribute);
  } else if (typeof value !== "string" && get_setters(element).has(attribute)) {
    element[attribute] = value;
  } else {
    element.setAttribute(attribute, value);
  }
}
function get_attributes(element) {
  return (
    /** @type {Record<string | symbol, unknown>} **/
    /** @type {any} */
    element[ATTRIBUTES_CACHE] ??= {
      [IS_CUSTOM_ELEMENT]: element.nodeName.includes("-"),
      [IS_HTML]: element.namespaceURI === NAMESPACE_HTML
    }
  );
}
var setters_cache = /* @__PURE__ */ new Map();
function get_setters(element) {
  var cache_key = element.getAttribute("is") || element.nodeName;
  var setters = setters_cache.get(cache_key);
  if (setters) return setters;
  setters_cache.set(cache_key, setters = /* @__PURE__ */ new Set());
  var descriptors;
  var proto = element;
  var element_proto = Element.prototype;
  while (element_proto !== proto) {
    descriptors = get_descriptors(proto);
    for (var key in descriptors) {
      if (descriptors[key].set && // better safe than sorry, we don't want spread attributes to mess with HTML content
      key !== "innerHTML" && key !== "textContent" && key !== "innerText") {
        setters.add(key);
      }
    }
    proto = get_prototype_of(proto);
  }
  return setters;
}
function prop(props, key, flags2, fallback) {
  var fallback_value = (
    /** @type {V} */
    fallback
  );
  var fallback_dirty = true;
  var get_fallback = () => {
    if (fallback_dirty) {
      fallback_dirty = false;
      fallback_value = /** @type {V} */
      fallback;
    }
    return fallback_value;
  };
  var initial_value;
  {
    initial_value = /** @type {V} */
    props[key];
  }
  if (initial_value === void 0 && fallback !== void 0) {
    initial_value = get_fallback();
  }
  var getter;
  {
    getter = () => {
      var value = (
        /** @type {V} */
        props[key]
      );
      if (value === void 0) return get_fallback();
      fallback_dirty = true;
      return value;
    };
  }
  {
    return getter;
  }
}
const PUBLIC_VERSION = "5";
if (typeof window !== "undefined") {
  ((window.__svelte ??= {}).v ??= /* @__PURE__ */ new Set()).add(PUBLIC_VERSION);
}
var root$7 = /* @__PURE__ */ from_svg(`<svg viewBox="0 0 10 10" class="svelte-161y12f"><path d="M2 1 L9 5 L2 9 Z"></path></svg>`);
var root_1$5 = /* @__PURE__ */ from_svg(`<svg viewBox="0 0 10 10" class="svelte-161y12f"><rect x="2" y="1.5" width="2.2" height="7"></rect><rect x="5.8" y="1.5" width="2.2" height="7"></rect></svg>`);
var root_2$3 = /* @__PURE__ */ from_svg(`<rect y="3.2" width="3.6" height="7.6"></rect>`);
var root_3$2 = /* @__PURE__ */ from_html(`<div class="bar svelte-161y12f"><span class="state svelte-161y12f" aria-hidden="true"><!></span> <span class="title svelte-161y12f"> </span> <span class="battery svelte-161y12f" aria-hidden="true"><svg viewBox="0 0 26 14" class="svelte-161y12f"><rect x="0.9" y="0.9" width="21.7" height="12.2" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.8"></rect><rect x="23.4" y="4.3" width="2.6" height="5.4"></rect><!></svg></span></div>`);
const $$css$7 = {
  hash: "svelte-161y12f",
  code: ".bar.svelte-161y12f {position:absolute;inset:0 0 auto 0;height:8cqw;display:grid;grid-template-columns:9cqw 1fr 9cqw;align-items:center;padding:0 2cqw;border-bottom:0.6cqw solid var(--ink);}.title.svelte-161y12f {text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-size:4.1cqw;}.state.svelte-161y12f svg:where(.svelte-161y12f) {width:2.9cqw;height:2.9cqw;fill:currentColor;display:block;}.battery.svelte-161y12f {justify-self:end;}.battery.svelte-161y12f svg:where(.svelte-161y12f) {width:7.6cqw;height:4.1cqw;fill:currentColor;display:block;}"
};
function StatusBar($$anchor, $$props) {
  append_styles$1($$anchor, $$css$7);
  var div = root_3$2();
  var span = child(div);
  var node = child(span);
  {
    var consequent_1 = ($$anchor2) => {
      var fragment = comment();
      var node_1 = first_child(fragment);
      {
        var consequent = ($$anchor3) => {
          var svg = root$7();
          append($$anchor3, svg);
        };
        var alternate = ($$anchor3) => {
          var svg_1 = root_1$5();
          append($$anchor3, svg_1);
        };
        if_block(node_1, ($$render) => {
          if ($$props.isPlaying) $$render(consequent);
          else $$render(alternate, -1);
        });
      }
      append($$anchor2, fragment);
    };
    if_block(node, ($$render) => {
      if ($$props.hasLoadedItem) $$render(consequent_1);
    });
  }
  var span_1 = sibling(span, 2);
  var text = only_child(span_1, true);
  var span_2 = sibling(span_1, 2);
  var svg_2 = child(span_2);
  var node_2 = sibling(child(svg_2), 2);
  each(node_2, 16, () => [0, 1, 2, 3], index, ($$anchor2, cell) => {
    var rect = root_2$3();
    template_effect(() => set_attribute(rect, "x", 3 + cell * 4.6));
    append($$anchor2, rect);
  });
  template_effect(() => set_text(text, $$props.title));
  append($$anchor, div);
}
const songIndexes = /* @__PURE__ */ new WeakMap();
function songsById(catalog) {
  if (!catalog) return /* @__PURE__ */ new Map();
  let index2 = songIndexes.get(catalog);
  if (!index2) {
    index2 = new Map(catalog.songs.map((song) => [song.id, song]));
    songIndexes.set(catalog, index2);
  }
  return index2;
}
function resolveSongs(catalog, songIds = []) {
  const index2 = songsById(catalog);
  return songIds.map((id) => index2.get(id)).filter(Boolean);
}
const isEmpty = (catalog) => !catalog || catalog.songs.length === 0;
const STORAGE_KEY = "kotty-player.settings.v1";
const BACKLIGHT_OPTIONS = [
  { value: 0, label: "Off" },
  { value: 2, label: "2 Seconds" },
  { value: 5, label: "5 Seconds" },
  { value: 10, label: "10 Seconds" },
  { value: 20, label: "20 Seconds" },
  { value: Infinity, label: "Always On" }
];
const DEFAULT_SETTINGS = Object.freeze({ backlight: Infinity, clicker: true });
function normalizeSettings(value) {
  const backlight = BACKLIGHT_OPTIONS.some((option) => option.value === value?.backlight) ? value.backlight : DEFAULT_SETTINGS.backlight;
  const clicker = typeof value?.clicker === "boolean" ? value.clicker : DEFAULT_SETTINGS.clicker;
  return { backlight, clicker };
}
function loadSettings(storage = globalThis.localStorage) {
  try {
    const saved = JSON.parse(storage?.getItem(STORAGE_KEY) || "null");
    if (saved && saved.backlight === null) saved.backlight = Infinity;
    return normalizeSettings(saved);
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}
function saveSettings(settings, storage = globalThis.localStorage) {
  const { backlight, clicker } = normalizeSettings(settings);
  try {
    storage?.setItem(STORAGE_KEY, JSON.stringify({ backlight: backlight === Infinity ? null : backlight, clicker }));
    return true;
  } catch {
    return false;
  }
}
function cycle(options, current) {
  const index2 = options.indexOf(current);
  return options[(index2 + 1) % options.length];
}
const SHUFFLE_LABEL = { false: "Off", true: "On" };
const REPEAT_ORDER = ["none", "one", "all"];
const REPEAT_LABEL = { none: "Off", one: "One", all: "All" };
const backlightLabel = (value) => BACKLIGHT_OPTIONS.find((option) => option.value === value)?.label ?? "Always On";
const SKIN_LABEL = { photo: "Realistic", drawn: "Synthetic" };
const CASE_COLOR_LABEL = { white: "White", red: "Red", blue: "Blue", orange: "Orange", yellow: "Yellow", green: "Green", steel: "Steel" };
const SORT_KEYS = [["playlists", "Playlists"], ["artists", "Artists"], ["songs", "Songs"]];
const SORT_LABEL = { false: "Original", true: "A–Z" };
const VISIBLE_ROWS = 6;
const navigate = (key, label, route) => ({ key, label, action: "navigate", route, chevron: true });
const songItem = (song) => ({ key: song.id, label: song.name, action: "play", songId: song.id });
const info = (key, label) => ({ key, label, action: "none" });
const RADIO_MENU = Object.freeze([
  ["genres", "Genres", { type: "radio-list", id: "genres" }],
  ["countries", "Countries", { type: "radio-list", id: "countries" }],
  ["languages", "Languages", { type: "radio-list", id: "languages" }],
  ["artists", "Artists", { type: "radio-list", id: "artists" }],
  ["top", "Top Stations", { type: "radio-stations", id: "top", title: "Top Stations" }],
  ["random", "Shuffle Stations", { type: "radio-stations", id: "random", title: "Shuffle Stations" }]
]);
const RADIO_LIST_TITLE = { genres: "Genres", countries: "Countries", languages: "Languages", artists: "Artists" };
function loadable(value, rows, emptyLabel) {
  if (value == null) return [info("loading", "Loading…")];
  if (!Array.isArray(value)) return [info("error", value.error || "Unavailable")];
  return value.length ? rows(value) : [info("empty", emptyLabel)];
}
const songList = (title, songs) => ({
  title,
  kind: "list",
  items: songs.length ? songs.map(songItem) : [{ key: "empty", label: "No Music", action: "none" }]
});
function buildScreen(route, state2) {
  const { catalog } = state2;
  switch (route.type) {
    case "main": {
      const items = [
        navigate("playlists", "Playlists", { type: "playlists" }),
        navigate("artists", "Artists", { type: "artists" }),
        navigate("songs", "Songs", { type: "songs" }),
        navigate("settings", "Settings", { type: "settings" })
      ];
      if (state2.radio) items.splice(3, 0, navigate("radio", "Radio", { type: "radio" }));
      if (state2.hasLoadedItem) items.push(navigate("now-playing", "Now Playing", { type: "now-playing" }));
      return { title: "Kotty Player", kind: "list", items };
    }
    case "playlists":
      return {
        title: "Playlists",
        kind: "list",
        items: (catalog?.playlists ?? []).map((playlist) => navigate(playlist.id, playlist.name, { type: "playlist", id: playlist.id }))
      };
    case "playlist": {
      const playlist = catalog?.playlists.find((item) => item.id === route.id);
      return songList(playlist?.name ?? "Playlist", resolveSongs(catalog, playlist?.songIds));
    }
    case "artists":
      return {
        title: "Artists",
        kind: "list",
        items: isEmpty(catalog) ? [{ key: "empty", label: "No Music", action: "none" }] : [
          navigate("all", "All", { type: "songs" }),
          ...catalog.artists.map((artist) => navigate(artist.id, artist.name, { type: "artist", id: artist.id }))
        ]
      };
    case "artist": {
      const artist = catalog?.artists.find((item) => item.id === route.id);
      return songList(artist?.name ?? "Artist", resolveSongs(catalog, artist?.songIds));
    }
    case "songs":
      return songList("Songs", catalog?.songs ?? []);
    case "radio":
      return {
        title: "Radio",
        kind: "list",
        items: RADIO_MENU.map(([key, label, route2]) => navigate(key, label, route2))
      };
    case "radio-list": {
      const value = state2.radio?.[route.id];
      return {
        title: RADIO_LIST_TITLE[route.id] ?? "Radio",
        kind: "list",
        items: loadable(value, (entries) => entries.map((entry) => navigate(entry.id, entry.name, { type: "radio-stations", id: entry.id, title: entry.name })), "None")
      };
    }
    case "radio-stations": {
      const value = state2.radio?.stations?.[route.id];
      return {
        title: route.title ?? "Stations",
        kind: "list",
        items: loadable(value, (stations) => stations.map((station) => ({ key: station.id, label: station.name, action: "play", songId: station.id })), "No Stations")
      };
    }
    case "settings": {
      const look = state2.look ?? { skin: "photo", caseColor: "white" };
      return {
        title: "Settings",
        kind: "list",
        items: [
          { key: "shuffle", label: "Shuffle", action: "setting", setting: "shuffle", value: SHUFFLE_LABEL[state2.shuffle] },
          { key: "repeat", label: "Repeat", action: "setting", setting: "repeat", value: REPEAT_LABEL[state2.repeat] ?? "Off" },
          { key: "backlight", label: "Backlight", action: "setting", setting: "backlight", value: backlightLabel(state2.settings.backlight) },
          { key: "clicker", label: "Clicker", action: "setting", setting: "clicker", value: state2.settings.clicker ? "On" : "Off" },
          ...state2.devices ? [navigate("devices", "Play On", { type: "devices" })] : [],
          { key: "style", label: "Style", action: "setting", setting: "skin", value: SKIN_LABEL[look.skin] },
          // The case color only shows on the drawn style.
          ...look.skin === "drawn" ? [{ key: "color", label: "Color", action: "setting", setting: "caseColor", value: CASE_COLOR_LABEL[look.caseColor] }] : [],
          ...state2.sort ? [navigate("sort", "Sort Order", { type: "sort" })] : [],
          navigate("reset", "Reset All Settings", { type: "reset" }),
          navigate("about", "About", { type: "about" })
        ]
      };
    }
    case "devices": {
      const devices = state2.devices ?? [];
      return {
        title: "Play On",
        kind: "list",
        items: devices.length ? devices.map((device) => ({
          key: device.id,
          label: device.local ? "This Kotty Player" : device.name,
          deviceId: device.id,
          action: device.restricted ? "none" : "setting",
          setting: "device",
          check: Boolean(device.current)
        })) : [{ key: "none", label: "No Devices", action: "none" }]
      };
    }
    case "sort":
      return {
        title: "Sort Order",
        kind: "list",
        items: SORT_KEYS.map(([key, label]) => ({
          key,
          label,
          action: "setting",
          setting: "sort",
          sortKey: key,
          value: SORT_LABEL[Boolean(state2.sort?.[key])]
        }))
      };
    case "reset":
      return {
        title: "Reset All",
        kind: "list",
        items: [
          { key: "cancel", label: "Cancel", action: "back" },
          { key: "reset", label: "Reset", action: "reset" }
        ]
      };
    case "about":
      return { title: "About", kind: "about", items: [] };
    case "now-playing":
      return { title: "Now Playing", kind: "now-playing", items: [] };
    default:
      return { title: "Kotty Player", kind: "list", items: [] };
  }
}
const queueOf = (screen) => screen.items.filter((item) => item.action === "play").map((item) => item.songId);
function restoreSelection(items, selectedKey, previousIndex) {
  const byKey = items.findIndex((item) => item.key === selectedKey);
  if (byKey >= 0) return byKey;
  return Math.max(0, Math.min(previousIndex, items.length - 1));
}
function sameQueue(a, b) {
  return a.length > 0 && a.length === b.length && a.every((id, index2) => id === b[index2]);
}
function visibleWindow(first, selected, count) {
  const maxFirst = Math.max(0, count - VISIBLE_ROWS);
  let next = Math.min(Math.max(0, first), maxFirst);
  if (selected < next) next = selected;
  if (selected >= next + VISIBLE_ROWS) next = selected - VISIBLE_ROWS + 1;
  return Math.min(Math.max(0, next), maxFirst);
}
function createQueueController({ onError = (error) => console.warn("[kotty-player]", error) } = {}) {
  let chain = Promise.resolve();
  let latest = 0;
  let queue = [];
  return {
    /** Song ids of the queue last sent to the adapter. */
    get queue() {
      return queue;
    },
    play(playback, songIds, index2) {
      const request = ++latest;
      const stale = () => request !== latest;
      const ids = [...songIds];
      chain = chain.then(async () => {
        if (stale() || !playback) return;
        queue = ids;
        await playback.setQueue(ids);
        if (stale()) return;
        await playback.changeToQueueItem(ids[index2], index2);
        if (stale()) return;
        if (!playback.isPlaying.get()) await playback.resume();
      }).catch((error) => {
        if (!stale()) onError(error);
      });
      return chain;
    },
    /** Forget the queue, e.g. when the catalog or the adapter is replaced. */
    reset() {
      latest++;
      queue = [];
    }
  };
}
let context = null;
function click() {
  try {
    context ??= new AudioContext();
    if (context.state === "suspended") context.resume();
    const duration = 0.012;
    const buffer = context.createBuffer(1, Math.ceil(context.sampleRate * duration), context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let i = 0; i < samples.length; i++) samples[i] = (Math.random() * 2 - 1) * (1 - i / samples.length) ** 4;
    const source2 = context.createBufferSource();
    const filter = context.createBiquadFilter();
    const gain = context.createGain();
    filter.type = "highpass";
    filter.frequency.value = 2e3;
    gain.gain.value = 0.35;
    source2.buffer = buffer;
    source2.connect(filter).connect(gain).connect(context.destination);
    source2.start();
  } catch {
  }
}
const VOLUME_STEP = 0.04;
const SCRUB_STEP_SECONDS = 3;
const SEEK_HOLD_STEP_SECONDS = 4;
const OVERLAY_TIMEOUT_MS = 2500;
const CASE_COLORS = Object.freeze(["white", "red", "blue", "orange", "yellow", "green", "steel"]);
const DEFAULT_BOOT_MS = 2e3;
const PLAYBACK_FIELDS = {
  isPlaying: "isPlaying",
  currentPlaybackTime: "time",
  currentPlaybackDuration: "duration",
  hasLoadedItem: "hasLoadedItem",
  shuffleMode: "shuffle",
  repeatMode: "repeat",
  volume: "volume",
  currentItemIndex: "index",
  outsideItem: "outside",
  isLive: "live",
  liveTitle: "liveTitle",
  volumeFixed: "volumeFixed",
  isBuffering: "buffering"
};
function radioStations(radio) {
  const byId = /* @__PURE__ */ new Map();
  for (const list of Object.values(radio?.stations ?? {})) {
    if (Array.isArray(list)) for (const station of list) byId.set(station.id, station);
  }
  return byId;
}
class PlayerModel {
  #catalog = /* @__PURE__ */ state(null);
  get catalog() {
    return get(this.#catalog);
  }
  set catalog(value) {
    set(this.#catalog, value);
  }
  #playback = /* @__PURE__ */ state(null);
  get playback() {
    return get(this.#playback);
  }
  set playback(value) {
    set(this.#playback, value);
  }
  navigateToUrl = null;
  onSettingChange = null;
  #player = /* @__PURE__ */ state(proxy({
    isPlaying: false,
    time: 0,
    duration: 0,
    hasLoadedItem: false,
    shuffle: false,
    repeat: "none",
    volume: 1,
    index: 0,
    outside: null,
    live: false,
    liveTitle: null,
    volumeFixed: false,
    buffering: false
  }));
  get player() {
    return get(this.#player);
  }
  set player(value) {
    set(this.#player, value, true);
  }
  #playingQueue = /* @__PURE__ */ state([]);
  get playingQueue() {
    return get(this.#playingQueue);
  }
  set playingQueue(value) {
    set(this.#playingQueue, value);
  }
  #settings = /* @__PURE__ */ state(proxy(loadSettings()));
  get settings() {
    return get(this.#settings);
  }
  set settings(value) {
    set(this.#settings, value, true);
  }
  #stack = /* @__PURE__ */ state(proxy([
    {
      route: { type: "main" },
      selectedKey: null,
      selectedIndex: 0,
      firstVisible: 0
    }
  ]));
  get stack() {
    return get(this.#stack);
  }
  set stack(value) {
    set(this.#stack, value, true);
  }
  #wheelMode = /* @__PURE__ */ state("volume");
  get wheelMode() {
    return get(this.#wheelMode);
  }
  set wheelMode(value) {
    set(this.#wheelMode, value, true);
  }
  #overlayVisible = /* @__PURE__ */ state(false);
  get overlayVisible() {
    return get(this.#overlayVisible);
  }
  set overlayVisible(value) {
    set(this.#overlayVisible, value, true);
  }
  #backlightOn = /* @__PURE__ */ state(true);
  get backlightOn() {
    return get(this.#backlightOn);
  }
  set backlightOn(value) {
    set(this.#backlightOn, value, true);
  }
  #booting = /* @__PURE__ */ state(false);
  get booting() {
    return get(this.#booting);
  }
  set booting(value) {
    set(this.#booting, value, true);
  }
  #bootLogo = /* @__PURE__ */ state(null);
  get bootLogo() {
    return get(this.#bootLogo);
  }
  set bootLogo(value) {
    set(this.#bootLogo, value, true);
  }
  #version = /* @__PURE__ */ state(null);
  get version() {
    return get(this.#version);
  }
  set version(value) {
    set(this.#version, value, true);
  }
  #radioStats = /* @__PURE__ */ state(null);
  get radioStats() {
    return get(this.#radioStats);
  }
  set radioStats(value) {
    set(this.#radioStats, value, true);
  }
  #skin = /* @__PURE__ */ state("photo");
  get skin() {
    return get(this.#skin);
  }
  set skin(value) {
    set(this.#skin, value, true);
  }
  #caseColor = /* @__PURE__ */ state("white");
  get caseColor() {
    return get(this.#caseColor);
  }
  set caseColor(value) {
    set(this.#caseColor, value, true);
  }
  #sortSettings = /* @__PURE__ */ state(null);
  get sortSettings() {
    return get(this.#sortSettings);
  }
  set sortSettings(value) {
    set(this.#sortSettings, value, true);
  }
  #devices = /* @__PURE__ */ state(null);
  get devices() {
    return get(this.#devices);
  }
  set devices(value) {
    set(this.#devices, value);
  }
  onDevicesOpen = null;
  #radio = /* @__PURE__ */ state(null);
  get radio() {
    return get(this.#radio);
  }
  set radio(value) {
    set(this.#radio, value);
  }
  onRadioOpen = null;
  #radioQueueStations = /* @__PURE__ */ state(/* @__PURE__ */ new Map());
  #unsubscribe = [];
  #controller = createQueueController();
  #overlayTimer = 0;
  #backlightTimer = 0;
  #holdTimer = 0;
  #bootTimer = 0;
  #top = /* @__PURE__ */ user_derived(() => this.stack[this.stack.length - 1]);
  get top() {
    return get(this.#top);
  }
  set top(value) {
    set(this.#top, value);
  }
  #hasPlayback = /* @__PURE__ */ user_derived(() => this.player.hasLoadedItem || Boolean(this.player.outside));
  get hasPlayback() {
    return get(this.#hasPlayback);
  }
  set hasPlayback(value) {
    set(this.#hasPlayback, value);
  }
  #screen = /* @__PURE__ */ user_derived(() => buildScreen(this.top.route, {
    catalog: this.catalog,
    hasLoadedItem: this.hasPlayback,
    shuffle: this.player.shuffle,
    repeat: this.player.repeat,
    settings: this.settings,
    look: { skin: this.skin, caseColor: this.caseColor },
    sort: this.sortSettings,
    devices: this.devices,
    radio: this.radio
  }));
  get screen() {
    return get(this.#screen);
  }
  set screen(value) {
    set(this.#screen, value);
  }
  #selectedIndex = /* @__PURE__ */ user_derived(() => restoreSelection(this.screen.items, this.top.selectedKey, this.top.selectedIndex));
  get selectedIndex() {
    return get(this.#selectedIndex);
  }
  set selectedIndex(value) {
    set(this.#selectedIndex, value);
  }
  #firstVisible = /* @__PURE__ */ user_derived(() => visibleWindow(this.top.firstVisible, this.selectedIndex, this.screen.items.length));
  get firstVisible() {
    return get(this.#firstVisible);
  }
  set firstVisible(value) {
    set(this.#firstVisible, value);
  }
  #nowPlayingSong = /* @__PURE__ */ user_derived(() => this.player.hasLoadedItem ? this.#songFor(this.playingQueue[this.player.index]) : null);
  get nowPlayingSong() {
    return get(this.#nowPlayingSong);
  }
  set nowPlayingSong(value) {
    set(this.#nowPlayingSong, value);
  }
  #outsideSong = /* @__PURE__ */ user_derived(() => this.player.hasLoadedItem ? null : this.player.outside);
  get outsideSong() {
    return get(this.#outsideSong);
  }
  set outsideSong(value) {
    set(this.#outsideSong, value);
  }
  setCatalog(catalog) {
    this.#pinSelections();
    this.catalog = catalog;
    this.playback?.setCatalog?.(catalog);
  }
  /** Playback the iPod did not start (e.g. already going on at start-up):
   *  the song ids of its queue, so Now Playing can show the track. */
  adoptQueue(songIds) {
    this.#controller.reset();
    this.playingQueue = [...songIds];
  }
  setPlayback(playback) {
    for (const unsubscribe of this.#unsubscribe) unsubscribe();
    this.#unsubscribe = [];
    this.#controller.reset();
    this.playingQueue = [];
    this.player.outside = null;
    this.player.live = false;
    this.player.liveTitle = null;
    this.player.volumeFixed = false;
    this.player.buffering = false;
    this.playback = playback;
    if (!playback) return;
    if (this.catalog) playback.setCatalog?.(this.catalog);
    for (const [store, field] of Object.entries(PLAYBACK_FIELDS)) {
      if (playback[store]) this.#unsubscribe.push(playback[store].subscribe((value) => {
        this.player[field] = value;
      }));
    }
  }
  destroy() {
    this.setPlayback(null);
    clearTimeout(this.#overlayTimer);
    clearTimeout(this.#backlightTimer);
    clearInterval(this.#holdTimer);
    clearTimeout(this.#bootTimer);
  }
  // ---- Boot ----------------------------------------------------------------
  /** Shows the boot screen for `duration` ms (0 skips it). */
  boot(duration = DEFAULT_BOOT_MS) {
    clearTimeout(this.#bootTimer);
    if (!(duration > 0)) return this.finishBoot();
    this.booting = true;
    this.#bootTimer = setTimeout(() => this.finishBoot(), duration);
  }
  finishBoot() {
    clearTimeout(this.#bootTimer);
    this.booting = false;
    this.wake();
  }
  // Any control during boot only dismisses the boot screen.
  #skipBoot() {
    if (!this.booting) return false;
    this.finishBoot();
    return true;
  }
  // ---- Controls ------------------------------------------------------------
  /** One detent of the wheel: +1 clockwise, -1 counter-clockwise. */
  scroll(steps) {
    if (this.#skipBoot()) return;
    this.wake();
    if (this.screen.kind === "now-playing") return this.#adjustNowPlaying(steps);
    const items = this.screen.items;
    if (!items.length) return;
    const index2 = Math.max(0, Math.min(items.length - 1, this.selectedIndex + steps));
    if (index2 === this.selectedIndex) return;
    this.#select(index2);
    if (this.settings.clicker) click();
  }
  select() {
    if (this.#skipBoot()) return;
    this.wake();
    if (this.screen.kind === "now-playing") {
      this.wheelMode = this.wheelMode === "scrub" || this.player.live ? "volume" : "scrub";
      return this.#showOverlay();
    }
    const item = this.screen.items[this.selectedIndex];
    if (!item) return;
    switch (item.action) {
      case "navigate":
        return this.#push(item.route);
      case "play":
        return this.#playItem(item);
      case "setting":
        return this.#changeSetting(item.setting, item);
      case "reset":
        return this.#resetSettings();
      case "back":
        return this.menu();
    }
  }
  menu() {
    if (this.#skipBoot()) return;
    this.wake();
    if (this.stack.length > 1) this.stack.pop();
    this.wheelMode = "volume";
    this.overlayVisible = false;
  }
  playPause() {
    if (this.#skipBoot()) return;
    this.wake();
    const item = this.screen.kind === "list" ? this.screen.items[this.selectedIndex] : null;
    if (item?.action === "play" && !this.#isLoaded(item)) return this.#playItem(item);
    if (!this.hasPlayback) return;
    return this.player.isPlaying ? this.playback?.pause() : this.playback?.resume();
  }
  next() {
    if (this.#skipBoot()) return;
    this.wake();
    return this.playback?.skipToNextItem();
  }
  previous() {
    if (this.#skipBoot()) return;
    this.wake();
    return this.playback?.skipToPreviousItem();
  }
  /** Holding next/previous seeks through the song until released. */
  startSeeking(direction) {
    if (this.#skipBoot()) return;
    this.wake();
    clearInterval(this.#holdTimer);
    this.#holdTimer = setInterval(() => this.#seekBy(direction * SEEK_HOLD_STEP_SECONDS), 250);
  }
  stopSeeking() {
    clearInterval(this.#holdTimer);
  }
  /** Any interaction turns the backlight on and restarts its timer. */
  wake() {
    clearTimeout(this.#backlightTimer);
    const seconds = this.settings.backlight;
    this.backlightOn = seconds > 0;
    if (seconds > 0 && Number.isFinite(seconds)) {
      this.#backlightTimer = setTimeout(
        () => {
          this.backlightOn = false;
        },
        seconds * 1e3
      );
    }
  }
  // ---- Internals -----------------------------------------------------------
  // A song of the catalog, or a radio station shown as one: its name, the
  // title it is sending (or its detail), and the detail line.
  #songFor(id) {
    const song = songsById(this.catalog).get(id);
    if (song) return song;
    const station = get(this.#radioQueueStations).get(id) ?? radioStations(this.radio).get(id);
    if (!station) return null;
    const detail = station.detail ?? "";
    return {
      id,
      name: station.name,
      artistName: this.player.liveTitle || detail || "Live Radio",
      albumName: this.player.liveTitle ? detail : ""
    };
  }
  #select(index2) {
    this.top.selectedIndex = index2;
    this.top.selectedKey = this.screen.items[index2]?.key ?? null;
    this.top.firstVisible = visibleWindow(this.top.firstVisible, index2, this.screen.items.length);
  }
  // A screen only records the highlighted key when the wheel moves. Before the
  // data changes, record it for every screen in the stack (from the old data),
  // so reordering keeps the same entity even if the user never scrolled.
  #pinSelections() {
    if (!this.catalog) return;
    const state2 = {
      catalog: this.catalog,
      hasLoadedItem: this.player.hasLoadedItem,
      shuffle: this.player.shuffle,
      repeat: this.player.repeat,
      settings: this.settings,
      sort: this.sortSettings,
      devices: this.devices,
      radio: this.radio
    };
    for (const entry of this.stack) {
      if (entry.selectedKey !== null) continue;
      entry.selectedKey = buildScreen(entry.route, state2).items[entry.selectedIndex]?.key ?? null;
    }
  }
  #push(route) {
    this.top.selectedIndex = this.selectedIndex;
    this.top.selectedKey = this.screen.items[this.selectedIndex]?.key ?? null;
    this.stack.push({ route, selectedKey: null, selectedIndex: 0, firstVisible: 0 });
    this.wheelMode = "volume";
    if (route.type === "devices") this.onDevicesOpen?.();
    if (route.type === "radio-list" || route.type === "radio-stations") this.onRadioOpen?.(route);
  }
  #isLoaded(item) {
    return this.player.hasLoadedItem && sameQueue(this.playingQueue, queueOf(this.screen)) && this.playingQueue[this.player.index] === item.songId;
  }
  #playItem(item) {
    if (!this.playback) return;
    if (this.#isLoaded(item)) {
      if (!this.player.isPlaying) this.playback.resume();
    } else {
      const queue = queueOf(this.screen);
      this.playingQueue = queue;
      const loaded = radioStations(this.radio);
      set(this.#radioQueueStations, new Map(queue.filter((id) => loaded.has(id)).map((id) => [id, loaded.get(id)])));
      this.#controller.play(this.playback, queue, queue.indexOf(item.songId));
    }
    this.#push({ type: "now-playing" });
  }
  #adjustNowPlaying(steps) {
    if (this.wheelMode === "scrub") this.#seekBy(steps * SCRUB_STEP_SECONDS);
    else if (!this.player.volumeFixed) this.playback?.setVolume(Math.round(Math.min(1, Math.max(0, this.player.volume + steps * VOLUME_STEP)) * 100) / 100);
    this.#showOverlay();
  }
  #seekBy(seconds) {
    if (!this.hasPlayback || this.player.live) return;
    const target = Math.min(Math.max(0, this.player.time + seconds), Math.max(0, this.player.duration - 1));
    this.player.time = target;
    this.playback?.seekToTime(target);
  }
  #showOverlay() {
    this.overlayVisible = true;
    clearTimeout(this.#overlayTimer);
    this.#overlayTimer = setTimeout(
      () => {
        this.overlayVisible = false;
        this.wheelMode = "volume";
      },
      OVERLAY_TIMEOUT_MS
    );
  }
  #changeSetting(name, item) {
    switch (name) {
      // Page-owned settings: change them here and tell the page, which saves them.
      case "skin":
        this.skin = this.skin === "photo" ? "drawn" : "photo";
        return this.onSettingChange?.("skin", this.skin);
      case "caseColor":
        this.caseColor = cycle(CASE_COLORS, this.caseColor);
        return this.onSettingChange?.("caseColor", this.caseColor);
      case "device":
        if (!this.devices || item.check) return;
        this.devices = this.devices.map((device) => ({ ...device, current: device.id === item.deviceId }));
        return this.onSettingChange?.("device", item.deviceId);
      case "sort":
        if (!this.sortSettings) return;
        this.sortSettings = {
          ...this.sortSettings,
          [item.sortKey]: !this.sortSettings[item.sortKey]
        };
        return this.onSettingChange?.("sort", { ...this.sortSettings });
      case "shuffle":
        return this.playback?.setShuffle(!this.player.shuffle);
      case "repeat":
        return this.playback?.setRepeatMode(cycle(REPEAT_ORDER, this.player.repeat));
      case "backlight":
        this.settings.backlight = cycle(BACKLIGHT_OPTIONS.map((option) => option.value), this.settings.backlight);
        this.wake();
        break;
      case "clicker":
        this.settings.clicker = !this.settings.clicker;
        break;
    }
    saveSettings(this.settings);
  }
  #resetSettings() {
    Object.assign(this.settings, DEFAULT_SETTINGS);
    saveSettings(this.settings);
    this.playback?.setShuffle(false);
    this.playback?.setRepeatMode("none");
    this.wake();
    this.menu();
  }
}
var root$6 = /* @__PURE__ */ from_html(`<span class="value svelte-qwlhhh"> </span>`);
var root_1$4 = /* @__PURE__ */ from_svg(`<svg class="check svelte-qwlhhh" viewBox="0 0 10 10" aria-label="Selected"><path d="M1.5 5.5 L4 8 L8.5 2"></path></svg>`);
var root_2$2 = /* @__PURE__ */ from_svg(`<svg class="chevron svelte-qwlhhh" viewBox="0 0 6 10" aria-hidden="true"><path d="M1 1 L5 5 L1 9"></path></svg>`);
var root_3$1 = /* @__PURE__ */ from_html(`<li role="option"><span class="label svelte-qwlhhh"> </span> <!> <!> <!></li>`);
var root_4$1 = /* @__PURE__ */ from_html(`<div class="scrollbar svelte-qwlhhh" aria-hidden="true"><div class="thumb svelte-qwlhhh"></div></div>`);
var root_5$1 = /* @__PURE__ */ from_html(`<ul role="listbox" aria-label="Menu"></ul> <!>`, 1);
const $$css$6 = {
  hash: "svelte-qwlhhh",
  code: ".menu.svelte-qwlhhh {list-style:none;margin:0.4cqw 0 0;padding:0;}.menu.scrollable.svelte-qwlhhh {margin-right:3cqw;}li.svelte-qwlhhh {display:flex;align-items:center;gap:1.5cqw;height:var(--row-height);\n    /* The highlight stops short of the bezel, as on the real LCD. */margin:0 1.3cqw;padding:0 1.1cqw;white-space:nowrap;}li.selected.svelte-qwlhhh {color:var(--paper);background:var(--highlight);transition:color 0.35s ease;}li.disabled.svelte-qwlhhh {color:var(--ink-soft);}.label.svelte-qwlhhh {flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;}.value.svelte-qwlhhh {flex:none;}.chevron.svelte-qwlhhh {flex:none;width:1.9cqw;height:3.2cqw;fill:none;stroke:currentColor;stroke-width:1.6;}.check.svelte-qwlhhh {flex:none;width:3.2cqw;height:3.2cqw;fill:none;stroke:currentColor;stroke-width:1.8;}.scrollbar.svelte-qwlhhh {position:absolute;top:0.4cqw;right:0.6cqw;width:2cqw;height:calc(var(--row-height) * 6);border:0.3cqw solid var(--ink-soft);background:transparent;}.thumb.svelte-qwlhhh {position:absolute;left:0;right:0;background:var(--ink-soft);}"
};
function MenuList($$anchor, $$props) {
  push($$props, true);
  append_styles$1($$anchor, $$css$6);
  let rows = /* @__PURE__ */ user_derived(() => $$props.items.slice($$props.firstVisible, $$props.firstVisible + VISIBLE_ROWS));
  let scrollable = /* @__PURE__ */ user_derived(() => $$props.items.length > VISIBLE_ROWS);
  let thumbHeight = /* @__PURE__ */ user_derived(() => Math.max(10, VISIBLE_ROWS / $$props.items.length * 100));
  let thumbTop = /* @__PURE__ */ user_derived(() => $$props.items.length > VISIBLE_ROWS ? $$props.firstVisible / ($$props.items.length - VISIBLE_ROWS) * (100 - get(thumbHeight)) : 0);
  var fragment = root_5$1();
  var ul = first_child(fragment);
  let classes;
  each(ul, 23, () => get(rows), (item) => item.key, ($$anchor2, item, offset) => {
    const index2 = /* @__PURE__ */ user_derived(() => $$props.firstVisible + get(offset));
    var li = root_3$1();
    let classes_1;
    var span = child(li);
    var text = only_child(span, true);
    var node = sibling(span, 2);
    {
      var consequent = ($$anchor3) => {
        var span_1 = root$6();
        var text_1 = only_child(span_1, true);
        template_effect(() => set_text(text_1, get(item).value));
        append($$anchor3, span_1);
      };
      if_block(node, ($$render) => {
        if (get(item).value) $$render(consequent);
      });
    }
    var node_1 = sibling(node, 2);
    {
      var consequent_1 = ($$anchor3) => {
        var svg = root_1$4();
        append($$anchor3, svg);
      };
      if_block(node_1, ($$render) => {
        if (get(item).check) $$render(consequent_1);
      });
    }
    var node_2 = sibling(node_1, 2);
    {
      var consequent_2 = ($$anchor3) => {
        var svg_1 = root_2$2();
        append($$anchor3, svg_1);
      };
      if_block(node_2, ($$render) => {
        if (get(item).chevron) $$render(consequent_2);
      });
    }
    template_effect(() => {
      set_attribute(li, "id", `row-${get(index2)}`);
      set_attribute(li, "aria-selected", get(index2) === $$props.selectedIndex);
      classes_1 = set_class(li, 1, "svelte-qwlhhh", null, classes_1, {
        selected: get(index2) === $$props.selectedIndex,
        disabled: get(item).action === "none"
      });
      set_text(text, get(item).label);
    });
    append($$anchor2, li);
  });
  var node_3 = sibling(ul, 2);
  {
    var consequent_3 = ($$anchor2) => {
      var div = root_4$1();
      var div_1 = child(div);
      let styles;
      template_effect(() => styles = set_style(div_1, "", styles, {
        top: `${get(thumbTop) ?? ""}%`,
        height: `${get(thumbHeight) ?? ""}%`
      }));
      append($$anchor2, div);
    };
    if_block(node_3, ($$render) => {
      if (get(scrollable)) $$render(consequent_3);
    });
  }
  template_effect(() => classes = set_class(ul, 1, "menu svelte-qwlhhh", null, classes, { scrollable: get(scrollable) }));
  append($$anchor, fragment);
  pop();
}
function formatTime(seconds) {
  const total = Number.isFinite(seconds) ? Math.max(0, Math.floor(seconds)) : 0;
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
}
var root$5 = /* @__PURE__ */ from_html(`<p class="volume hint svelte-1b7bd5u" role="status">Use the volume buttons</p>`);
var root_1$3 = /* @__PURE__ */ from_html(`<div class="volume svelte-1b7bd5u" aria-label="Volume"><svg class="speaker svelte-1b7bd5u" viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3.5h2l3-2.5v8l-3-2.5h-2z"></path></svg> <div class="bar svelte-1b7bd5u"><div class="fill svelte-1b7bd5u"></div></div> <svg class="speaker svelte-1b7bd5u" viewBox="0 0 14 10" aria-hidden="true"><path d="M1 3.5h2l3-2.5v8l-3-2.5h-2z"></path><path class="wave svelte-1b7bd5u" d="M8 3a3 3 0 0 1 0 4M10 1.5a5 5 0 0 1 0 7"></path></svg></div>`);
var root_2$1 = /* @__PURE__ */ from_html(`<p class="volume hint svelte-1b7bd5u" role="status">Buffering…</p>`);
var root_3 = /* @__PURE__ */ from_html(`<div class="marker svelte-1b7bd5u"></div>`);
var root_4 = /* @__PURE__ */ from_html(`<span>Live</span>`);
var root_5 = /* @__PURE__ */ from_html(`<span> </span>`);
var root_6 = /* @__PURE__ */ from_html(`<div class="progress svelte-1b7bd5u" aria-label="Playback progress"><div><div class="fill svelte-1b7bd5u"></div> <!></div> <div class="times svelte-1b7bd5u"><span> </span> <!></div></div>`);
var root_7 = /* @__PURE__ */ from_html(`<p class="position svelte-1b7bd5u"> </p> <div class="info svelte-1b7bd5u"><p class="song svelte-1b7bd5u"> </p> <p class="detail svelte-1b7bd5u"> </p> <p class="detail svelte-1b7bd5u"> </p></div> <!>`, 1);
var root_8 = /* @__PURE__ */ from_html(`<p class="empty svelte-1b7bd5u">No song</p>`);
var root_9 = /* @__PURE__ */ from_html(`<div class="now-playing svelte-1b7bd5u"><!></div>`);
const $$css$5 = {
  hash: "svelte-1b7bd5u",
  code: ".now-playing.svelte-1b7bd5u {position:absolute;inset:0;padding:1.6cqw 2.6cqw 0;}p.svelte-1b7bd5u {margin:0;}.position.svelte-1b7bd5u {font-size:3.4cqw;}.info.svelte-1b7bd5u {margin-top:3cqw;text-align:center;display:grid;gap:2.2cqw;}.info.svelte-1b7bd5u p:where(.svelte-1b7bd5u) {white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}.song.svelte-1b7bd5u {font-size:4.5cqw;}.hint.svelte-1b7bd5u {font-size:3.4cqw;text-align:center;}.detail.svelte-1b7bd5u {font-size:3.7cqw;}.progress.svelte-1b7bd5u, .volume.svelte-1b7bd5u {position:absolute;left:3.4cqw;right:3.4cqw;bottom:3.2cqw;}.bar.svelte-1b7bd5u {position:relative;height:2.6cqw;border:0.35cqw solid var(--ink);\n    /* Empty part: the bare LCD shows through, lit or not. */background:transparent;}.fill.svelte-1b7bd5u {height:100%;background:var(--ink);}\n  /* In scrub mode only the diamond marks the position, on a rounded track. */.bar.scrubbing.svelte-1b7bd5u {border-radius:999px;}.bar.scrubbing.svelte-1b7bd5u .fill:where(.svelte-1b7bd5u) {visibility:hidden;}.marker.svelte-1b7bd5u {position:absolute;top:50%;width:2.6cqw;height:2.6cqw;background:var(--ink);transform:translate(-50%, -50%) rotate(45deg);}.times.svelte-1b7bd5u {display:flex;justify-content:space-between;margin-top:1.2cqw;font-size:3.2cqw;}.volume.svelte-1b7bd5u {display:flex;align-items:center;gap:1.6cqw;bottom:5.6cqw;}.volume.svelte-1b7bd5u .bar:where(.svelte-1b7bd5u) {flex:1;}\n  /* Text in place of the bar (iOS volume hint, Buffering…): centered like the song info. */.volume.hint.svelte-1b7bd5u {justify-content:center;}.speaker.svelte-1b7bd5u {height:3cqw;fill:var(--ink);}.speaker.svelte-1b7bd5u .wave:where(.svelte-1b7bd5u) {fill:none;stroke:var(--ink);stroke-width:1.1;}.empty.svelte-1b7bd5u {margin-top:12cqw;text-align:center;}"
};
function NowPlaying($$anchor, $$props) {
  push($$props, true);
  append_styles$1($$anchor, $$css$5);
  let song = /* @__PURE__ */ user_derived(() => $$props.model.nowPlayingSong ?? $$props.model.outsideSong);
  let outside = /* @__PURE__ */ user_derived(() => !$$props.model.nowPlayingSong && Boolean($$props.model.outsideSong));
  let player = /* @__PURE__ */ user_derived(() => $$props.model.player);
  let live = /* @__PURE__ */ user_derived(() => get(player).live && !get(outside));
  let progress = /* @__PURE__ */ user_derived(() => get(live) ? 1 : get(player).duration > 0 ? Math.min(1, get(player).time / get(player).duration) : 0);
  let showVolume = /* @__PURE__ */ user_derived(() => $$props.model.overlayVisible && $$props.model.wheelMode === "volume");
  let scrubbing = /* @__PURE__ */ user_derived(() => $$props.model.overlayVisible && $$props.model.wheelMode === "scrub");
  var div = root_9();
  var node = child(div);
  {
    var consequent_5 = ($$anchor2) => {
      var fragment = root_7();
      var p = first_child(fragment);
      var text = only_child(p, true);
      var div_1 = sibling(p, 2);
      var p_1 = child(div_1);
      var text_1 = only_child(p_1, true);
      var p_2 = sibling(p_1, 2);
      var text_2 = only_child(p_2, true);
      var p_3 = sibling(p_2, 2);
      var text_3 = only_child(p_3, true);
      var node_1 = sibling(div_1, 2);
      {
        var consequent = ($$anchor3) => {
          var p_4 = root$5();
          append($$anchor3, p_4);
        };
        var consequent_1 = ($$anchor3) => {
          var div_2 = root_1$3();
          var div_3 = sibling(child(div_2), 2);
          var div_4 = child(div_3);
          let styles;
          template_effect(() => styles = set_style(div_4, "", styles, { width: `${get(player).volume * 100}%` }));
          append($$anchor3, div_2);
        };
        var consequent_2 = ($$anchor3) => {
          var p_5 = root_2$1();
          append($$anchor3, p_5);
        };
        var alternate_1 = ($$anchor3) => {
          var div_5 = root_6();
          var div_6 = child(div_5);
          let classes;
          var div_7 = child(div_6);
          let styles_1;
          var node_2 = sibling(div_7, 2);
          {
            var consequent_3 = ($$anchor4) => {
              var div_8 = root_3();
              let styles_2;
              template_effect(() => styles_2 = set_style(div_8, "", styles_2, { left: `${get(progress) * 100}%` }));
              append($$anchor4, div_8);
            };
            if_block(node_2, ($$render) => {
              if (get(scrubbing)) $$render(consequent_3);
            });
          }
          var div_9 = sibling(div_6, 2);
          var span = child(div_9);
          var text_4 = only_child(span, true);
          var node_3 = sibling(span, 2);
          {
            var consequent_4 = ($$anchor4) => {
              var span_1 = root_4();
              append($$anchor4, span_1);
            };
            var alternate = ($$anchor4) => {
              var span_2 = root_5();
              var text_5 = only_child(span_2);
              template_effect(($0) => set_text(text_5, `-${$0 ?? ""}`), [
                () => formatTime(get(player).duration - get(player).time)
              ]);
              append($$anchor4, span_2);
            };
            if_block(node_3, ($$render) => {
              if (get(live)) $$render(consequent_4);
              else $$render(alternate, -1);
            });
          }
          template_effect(
            ($0) => {
              classes = set_class(div_6, 1, "bar svelte-1b7bd5u", null, classes, { scrubbing: get(scrubbing) });
              styles_1 = set_style(div_7, "", styles_1, { width: `${get(progress) * 100}%` });
              set_text(text_4, $0);
            },
            [() => formatTime(get(player).time)]
          );
          append($$anchor3, div_5);
        };
        if_block(node_1, ($$render) => {
          if (get(showVolume) && get(player).volumeFixed) $$render(consequent);
          else if (get(showVolume)) $$render(consequent_1, 1);
          else if (get(player).buffering) $$render(consequent_2, 2);
          else $$render(alternate_1, -1);
        });
      }
      template_effect(() => {
        set_text(text, get(outside) ? "Outside your playlists" : `${get(player).index + 1} of ${$$props.model.playingQueue.length}`);
        set_text(text_1, get(song).name);
        set_text(text_2, get(song).artistName);
        set_text(text_3, get(song).albumName);
      });
      append($$anchor2, fragment);
    };
    var alternate_2 = ($$anchor2) => {
      var p_6 = root_8();
      append($$anchor2, p_6);
    };
    if_block(node, ($$render) => {
      if (get(song)) $$render(consequent_5);
      else $$render(alternate_2, -1);
    });
  }
  append($$anchor, div);
  pop();
}
var root$4 = /* @__PURE__ */ from_html(`<div class="svelte-1pch8ix"><dt> </dt><dd class="svelte-1pch8ix"> </dd></div>`);
var root_1$2 = /* @__PURE__ */ from_html(`<div class="about svelte-1pch8ix"><p class="name svelte-1pch8ix">Kotty Player</p> <p class="by svelte-1pch8ix">By Garrapato</p> <dl class="svelte-1pch8ix"></dl></div>`);
const $$css$4 = {
  hash: "svelte-1pch8ix",
  code: ".about.svelte-1pch8ix {padding:2cqw 3cqw 0;}.name.svelte-1pch8ix {margin:0;text-align:center;font-size:4.6cqw;}.by.svelte-1pch8ix {margin:0.6cqw 0 2.4cqw;text-align:center;font-size:3.2cqw;}dl.svelte-1pch8ix {margin:0;display:grid;gap:1.6cqw;font-size:3.8cqw;}dl.svelte-1pch8ix div:where(.svelte-1pch8ix) {display:flex;justify-content:space-between;}dd.svelte-1pch8ix {margin:0;}"
};
function About($$anchor, $$props) {
  push($$props, true);
  append_styles$1($$anchor, $$css$4);
  let stats = prop($$props, "stats", 3, null), version = prop($$props, "version", 3, null);
  const count = (value) => Number(value).toLocaleString("en-US");
  let rows = /* @__PURE__ */ user_derived(() => [
    ...stats() ? [
      ["Stations", count(stats().stations)],
      ["Countries", count(stats().countries)],
      ["Languages", count(stats().languages)]
    ] : [],
    ...version() ? [["Version", version()]] : []
  ]);
  var div = root_1$2();
  var dl = sibling(child(div), 4);
  each(dl, 21, () => get(rows), index, ($$anchor2, $$item) => {
    var $$array = /* @__PURE__ */ user_derived(() => to_array(get($$item), 2));
    let label = () => get($$array)[0];
    let value = () => get($$array)[1];
    var div_1 = root$4();
    var dt = child(div_1);
    var text = only_child(dt, true);
    var dd = sibling(dt);
    var text_1 = only_child(dd, true);
    template_effect(() => {
      set_text(text, label());
      set_text(text_1, value());
    });
    append($$anchor2, div_1);
  });
  append($$anchor, div);
  pop();
}
const linear = (x) => x;
function fade(node, { delay = 0, duration = 400, easing = linear } = {}) {
  const o = +getComputedStyle(node).opacity;
  return {
    delay,
    duration,
    easing,
    css: (t) => `opacity: ${t * o}`
  };
}
var root$3 = /* @__PURE__ */ from_html(`<div class="logo custom svelte-tlkseo" role="img" aria-label="Logo"></div>`);
var root_1$1 = /* @__PURE__ */ from_svg(`<svg class="logo svelte-tlkseo" viewBox="7.91 6.92 347.6 348" aria-hidden="true"><path fill-rule="evenodd" d="M181.51,354.92c96.1,0,174-77.9,174-174S277.61,6.92,181.51,6.92c-92,0-167.3,71.4-173.6,161.8v24.4C14.21,283.52,89.51,354.92,181.51,354.92ZM255.61,126.22c33.3-7.5,65,6.8,70.6,32,5.8,25.2-16.7,51.8-50,59.3s-65-6.8-70.6-32C199.91,160.32,222.21,133.82,255.61,126.22ZM110.61,126.22c33.2,7.5,55.7,34.1,50,59.3-5.7,25.2-37.3,39.6-70.6,32-33.3-7.5-55.7-34.1-50-59.3C45.61,133.02,77.21,118.72,110.61,126.22Z"></path></svg>`);
var root_2 = /* @__PURE__ */ from_html(`<div class="boot svelte-tlkseo"><!></div>`);
const $$css$3 = {
  hash: "svelte-tlkseo",
  code: ".boot.svelte-tlkseo {position:absolute;inset:0;z-index:2;display:grid;place-items:center;\n    /* Same lit LCD background as the parent, so it fully covers the menu. */background:inherit;box-shadow:inherit;}\n  /* The logo uses the highlight gray (#3C3B3B) rather than the text ink. */.logo.svelte-tlkseo {width:24cqw;height:24cqw;fill:var(--highlight);}.custom.svelte-tlkseo {background:var(--highlight);-webkit-mask:var(--logo) center / contain no-repeat;mask:var(--logo) center / contain no-repeat;}"
};
function Boot($$anchor, $$props) {
  append_styles$1($$anchor, $$css$3);
  let logo = prop($$props, "logo", 3, null);
  var div = root_2();
  var node = child(div);
  {
    var consequent = ($$anchor2) => {
      var div_1 = root$3();
      let styles;
      template_effect(($0) => styles = set_style(div_1, "", styles, { "--logo": $0 }), [() => `url(${JSON.stringify(String(logo())) ?? ""})`]);
      append($$anchor2, div_1);
    };
    var alternate = ($$anchor2) => {
      var svg = root_1$1();
      append($$anchor2, svg);
    };
    if_block(node, ($$render) => {
      if (logo()) $$render(consequent);
      else $$render(alternate, -1);
    });
  }
  transition(2, div, () => fade, () => ({ duration: 350 }));
  append($$anchor, div);
}
var root$2 = /* @__PURE__ */ from_html(`<div><!> <div class="content svelte-1ctcf7s"><!></div> <!></div>`);
const $$css$2 = {
  hash: "svelte-1ctcf7s",
  code: ".lcd.svelte-1ctcf7s {\n    /* Dark like the real LCD's text and icons; same in both skins. */--ink: #2a2a2d;--ink-soft: #6c6c70; /* disabled rows: lighter than --ink */--highlight: #3c3b3b; /* background of the selected menu row */\n    /* Mid tone of the LCD background. The highlighted text uses it, so it\n       looks like the bare LCD showing through, lit or not. */--paper: #aeb3a5;--row-height: 7.15cqw;position:relative;height:100%;overflow:hidden;border-radius:var(--lcd-radius, 0.8cqw);color:var(--ink);font-family:'ChicagoFLF', 'Chicago', 'Charcoal', 'Geneva', 'Helvetica Neue', Arial, sans-serif;\n    /* Bold for the fallback fonts; ChicagoFLF has a single (already heavy)\n       weight, so no synthetic bold is drawn on top of it. */font-weight:700;font-synthesis:none;font-size:4.3cqw;\n    /* Room for descenders (g, j, p, y): elements with overflow: hidden clip\n       anything outside the line box, and ChicagoFLF descends below 1em. */line-height:1.3;\n    /* Unlit: the grey-green of a passive LCD. */background:linear-gradient(#b4b8ab, #a9ae9f);\n    /* Recessed under the bezel: the edges fall into shadow. */box-shadow:inset 0 0.9cqw 1.4cqw rgb(0 0 0 / 0.38),\n      inset 0 0 2.6cqw rgb(0 0 0 / 0.32);transition:background 0.35s ease;contain:paint;isolation:isolate;}\n  /* Backlight on: the bluish glow. */.lcd.lit.svelte-1ctcf7s {--paper: #d3ddf5;background:radial-gradient(130% 90% at 50% 0%, rgb(255 255 255 / 0.55), transparent 60%),\n      linear-gradient(#c2cee9, #d3ddf5 60%, #dbe4fa);}.content.svelte-1ctcf7s {position:absolute;inset:8.4cqw 0 0 0;}"
};
function Screen($$anchor, $$props) {
  push($$props, true);
  append_styles$1($$anchor, $$css$2);
  var div = root$2();
  let classes;
  var node = child(div);
  StatusBar(node, {
    get title() {
      return $$props.model.screen.title;
    },
    get isPlaying() {
      return $$props.model.player.isPlaying;
    },
    get hasLoadedItem() {
      return $$props.model.hasPlayback;
    }
  });
  var div_1 = sibling(node, 2);
  var node_1 = child(div_1);
  {
    var consequent = ($$anchor2) => {
      NowPlaying($$anchor2, {
        get model() {
          return $$props.model;
        }
      });
    };
    var consequent_1 = ($$anchor2) => {
      About($$anchor2, {
        get stats() {
          return $$props.model.radioStats;
        },
        get version() {
          return $$props.model.version;
        }
      });
    };
    var alternate = ($$anchor2) => {
      MenuList($$anchor2, {
        get items() {
          return $$props.model.screen.items;
        },
        get selectedIndex() {
          return $$props.model.selectedIndex;
        },
        get firstVisible() {
          return $$props.model.firstVisible;
        }
      });
    };
    if_block(node_1, ($$render) => {
      if ($$props.model.screen.kind === "now-playing") $$render(consequent);
      else if ($$props.model.screen.kind === "about") $$render(consequent_1, 1);
      else $$render(alternate, -1);
    });
  }
  var node_2 = sibling(div_1, 2);
  {
    var consequent_2 = ($$anchor2) => {
      Boot($$anchor2, {
        get logo() {
          return $$props.model.bootLogo;
        }
      });
    };
    if_block(node_2, ($$render) => {
      if ($$props.model.booting) $$render(consequent_2);
    });
  }
  template_effect(() => classes = set_class(div, 1, "lcd svelte-1ctcf7s", null, classes, { lit: $$props.model.backlightOn || $$props.model.booting }));
  append($$anchor, div);
  pop();
}
var root$1 = /* @__PURE__ */ from_html(`<span class="separator svelte-8i9p91"></span>`);
var root_1 = /* @__PURE__ */ from_html(`<div role="presentation"><div class="ring svelte-8i9p91"><!> <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path id="menu-arc" d="M14 43.2 A36 36 0 0 1 86 43.2" fill="none"></path><text><textPath href="#menu-arc" startOffset="50%" text-anchor="middle">menu</textPath></text></svg> <svg viewBox="0 0 20 10" aria-hidden="true"><rect x="1" y="1" width="1.8" height="8"></rect><path d="M10 1v8L3 5zM18 1v8l-7-4z"></path></svg> <svg viewBox="0 0 20 10" aria-hidden="true"><path d="M2 1v8l7-4zM10 1v8l7-4z"></path><rect x="17.2" y="1" width="1.8" height="8"></rect></svg> <svg viewBox="0 0 20 10" aria-hidden="true"><path d="M2 1v8l7-4z"></path><rect x="11" y="1" width="2.4" height="8"></rect><rect x="15.4" y="1" width="2.4" height="8"></rect></svg></div> <div class="disc svelte-8i9p91"></div> <div></div></div> <div class="sr-only svelte-8i9p91"><button type="button">Menu</button> <button type="button">Previous</button> <button type="button">Play/Pause</button> <button type="button">Next</button> <button type="button">Select</button></div>`, 1);
const $$css$1 = {
  hash: "svelte-8i9p91",
  code: `.wheel.svelte-8i9p91 {
    /* Engraved lines: outer edge, seams, disc edge and center button. */
    /* Colored cases override these three (Player.svelte). */--wheel-line: var(--case-line, #afafaf);position:absolute;
    /* Same box as the wheel in the photo: 1.8 % taller than wide, because
       the photo was stretched that much to reach the case proportions. */left:8.89cqw;top:72.09cqw;width:81.4cqw;height:82.89cqw;border-radius:50%;touch-action:none;cursor:pointer;}
  /* The ring is a very low torus (a flattened doughnut), as subtle as the real one. Its visible band runs from
     the disc edge (78.6% of the radius) to the outer edge (100%); "closest-side"
     makes 100% the outer radius. Only this band is seen: the disc covers the rest. */.ring.svelte-8i9p91 {position:absolute;inset:0;border-radius:50%;background:/* Cross-section: both slopes fall into shade, the crest catches light. */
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
      var(--plastic);box-shadow:inset 0 0 0 0.35cqw var(--wheel-line),
      0 0.4cqw 0.8cqw rgb(0 0 0 / 0.12);}
  /* Specular reflections: thin bright arcs on the crest, strongest at the
     sides, faint at the top. Drawn under the seams and labels. */.ring.svelte-8i9p91::before {content:'';position:absolute;inset:0;border-radius:50%;pointer-events:none;background:conic-gradient(
      rgb(255 255 255 / 0.07) 0deg,
      transparent 35deg,
      rgb(255 255 255 / 0.2) 80deg 100deg,
      transparent 145deg 215deg,
      rgb(255 255 255 / 0.2) 260deg 280deg,
      transparent 325deg,
      rgb(255 255 255 / 0.07) 360deg);--band: radial-gradient(ellipse closest-side, transparent 86.2%, #000 89%, #000 90.8%, transparent 94%);-webkit-mask:var(--band);mask:var(--band);}
  /* The four seams between ring buttons, drawn from the disc edge outwards. */.separator.svelte-8i9p91 {position:absolute;left:50%;top:50%;width:50%;height:0.3cqw;margin-top:-0.15cqw;transform-origin:0 50%;background:linear-gradient(90deg, transparent 75%, var(--wheel-line) 76%, var(--wheel-line) 99%, transparent);}.label.svelte-8i9p91 {position:absolute;color:var(--case-label, #7a7a7a);fill:var(--case-label, #7a7a7a);transition:color 0.1s, fill 0.1s;}.label.pressed.svelte-8i9p91 {color:var(--case-label-pressed, #4f4f4f);fill:var(--case-label-pressed, #4f4f4f);}.menu.svelte-8i9p91 {inset:0;width:100%;height:100%;overflow:visible;pointer-events:none;
    /* Sizes in viewBox units (4.9 ≈ 4cqw on the 81.4cqw wheel). */font:700 4.9px 'Helvetica Neue', Helvetica, Arial, sans-serif;letter-spacing:0.12px;}.previous.svelte-8i9p91, .next.svelte-8i9p91, .play.svelte-8i9p91 {width:5.6cqw;height:2.8cqw;}
  /* Icons centered across the ring band: it is 10.7% of the wheel, 8.71cqw
     across (81.4cqw wide) and 8.87cqw down (82.89cqw tall), so its middle is
     4.36cqw from the sides and 4.44cqw from the bottom. */.previous.svelte-8i9p91 {left:1.56cqw;top:50%;transform:translateY(-50%);}.next.svelte-8i9p91 {right:1.56cqw;top:50%;transform:translateY(-50%);}.play.svelte-8i9p91 {bottom:3.04cqw;left:50%;transform:translateX(-50%);}.disc.svelte-8i9p91 {position:absolute;inset:10.7%;border-radius:50%;background:radial-gradient(circle at 50% 35%, var(--plastic-light), var(--plastic) 60%, var(--plastic-dark));box-shadow:0 0 0 0.35cqw var(--wheel-line);}.center.svelte-8i9p91 {position:absolute;inset:36.17%;border-radius:50%;
    /* Flush with the touch disc: no fill of its own (the disc's shading shows
       through), only the engraved outline and a hairline of shade in the gap. */background:transparent;box-shadow:0 0 0 0.35cqw var(--wheel-line),
      inset 0 0.15cqw 0.3cqw rgb(0 0 0 / 0.06);transition:background 0.1s, box-shadow 0.1s;}
  /* Pressed: it sinks slightly, shaded from the top edge. */.center.pressed.svelte-8i9p91 {background:rgb(0 0 0 / 0.03);box-shadow:0 0 0 0.35cqw var(--wheel-line),
      inset 0 0.4cqw 0.8cqw rgb(0 0 0 / 0.12);}

  /* Photo skin: the wheel in the image is the visible one. This layer only
     takes input (measured: 82.42 wide, centered at 49.70 / 110.69), and the
     center button darkens slightly while pressed. */.wheel.photo.svelte-8i9p91 .ring:where(.svelte-8i9p91), .wheel.photo.svelte-8i9p91 .disc:where(.svelte-8i9p91), .wheel.photo.svelte-8i9p91 .center:where(.svelte-8i9p91) {background:none;box-shadow:none;filter:none;}.wheel.photo.svelte-8i9p91 .ring:where(.svelte-8i9p91)::before, .wheel.photo.svelte-8i9p91 .separator:where(.svelte-8i9p91), .wheel.photo.svelte-8i9p91 .label:where(.svelte-8i9p91) {display:none;}
    /* In the image the center button sits 6.6 px above and 1 px left of the
     wheel's center (of 844 px), so its pressed shade is nudged to match. */.wheel.photo.svelte-8i9p91 .center:where(.svelte-8i9p91) {inset:36.17%;transform:translate(-0.12cqw, -0.78cqw);}.wheel.photo.svelte-8i9p91 .center.pressed:where(.svelte-8i9p91) {background:rgb(0 0 0 / 0.07);}.sr-only.svelte-8i9p91 {position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap;}`
};
function ClickWheel($$anchor, $$props) {
  push($$props, true);
  append_styles$1($$anchor, $$css$1);
  let photo = prop($$props, "photo", 3, false);
  const RADII = {
    // Both skins share the photo's wheel geometry.
    drawn: { center: 0.277, ring: 0.786 },
    photo: { center: 0.277, ring: 0.786 }
  };
  let radii = /* @__PURE__ */ user_derived(() => photo() ? RADII.photo : RADII.drawn);
  const STEP_DEGREES = 15;
  const ROTATION_THRESHOLD = 10;
  const HOLD_MS = 500;
  let pressed = /* @__PURE__ */ state(
    null
    // part drawn as pressed: 'center' | button name
  );
  let gesture = null;
  const BUTTON_ACTIONS = {
    menu: () => $$props.model.menu(),
    next: () => $$props.model.next(),
    play: () => $$props.model.playPause(),
    previous: () => $$props.model.previous()
  };
  function polar(event2, element) {
    const box = element.getBoundingClientRect();
    const dx = event2.clientX - (box.left + box.width / 2);
    const dy = event2.clientY - (box.top + box.height / 2);
    return {
      angle: Math.atan2(dy, dx) * 180 / Math.PI,
      radius: Math.hypot(dx / (box.width / 2), dy / (box.height / 2))
    };
  }
  function buttonAt(angle) {
    if (angle >= -135 && angle < -45) return "menu";
    if (angle >= -45 && angle < 45) return "next";
    if (angle >= 45 && angle < 135) return "play";
    return "previous";
  }
  function onpointerdown(event2) {
    if (event2.button !== 0) return;
    const element = event2.currentTarget;
    element.setPointerCapture(event2.pointerId);
    element.closest(".frame")?.focus({ preventScroll: true });
    const { angle, radius } = polar(event2, element);
    if (radius > 1) return;
    const part = radius < get(radii).center ? "center" : radius > get(radii).ring ? buttonAt(angle) : "disc";
    gesture = {
      part,
      lastAngle: angle,
      rotated: 0,
      remainder: 0,
      rotating: false,
      holding: false,
      timer: 0
    };
    if (part !== "disc") set(pressed, part, true);
    if (part === "next" || part === "previous") {
      gesture.timer = setTimeout(
        () => {
          gesture.holding = true;
          $$props.model.startSeeking(part === "next" ? 1 : -1);
        },
        HOLD_MS
      );
    }
  }
  function onpointermove(event2) {
    if (!gesture || gesture.part === "center" || gesture.holding) return;
    const { angle } = polar(event2, event2.currentTarget);
    let delta = angle - gesture.lastAngle;
    if (delta > 180) delta -= 360;
    if (delta < -180) delta += 360;
    gesture.lastAngle = angle;
    gesture.rotated += delta;
    if (!gesture.rotating && Math.abs(gesture.rotated) > ROTATION_THRESHOLD) {
      gesture.rotating = true;
      clearTimeout(gesture.timer);
      set(pressed, null);
    }
    if (!gesture.rotating) return;
    gesture.remainder += delta;
    const steps = Math.trunc(gesture.remainder / STEP_DEGREES);
    if (steps) {
      gesture.remainder -= steps * STEP_DEGREES;
      $$props.model.scroll(steps);
    }
  }
  function onpointerup() {
    if (!gesture) return;
    clearTimeout(gesture.timer);
    if (gesture.holding) $$props.model.stopSeeking();
    else if (!gesture.rotating) {
      if (gesture.part === "center") $$props.model.select();
      else BUTTON_ACTIONS[gesture.part]?.();
    }
    gesture = null;
    set(pressed, null);
  }
  function onpointercancel() {
    if (gesture?.holding) $$props.model.stopSeeking();
    clearTimeout(gesture?.timer);
    gesture = null;
    set(pressed, null);
  }
  var fragment = root_1();
  var div = first_child(fragment);
  let classes;
  var div_1 = child(div);
  var node = child(div_1);
  each(node, 16, () => [45, 135, 225, 315], index, ($$anchor2, angle) => {
    var span = root$1();
    let styles;
    template_effect(() => styles = set_style(span, "", styles, { transform: `rotate(${angle ?? ""}deg)` }));
    append($$anchor2, span);
  });
  var svg = sibling(node, 2);
  let classes_1;
  var svg_1 = sibling(svg, 2);
  let classes_2;
  var svg_2 = sibling(svg_1, 2);
  let classes_3;
  var svg_3 = sibling(svg_2, 2);
  let classes_4;
  var div_2 = sibling(div_1, 4);
  let classes_5;
  var div_3 = sibling(div, 2);
  var button = child(div_3);
  var button_1 = sibling(button, 2);
  var button_2 = sibling(button_1, 2);
  var button_3 = sibling(button_2, 2);
  var button_4 = sibling(button_3, 2);
  template_effect(() => {
    classes = set_class(div, 1, "wheel svelte-8i9p91", null, classes, { photo: photo() });
    classes_1 = set_class(svg, 0, "label menu svelte-8i9p91", null, classes_1, { pressed: get(pressed) === "menu" });
    classes_2 = set_class(svg_1, 0, "label previous svelte-8i9p91", null, classes_2, { pressed: get(pressed) === "previous" });
    classes_3 = set_class(svg_2, 0, "label next svelte-8i9p91", null, classes_3, { pressed: get(pressed) === "next" });
    classes_4 = set_class(svg_3, 0, "label play svelte-8i9p91", null, classes_4, { pressed: get(pressed) === "play" });
    classes_5 = set_class(div_2, 1, "center svelte-8i9p91", null, classes_5, { pressed: get(pressed) === "center" });
  });
  delegated("pointerdown", div, onpointerdown);
  delegated("pointermove", div, onpointermove);
  delegated("pointerup", div, onpointerup);
  event("pointercancel", div, onpointercancel);
  delegated("click", button, () => $$props.model.menu());
  delegated("click", button_1, () => $$props.model.previous());
  delegated("click", button_2, () => $$props.model.playPause());
  delegated("click", button_3, () => $$props.model.next());
  delegated("click", button_4, () => $$props.model.select());
  append($$anchor, fragment);
  pop();
}
delegate(["pointerdown", "pointermove", "pointerup", "click"]);
const photoUrl = "data:image/webp;base64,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";
var root = /* @__PURE__ */ from_html(`<div class="frame svelte-159jkxn" role="application" aria-label="Kotty Player" aria-roledescription="Kotty Player" tabindex="0"><div><div class="bezel svelte-159jkxn"><!></div> <!></div></div>`);
const $$css = {
  hash: "svelte-159jkxn",
  code: `:host {display:block;width:var(--player-width, min(320px, calc(100vw - 32px)));}.frame.svelte-159jkxn {container-type:inline-size;width:100%;outline:none;user-select:none;-webkit-user-select:none;-webkit-tap-highlight-color:transparent;touch-action:manipulation;}.player.svelte-159jkxn {--case-shadow: 0 2cqw 6cqw rgb(0 0 0 / 0.45);
    /* Base tone of the white plastic (case and click wheel). Highlights and
       shades are mixed from it, so changing it here recolors everything. */--plastic: #e6e6e6;--plastic-light: color-mix(in srgb, var(--plastic), white 45%);--plastic-dark: color-mix(in srgb, var(--plastic), black 5%);
    /* Case color of the drawn skin (the same as the wheel). */--case: var(--plastic);--case-light: color-mix(in srgb, var(--case), white 45%);position:relative;width:100cqw;
    /* Same proportions as the photo (844 × 1393 px), so both skins match
       exactly; close to the 1st-generation front (61.8 × 102 mm). */aspect-ratio:844 / 1393;border-radius:9.8cqw / 9.98cqw; /* same corners as the photo */
    /* Polycarbonate front, without a drawn chrome edge. Nothing is drawn
       outside the box, so both skins take up exactly the same area. */background:radial-gradient(120% 60% at 50% 0%, var(--case-light) 0%, var(--case) 55%);
    /* Rounded edges: the rim catches light at the top and rolls into shade
       at the sides and bottom. Only inset shadows, so the size is unchanged. */box-shadow:inset 0 0.7cqw 0.9cqw rgb(255 255 255 / 0.6),
      inset 0 -1cqw 1.4cqw rgb(0 0 0 / 0.18),
      inset 0 0 2.2cqw rgb(0 0 0 / 0.13),
      inset 0 -1.5cqw 3cqw rgb(0 0 0 / 0.06),
      var(--case-shadow);-webkit-box-reflect:below 2cqw linear-gradient(transparent 72%, rgb(255 255 255 / 0.16));}
  /* Colored plastic: case and click wheel take the same color. The case is
     flat (no gradient or sheen); the wheel keeps a subtle relief, with its
     highlights and shades mixed lightly from the color. Its lines and labels
     are darker shades of it. */.player[data-case='red'].svelte-159jkxn    {--plastic: #d0545b;}.player[data-case='blue'].svelte-159jkxn   {--plastic: #4f86c6;}.player[data-case='orange'].svelte-159jkxn {--plastic: #f07d32;}.player[data-case='yellow'].svelte-159jkxn {--plastic: #f5c518;}.player[data-case='green'].svelte-159jkxn  {--plastic: #5bae6e;}.player[data-case='steel'].svelte-159jkxn  {--plastic: #71797e;}.player.svelte-159jkxn:not([data-case='white']) {--plastic-light: color-mix(in srgb, var(--plastic), white 10%);--plastic-dark: color-mix(in srgb, var(--plastic), black 6%);--case-light: var(--case);--case-line: color-mix(in srgb, var(--plastic), black 22%);--case-label: color-mix(in srgb, var(--plastic), black 45%);--case-label-pressed: color-mix(in srgb, var(--plastic), black 65%);}
  /* Photo skin ("realista"). The image is 844 × 1393 px and the device fills
     it, with transparent corners. It keeps the drawn skin's size (320 × 528 by
     default): the original 844 × 1338 render got a 30 px band of plain case
     between screen and wheel and a 1.8 % vertical stretch. Positions below are
     in % of the image width, measured on it; the live screen and an invisible
     wheel sit on top. */.player.photo.svelte-159jkxn {background:var(--photo) 0 0 / 100% 100% no-repeat;box-shadow:0 2cqw 6cqw rgb(0 0 0 / 0.35);}
  /* The image draws its own edge around the screen opening. */.player.photo.svelte-159jkxn .bezel:where(.svelte-159jkxn) {box-shadow:none;}
  /* iOS WebKit renders a reflected live screen poorly; skip the reflection there. */
  @supports (-webkit-touch-callout: none) {.player.svelte-159jkxn {-webkit-box-reflect:none;}
  }

  /* Screen window, the same in both skins: placed where the photo's LCD
     opening is (in % of the case width) and set straight into the case,
     without a frame. The drawn skin adds the thin dark edge that the photo
     shows around the opening. */.bezel.svelte-159jkxn {position:absolute;left:16.94cqw;top:9.53cqw;width:65.99cqw;height:52.24cqw;--lcd-radius: 1.9cqw;border-radius:var(--lcd-radius);box-shadow:0 0 0 0.15cqw rgb(0 0 0 / 0.55), 0 0.3cqw 0 rgb(255 255 255 / 0.8);}`
};
function Player($$anchor, $$props) {
  push($$props, true);
  append_styles$1($$anchor, $$css);
  const KEYS = {
    ArrowUp: (m) => m.scroll(-1),
    ArrowDown: (m) => m.scroll(1),
    PageUp: (m) => m.scroll(-VISIBLE_ROWS),
    PageDown: (m) => m.scroll(VISIBLE_ROWS),
    Home: (m) => m.scroll(-Infinity),
    End: (m) => m.scroll(Infinity),
    Enter: (m) => m.select(),
    Escape: (m) => m.menu(),
    Backspace: (m) => m.menu(),
    " ": (m) => m.playPause(),
    ArrowRight: (m) => m.next(),
    ArrowLeft: (m) => m.previous()
  };
  function onkeydown(event2) {
    const action = KEYS[event2.key];
    if (!action || event2.metaKey || event2.ctrlKey || event2.altKey) return;
    event2.preventDefault();
    action($$props.model);
  }
  const PIXELS_PER_STEP = 40;
  let wheelRemainder = 0;
  function onwheel(event2) {
    event2.preventDefault();
    wheelRemainder += event2.deltaY;
    const steps = Math.trunc(wheelRemainder / PIXELS_PER_STEP);
    if (steps) {
      wheelRemainder -= steps * PIXELS_PER_STEP;
      $$props.model.scroll(steps);
    }
  }
  function nonPassiveWheel(node) {
    node.addEventListener("wheel", onwheel, { passive: false });
    return () => node.removeEventListener("wheel", onwheel);
  }
  var div = root();
  var div_1 = child(div);
  let classes;
  let styles;
  var div_2 = child(div_1);
  var node_1 = child(div_2);
  Screen(node_1, {
    get model() {
      return $$props.model;
    }
  });
  var node_2 = sibling(div_2, 2);
  {
    let $0 = /* @__PURE__ */ user_derived(() => $$props.model.skin === "photo");
    ClickWheel(node_2, {
      get model() {
        return $$props.model;
      },
      get photo() {
        return get($0);
      }
    });
  }
  attach(div, () => nonPassiveWheel);
  template_effect(() => {
    classes = set_class(div_1, 1, "player svelte-159jkxn", null, classes, { photo: $$props.model.skin === "photo" });
    set_attribute(div_1, "data-case", $$props.model.caseColor);
    styles = set_style(div_1, "", styles, { "--photo": `url(${photoUrl})` });
  });
  delegated("keydown", div, onkeydown);
  append($$anchor, div);
  pop();
}
delegate(["keydown"]);
const fontUrl = "data:font/ttf;base64,AAEAAAAPAIAAAwBwRkZUTVmd7iAAAMUMAAAAHE9TLzI0LfwUAAABeAAAAGBjbWFwH+rdPAAADCAAABI2Y3Z0IAjWAV4AAB+AAAAAGGZwZ235x80cAAAeWAAAAOlnYXNw//8AAwAAxQQAAAAIZ2x5Zlwmp9sAACTAAACIvGhlYWQFEcEyAAAA/AAAADZoaGVhCuIIwwAAATQAAAAkaG10eM5YzXUAAAHYAAAKSGxvY2HUJvYyAAAfmAAABShtYXhwBT8ChAAAAVgAAAAgbmFtZWDp5MQAAK18AAAFNHBvc3QAzq8yAACysAAAElJwcmVwFwmwhwAAH0QAAAA7AAEAAAACGZpDsByNXw889QALA+gAAAAAz6Ox0QAAAADPo7HR/9X/NQbVA9wAAAAIAAIAAAAAAAAAAQAAA9z/OABZByn/1f/QBtUAAQAAAAAAAAAAAAAAAAAAApEAAQAAApMBQABQAUAAUAACAAAAAAAIAAACAAAAAAMAAgAEAqgB9AAFAAAAzADMAAABHgDMAMwAAAEeAGYCAAgCAgEGAwIAAAIABIAAAAMAAAAAAAAAAAAAAABDRyAgAMAAIP//A9z/OABZA9wAyyAAAAkAAAAAAkcC7gAAACAAAQH0AAAAAAAAAU0AAAFAAAAB9ACnAkcApwLtAEwCRwBUA0kAVANLAFQA+gBUAaIAVAGiAFQCaABFAkgAVAFNAFQCRwBUAU0AVAJJAFQCmwBUApsApwKbAFQCmgBQApsAVAKbAFQCmwBUApsAVAKZAFQCmwBUAU0AVAFNAFQB9AA6ApsAVAH0ADoCmQBUA5QAVAKbAFcCmwBhApsAYwKbAFQCRwBUAkcAVAKbAFQCmwBUAfQApwJHAAAC7gBUAkcAVAPoAFQC7gBUApsAVAKbAFQCmwBUApsAVAJFAFQB9AAAApsAVAKbAFQD6ABUApsAVAKbAFQCowBUAaEAVAKBAFwBoQBUAqYAhAKbAAABzAB7ApsAVAKbAFQCTABUApsAVAKZAFQB9ABUApsAVAKbAFQBTQBUAfcAAAKaAFQBTQBUA+gAVAKbAFQCmwBUApsAVAKbAFQB9ABUAkUAVAHxAFQCmwBUApsAVAPoAFQCmwBUApsAVAKjAFQBoQBUAaEApwGhAFQCnABUAWQAAAH0AK4CRwBUAu4AVAJHAFcDQgBPAaEApwJHAFQCBABXA0kAIgJUAFMDPwAxAkcAVANJACICEABdAfQAUAJHAFQBlQBPAZ8ASAHYAIUDQgBUApsAVAFNAFQBTQBPAUUAYAJUAFQDPwBGAyAAJwMgACcDIAAnApsAXgKbAFcCmwBXApsAVwKbAFcCmwBXApsAVwOUAFQCmwBUAkcAVAJHAFQCRwBUAkcAVAH0AKYB9ACnAfQAeQH0AFsCmwAiAu4AVAKbAFQCmwBUApsAVAKbAFQCmwBUAe4ARQKb/+sCmwBUApsAVAKbAFQCmwBUApsAVAKbAFQC7gBUApsAVAKbAFQCmwBUApsAVAKbAFQCmwBUA+gAUwJMAFQCmQBUApkAVAKZAFQCmQBUAU0AEgFNAFQBTQALAU3//AKbAFQCmwBUApsAVAKbAFQCmwBUApsAVAKbAFQCRwBUApv/8wKbAFQCmwBUApsAVAKbAFQCmwBUApsAVAKbAFQCmwBjAkwAVAKbAGMCTABUApsAYwJMAFQCmwBUAkcAVAKZAFQCmwBUApsAVAKbAFQCmwBUAfQAbgFN/9UBTQBUBDsApwKbAFQCRwAAAfcAAAJHAFQBTQBUAkcAEwFNABMC7gBUApsAVALuAFQCmwBUA5QAVAPoAFQCmwBUAfQAVAKbAFQB9ABCAkUAVAJFAFQCRQBUAkUAVAJFAFQCRQBUAfQAAAKbAFQCmwBUApsAVAKbAFQD6ABUA+gAVAKbAFQCmwBUApsAVAKjAFQCowBUAqMAVAKjAFQB9ABUA+gAVAH0AKcEjgBUA5UAVAKbAFQFNQBUBDwAVAPpAFQCmwBXApsAVAH0AGoBTf/vApsAVAKbAFQCmwBUApsAVAKZAFQCmwBUApsAVAH3AAAFPgBUBT4AVAU+AFQCmwBUApsAVALuAFQCmwBUA5QAVAPoAFMCm//rApv/8wKbAFQCmwBUAkcAVAKZAFQB9wAAApsAVAKbAFQCmQBUApsAVAPoAFQB9AAAAfEAVAKbAFQD6ABUApsAVAKaAFQCEABFAhAASgIQADoBTQBXAaEANQFNAFwCEAA6AbwASAFNAFQCRwAAAdgAhQMnAAAC0wAAAycAAAIsAAADJwAAAycAAAKbAFcCmwBhAkcAVAKjAFQCmwBUAfQApwLuAFQD6ABUAu4AVAKbAFQDQgBUApsAVAH0AAACmwBUApsAVANCAFQB9ABbApsAVAKbAFQDzABMAkcAVAH3AAACmwBUApsAVAPoAFQCRwBUAkcAVAJFAFQB9ACnAfQAWwJHAAACmwBXApsAYQJHAFQC7gBUA+gAVAKbAFQCmwBUA0IAVAKbAFQCmwBjAfQAAAKbAFQCmwBUApkAVAKbAFQCmwBUAkwAVAKbAFQCmwBUApkAVAKZAFQCRQBUAU0AVAFN//wB9wAAApsAVAKbAFQB9ACnAU0AVAKbAFcCmwBUA5QAVAPoAFMCmQBUApkAVAKbAFQCmwBUApsAVAKbAFQCmwBUApsAVAPoAFQD6ABUA+gAUwFNAFQD6ABUA+YAVAKbAFQCmwBUAkwAVAKbAFQCmwBUApsAVAKbAFQC7gBUApoAVAPoAFQD6ABUApsAVAKbAFQCmwBUApsAVAPoAFQD6ABUA+gAVAPoAFQD6ABUA+gAVAKbAFQCmwBUAqMAVAKjAFQB8QBUA+gAVAKbAFQCRwBUApkAVAKbAFQCmwBUApsAVAKbAFQB9ABUA0IAVAFNAFQBTQBUAU0AVAJHAFQCRwBUAkcAVAGhAFQBoQBUAkcASASPAKcEjwBUAi8AMQIvAFMD6ACnAtMAJAUyAFQEjQBUBI0ApwJoAEUD1gBaA0IAVANCAFQC7gBUApsAVwJHAFQCmwBUApsAVAJHAFQCmwBUA0sAVAMgACcB9ACnApsAVAKbAFQCRwBUApsAYwKbAFQD6ABUAU0AVAKbAFQCmwBUAU0AVAJMAFQCmwBUA+gAVAKbAFQCmgBUAikAXwPcADADigA0AuQAUQLkADwDVAApA1QAJANUACkCmwBXApsAVAJHAFQDEgAmAxIAJgNCAFQDQgBUAu4AVAJHAFQCRwBUAmgARQPoAE4EjwBUAfQAVANBAFQEjgBUA0IApwNCAKcC7gBUApsAVAKbAFQB9ABVAfQAVAH0AEIB9ABIA7IATAJrAFQE0ABAA14AMwSKADoEigAaAvwAPQQMAGAEDABgAnQAiwMKACYECgBKBAwAYAPkAEoD6AAnAyAAMQOUAEsE4gBUBykAVALuAEwEGgAXApsAVwKbAGECowBUAqMAVAKbAFQB9ACnAU0AVALuAFQD6ABUAu4AVAKbAFQCmwBUA0IAVAPMAEwCmwBUApsAVAKbAGMCTABUAfQAAAKbAFQCmwBUApsAVAJHAFQCmwBUAvAAVALwAFQBTQBUAU0AVAGhAFQD5QBXA+gAVwPoAFQD6ABXA+gAVAPoAFcD6ABUA+gAVAPoAFQCRwBUAU0AVALuAFQB9AAAAyUAVALuAFQCmwBXApsAYQKbAGMCmwBUAkcAVAJHAFQB9ACnAu4AVAJHAFQCmwBUA+gAVAKbAFQB9AAAApsAVAKbAFQCmQBUAfQApwKbAFQCmwBXApsAYQKbAGMCmwBUAkcAVAJHAFQCmwBUApsAVAH0AKcCRwAAAu4AVAJHAFQD6ABUAu4AVAKbAFQCmwBUApsAVAKbAFQCRQBUAfQAAAKbAFQCmwBUA+gAVAKbAFQCmwBUAqMAVAKbAFQCmwBUAkwAVAKbAFQCmQBUAfQAVAKbAFQCmwBUAU0AVAH3AAACmgBUAU0AVAPoAFQCmwBUApsAVAKbAFQCmwBUAfQAVAJFAFQB8QBUApsAVAKbAFQD6ABUApsAVAKbAFQCowBUApsAVAKbAKcCmwBUApoAUAKbAFQCmwBUApsAVAKbAFQCmQBUApsAVAP9AGYDhABEA+gAMgPoADIECgBKAc4ASwBLAEsAAAAFAAAAAwAAACwAAAAKAAAGUAABAAAAABAsAAMAAQAAACwAAwAKAAAGUAAEBiQAAAGEAQAABwCEAH4ArAD/AQkBDgEdASUBKQE1AToBRAFIAVUBXQFhAWQBaQFvAXoBfgGSAZwBwwHUAd0B5wH1AfkB/wIfAikCNwJFAlACWQJlAm8CeQKHAo4CngLHAt0DfwOEA4YDigOMA44DkgOXA5oDnQOhA6UDpwOrA7wDwAPcA/MD+AP6BAEECAQQBBIEFQQaBCIEJQQwBDUEPgRBBEMERQRRBFgErgS7BMAEzwTVBNkE2wTnBQAFDAUdHQIdCR0UHWsddx4JHikeMR4/HlUefR6FHo0ekR6ZHr0e8x75IBQgGiAeICIgJiAwIDogPCBEIEkgUSEiISchKyEyITohQiFEIUshYCFkIWkhcCF0IXkhfyGLIZYhtSG5IeUh5yHqIgAiAyIHIhMiFyIaIh4iLSJIIksiYSJlIt0jGCMaIyYjKyQjJZIlqSW2Jcol7yYQJhImoCcLJxMqdislK8MsbyyCLI4slCyYLJospiyoLKwsyizQLNIuKS40LjinMqc5p0+ngaex+wL//wAAACAAoACuAQYBDAEaASQBKAExATkBQQFHAVIBWAFgAWQBaAFuAXQBfQGSAZwBwwHHAd0B5gHwAfgB/AIeAigCNwJFAlACWQJlAm8CeQKHAowCngLGAtgDfgOEA4YDiAOMA44DkQOVA5kDnAOfA6QDpwOpA7wDvwPcA/MD9wP6BAAEBQQQBBIEFQQaBBwEJQQwBDUEPgRABEMERQRQBFUErgS7BMAEzwTSBNkE2wTmBQAFDAUaHQIdCR0UHWsddx4IHiYeMB4+HlQefB6AHowekB6XHrwe8h74IBMgGCAcICAgJiAwIDkgPCBEIEcgUSEiISYhKiEyITohQSFEIUshXyFkIWkhbCF0IXkhfCGKIZYhtSG5IeQh5yHpIgAiAiIGIg8iFyIZIh4iKyJIIksiYCJjItwjGCMaIyQjKyQjJZIlqSW2Jcol7yYQJhImoCcLJxMqdSslK8MsbyyCLIwskiyYLJosniyoLKwsyizQLNIuKC4zLjinMqc0p06ngKew+wH////j/8L/wf+7/7n/rv+o/6b/n/+c/5b/lP+L/4n/h/+F/4L/fv96/3j/Zf9c/zb/M/8r/yP/G/8Z/xf++f7x/uT+1/7N/sX+uv6x/qj+m/6X/oj+Yf5R/bH9rf2s/av9qv2p/af9pf2k/aP9ov2g/Z/9nvy6/Yv9cP1a/Vf9Vv1R/U79R/1G/UT9QP0//T39M/0v/Sf9Jv0l/ST9Gv0X/ML8tvyy/KT8ovyf/J78lPx8/HH8ZOSA5HrkcOQa5A/jf+Nj413jUeM94xfjFeMP4w3jCOLm4rLiruGV4ZLhkeGQ4Y3hhOF84XvhdOFy4Wvgm+CY4JbgkOCJ4IPgguB84GngZuBi4GDgXeBZ4FfgTeBD4CXgIt/43/ff9t/h3+Df3t/X39QAAN/P38Pfqd+n35Pfkt8c3uLe4d7Y3tTd3dxv3FncTdw63Bbb9tv122ja/tr315bW6NZL1aDVjtWF1YLVf9V+1XvVetV31VrVVdVU0//T9tPzWvpa+VrlWrVahwc4AAEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAHgB7AAMAAAAAAncAAAAAAAAANEAAAAgAAAAfgAAAAMAAACgAAAArAAAAGIAAACuAAAA/wAAAG8AAAEGAAABCQAAAMEAAAEMAAABDgAAAMUAAAEaAAABHQAAAMgAAAEkAAABJQAAAMwAAAEoAAABKQAAAM4AAAExAAABNQAAANAAAAE5AAABOgAAANUAAAFBAAABRAAAANcAAAFHAAABSAAAANsAAAFSAAABVQAAAN0AAAFYAAABXQAAAOEAAAFgAAABYQAAAOcAAAFkAAABZAAAAOkAAAFoAAABaQAAAOoAAAFuAAABbwAAAOwAAAF0AAABegAAAO4AAAF9AAABfgAAAPUAAAGSAAABkgAAAPcAAAGcAAABnAAAAPgAAAHDAAABwwAAAPkAAAHHAAAB1AAAAPoAAAHdAAAB3QAAAQgAAAHmAAAB5wAAAQkAAAHwAAAB9QAAAQsAAAH4AAAB+QAAAREAAAH8AAAB/wAAARMAAAIeAAACHwAAARcAAAIoAAACKQAAARkAAAI3AAACNwAAARsAAAJFAAACRQAAARwAAAJQAAACUAAAAR0AAAJZAAACWQAAAR4AAAJlAAACZQAAAR8AAAJvAAACbwAAASAAAAJ5AAACeQAAASEAAAKHAAAChwAAASIAAAKMAAACjgAAASMAAAKeAAACngAAASYAAALGAAACxwAAAScAAALYAAAC3QAAASkAAAN+AAADfwAAAS8AAAOEAAADhAAAATEAAAOGAAADhgAAATIAAAOIAAADigAAATMAAAOMAAADjAAAATYAAAOOAAADjgAAATcAAAORAAADkgAAATgAAAOVAAADlwAAAToAAAOZAAADmgAAAT0AAAOcAAADnQAAAT8AAAOfAAADoQAAAUEAAAOkAAADpQAAAUQAAAOnAAADpwAAAUYAAAOpAAADqwAAAUcAAAO8AAADvAAAAHYAAAO/AAADwAAAAUoAAAPcAAAD3AAAAUwAAAPzAAAD8wAAAU0AAAP3AAAD+AAAAU4AAAP6AAAD+gAAAVAAAAQAAAAEAQAAAVEAAAQFAAAECAAAAVMAAAQQAAAEEAAAAVcAAAQSAAAEEgAAAVgAAAQVAAAEFQAAAVkAAAQaAAAEGgAAAVoAAAQcAAAEIgAAAVsAAAQlAAAEJQAAAWIAAAQwAAAEMAAAAWMAAAQ1AAAENQAAAWQAAAQ+AAAEPgAAAWUAAARAAAAEQQAAAWYAAARDAAAEQwAAAWgAAARFAAAERQAAAWkAAARQAAAEUQAAAWoAAARVAAAEWAAAAWwAAASuAAAErgAAAXAAAAS7AAAEuwAAAXEAAATAAAAEwAAAAXIAAATPAAAEzwAAAXMAAATSAAAE1QAAAXQAAATZAAAE2QAAAXgAAATbAAAE2wAAAXkAAATmAAAE5wAAAXoAAAUAAAAFAAAAAXwAAAUMAAAFDAAAAX0AAAUaAAAFHQAAAX4AAB0CAAAdAgAAAYIAAB0JAAAdCQAAAYMAAB0UAAAdFAAAAYQAAB1rAAAdawAAAYUAAB13AAAddwAAAYYAAB4IAAAeCQAAAYcAAB4mAAAeKQAAAYkAAB4wAAAeMQAAAY0AAB4+AAAePwAAAY8AAB5UAAAeVQAAAZEAAB58AAAefQAAAZMAAB6AAAAehQAAAZUAAB6MAAAejQAAAZsAAB6QAAAekQAAAZ0AAB6XAAAemQAAAZ8AAB68AAAevQAAAaIAAB7yAAAe8wAAAaQAAB74AAAe+QAAAaYAACATAAAgFAAAAagAACAYAAAgGgAAAaoAACAcAAAgHgAAAa0AACAgAAAgIgAAAbAAACAmAAAgJgAAAbMAACAwAAAgMAAAAbQAACA5AAAgOgAAAbUAACA8AAAgPAAAAbcAACBEAAAgRAAAAbgAACBHAAAgSQAAAbkAACBRAAAgUQAAAbwAACEiAAAhIgAAAb0AACEmAAAhJwAAAb4AACEqAAAhKwAAAcAAACEyAAAhMgAAAcIAACE6AAAhOgAAAcMAACFBAAAhQgAAAcQAACFEAAAhRAAAAcYAACFLAAAhSwAAAccAACFfAAAhYAAAAcgAACFkAAAhZAAAAcoAACFpAAAhaQAAAcsAACFsAAAhcAAAAcwAACF0AAAhdAAAAdEAACF5AAAheQAAAdIAACF8AAAhfwAAAdMAACGKAAAhiwAAAdcAACGWAAAhlgAAAdkAACG1AAAhtQAAAdoAACG5AAAhuQAAAdsAACHkAAAh5QAAAdwAACHnAAAh5wAAAd4AACHpAAAh6gAAAd8AACIAAAAiAAAAAeEAACICAAAiAwAAAeIAACIGAAAiBwAAAeQAACIPAAAiEwAAAeYAACIXAAAiFwAAAesAACIZAAAiGQAAAHgAACIaAAAiGgAAAewAACIeAAAiHgAAAe0AACIrAAAiLQAAAe4AACJIAAAiSAAAAfEAACJLAAAiSwAAAfIAACJgAAAiYQAAAfMAACJjAAAiZQAAAfUAACLcAAAi3QAAAfgAACMYAAAjGAAAAfoAACMaAAAjGgAAAfsAACMkAAAjJgAAAfwAACMrAAAjKwAAAf8AACQjAAAkIwAAAgAAACWSAAAlkgAAAgEAACWpAAAlqQAAAgIAACW2AAAltgAAAgMAACXKAAAlygAAAgQAACXvAAAl7wAAAgUAACYQAAAmEAAAAgYAACYSAAAmEgAAAgcAACagAAAmoAAAAggAACcLAAAnCwAAAgkAACcTAAAnEwAAAgoAACp1AAAqdgAAAgsAACslAAArJQAAAg0AACvDAAArwwAAAg4AACxvAAAsbwAAAg8AACyCAAAsggAAAhAAACyMAAAsjgAAAhEAACySAAAslAAAAhQAACyYAAAsmAAAAhcAACyaAAAsmgAAAhgAACyeAAAspgAAAhkAACyoAAAsqAAAAiIAACysAAAsrAAAAiMAACzKAAAsygAAAiQAACzQAAAs0AAAAiUAACzSAAAs0gAAAiYAAC4oAAAuKQAAAicAAC4zAAAuNAAAAikAAC44AAAuOAAAAisAAKcyAACnMgAAAiwAAKc0AACnOQAAAi0AAKdOAACnTwAAAjMAAKeAAACngQAAAjUAAKewAACnsQAAAjcAAPsBAAD7AgAAAjkAAQMAAAEDBQAAAjsAAQMJAAEDCwAAAkEAAQMPAAEDDwAAAkQAAQMRAAEDEQAAAkUAAQMTAAEDEwAAAkYAAQMVAAEDFwAAAkcAAQMaAAEDGgAAAkoAAQMgAAEDIAAAAksAAQMiAAEDIgAAAkwAAdWgAAHV0wAAAk0AAdfiAAHX6wAAAoEAAfNOAAHzTwAAAosAAfSBAAH0gQAAAo0AAfSsAAH0rAAAAo4AAfUYAAH1GAAAAo8ABgIKAAAAAAEAAAEAAAAAAAAAAAAAAAAAAAABAAIAAAAAAAAAAgAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAABAAAAAAADAAQABQAGAAcACAAJAAoACwAMAA0ADgAPABAAEQASABMAFAAVABYAFwAYABkAGgAbABwAHQAeAB8AIAAhACIAIwAkACUAJgAnACgAKQAqACsALAAtAC4ALwAwADEAMgAzADQANQA2ADcAOAA5ADoAOwA8AD0APgA/AEAAQQBCAEMARABFAEYARwBIAEkASgBLAEwATQBOAE8AUABRAFIAUwBUAFUAVgBXAFgAWQBaAFsAXABdAF4AXwBgAGEAAACFAIYAiACKAJIAlwCdAKIAoQCjAKUApACmAKgAqgCpAKsArACuAK0ArwCwALIAtACzALUAtwC2ALsAugC8AL0BsABxAGQAZQBpAbIAdwCgAG8AawG9AHUAagHzAIcAmQHtAHIB9gH3AGcAdgHiAegB5gFLAe4AbAB7AUcApwC5AIAAYwBuAewA9wHxAeQAbQB8AbMAYgCBAIQAlgDdAN4BqAGpAa0BrgGqAasAuAIEAMAA8gG4AAABtQG2AjkCOgGxAHgBrAGvAbQAgwCLAIIAjACJAI4AjwCQAI0AlACVAAAAkwCbAJwAmgDQAScBLQBwASkBKgErAHkBLgEsASgAALgAACxLuAAJUFixAQGOWbgB/4W4AIQduQAJAANfXi24AAEsICBFaUSwAWAtuAACLLgAASohLbgAAywgRrADJUZSWCNZIIogiklkiiBGIGhhZLAEJUYgaGFkUlgjZYpZLyCwAFNYaSCwAFRYIbBAWRtpILAAVFghsEBlWVk6LbgABCwgRrAEJUZSWCOKWSBGIGphZLAEJUYgamFkUlgjilkv/S24AAUsSyCwAyZQWFFYsIBEG7BARFkbISEgRbDAUFiwwEQbIVlZLbgABiwgIEVpRLABYCAgRX1pGESwAWAtuAAHLLgABiotAAAAuwAAAAQAAgAAKyu7AAIAEwAfAAUruwADAAoAEAAFK7sAAAATAB8ABSu7AAEACQAPAAUrugAEAAQABysAAFMApwBTAKYCRwACAu4ACgL7AAEAAAAEAAAAAAAAAAAAAAASACQAVACcAQQBTgFaAW4BggGiAbgBygHYAeQB9AIgAjACXAKKAqYC0gMAAxYDYAOOA54DtgPGA9oD6gQWBHAEnATMBQAFIAU2BUoFfAWUBaAFvgXWBeYGAgYYBkQGZgaWBsAHAgcUBzIHSAdkB5IHrAfGB9gH6Af6CAwIGAgmCFYIeAisCM4JAgkgCVYJcAmCCaYJvgnKCegKAgosCkwKbgqKCr4K3Ar0CwoLJgtSC4ILnAu8C8gL6gwUDBQMJgxqDKIM9g0YDSwNnA2uDh4OWg56DooO7g78DzIPTA9yD54PrA/YEAYQEhAoEDoQbBCMELgQ8BE4EWQRmBHMEgISUBKIEtwTAhNCE2ATfhOeE8AT1BPoE/4UFhQ+FHYUqBTaFQ4VXBWSFaAV3hYEFioWUhZ8FpwWwBb0FywXZBeeF/IYLhiIGNgZGBlSGYwZyhoKGhwaLhpEGlwamhrWGwgbOhtuG7wb8hwMHEYcZhyGHKgczB0CHSQdYB2aHaYd4h4gHlweaB6SHrIevh76HzgfWB98H6wfuB/EH9Af3CAEICwgRCBYIHIgiiCoILQg1CDgIQghViGIIZQhyiHWIiAiLCJ4IrYjAiMOIyojaiN2I7wj/iQiJEYkaiSiJMYk5iTyJRYlOiVaJWQlbCV4JYQlkCWcJagltCXqJfYmDiYaJlAmXCaEJpAmmibWJuIm7ib6JwYnEidKJ1YndCeAJ64nuigAKAwoLChSKF4oaiiIKJIonCikKK4ouCjCKMwo1ijgKOoo9CkEKRQpMCk8KXQpiim0Kcgp0CnYKeAp7in8KgoqFiokKjIqOipCKkoqUipaKmIqaipyKnoqgiqaKqIqqiqyKrorCisSKxorIitSK1orYitqK3IreiuCK4orkiuaK6IrqiuyK7orwivKK9Ir2iviK+or8iwmLC4sNiw+LEYsTixWLF4sZixuLHYsfiyGLI4sliyeLKYsriy2LL4sxizOLNYs3izoLSgtMC04LUAtSC1QLVgtYC1oLXItfC2GLZItnC3kLfAuEi44LkQuUC5uLo4usi6+Lugu9C8sLzgvWi9mL4gvlC+6L8YwADAMMDAwVDB8MMAxGDFQMVwxfDGIMcQx0DHeMewx/jIQMiIyQDJeMnwykjKuMtAy6DN+M5IzpjOyM8AzzDPYM+Qz8DQSNBo0JDQsNDQ0PjRINFI0XDRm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AD0APgA/AEAAQQBCAEMARABFAEYARwBIAEkASgBLAEwATQBOAE8AUABRAFIAUwBUAFUAVgBXAFgAWQBaAFsAXABdAF4AXwBgAGEBAgCjAIQAhQC9AJYA6ACGAI4AiwCdAKkApACKANoAgwCTAPIA8wCNAJcAiADDAN4A8QCeAKoA9QD0APYAogCtAMkAxwCuAGIAYwCQAGQAywBlAMgAygDPAMwAzQDOAOkAZgDTANAA0QCvAGcA8ACRANYA1ADVAGgA6wDtAIkAagBpAGsAbQBsAG4AoABvAHEAcAByAHMAdQB0AHYAdwDqAHgAegB5AHsAfQB8ALgAoQB/AH4AgACBAOwA7gC6AP0A/gEDAQQA/wEAAQUBBgEHAQgBCQEKAQsBDAENANcBDgEPARABEQESARMA4gDjARQBFQEWARcAsACxARgBGQEaARsBHAEdAR4BHwDkAOUBIAEhASIBIwEkASUBJgEnASgAuwEpASoA5gDnAKYBKwEsAS0BLgEvATABMQEyATMBNAE1ATYBNwE4ATkBOgE7ATwBPQE+AT8BQAFBAUIBQwFEAUUBRgFHAUgBSQFKAUsBTAFNAU4BTwFQAVEBUgFTAVQBVQFWAVcBWAFZANgA4QDbANwA3QDgANkA3wFaAVsBXAFdAV4BXwFgAWEBYgFjAWQBZQFmAWcBaAFpAWoBawFsAW0BbgFvAXABcQCfAXIBcwF0AJsBdQF2AXcBeAF5AXoBewF8AX0BfgF/AYABgQGCAYMBhAGFAYYBhwGIAYkBigGLAYwBjQGOAY8BkAGRAZIBkwGUAZUBlgGXAZgBmQGaAZsBnAGdAZ4BnwGgAaEBogGjAaQBpQGmAacBqAGpAaoBqwGsAa0BrgGvAbABsQGyAbMBtAG1AbYBtwG4AbkBugG7AbwBvQG+Ab8BwAHBAcIBwwHEAcUBxgHHAcgByQHKAcsBzAHNAc4BzwHQALIAswC2ALcAxAC0ALUAxQCCAMIAhwCrAMYAvgC/AdEAvAHSAdMB1AHVAIwB1gHXAdgB2QHaAdsB3AHdAd4B3wHgAeEB4gHjAeQB5QHmAecB6AHpAeoB6wHsAe0B7gHvAfAB8QHyAfMB9AH1AfYB9wH4AfkAmAH6AfsB/ACaAf0AmQDvAf4B/wClAJIAnAIAAgEApwICAI8CAwIEAJQAlQIFAgYCBwIIAgkCCgILAgwCDQIOAg8CEAC5AhECEgITAhQCFQIWAhcCGAIZAhoCGwIcAh0CHgIfAiACIQIiAiMCJAIlAiYCJwIoAikCKgIrAiwCLQIuAi8CMAIxAjICMwI0AjUCNgI3AjgCOQI6AjsCPAI9Aj4CPwJAAkECQgJDAkQCRQJGAkcCSAJJAkoCSwJMAk0CTgJPAlACUQJSAlMCVAJVAlYCVwJYAlkCWgJbAlwCXQJeAl8CYAJhAmICYwJkAmUCZgJnAmgCaQJqAmsCbAJtAm4CbwJwAnECcgJzAnQCdQJ2AncCeAJ5AnoCewJ8An0CfgJ/AoACgQKCAoMChAKFAoYChwKIAokCigKLAowCjQKOAo8CkAKRApICkwKUApUClgKXApgCmQKaApsCnAKdAp4HdW5pMDBBMAtDY2lyY3VtZmxleAtjY2lyY3VtZmxleAZEY2Fyb24GRWNhcm9uBmVjYXJvbgtHY2lyY3VtZmxleAtnY2lyY3VtZmxleAtIY2lyY3VtZmxleAtoY2lyY3VtZmxleAZJdGlsZGUGaXRpbGRlAklKAmlqC0pjaXJjdW1mbGV4C2pjaXJjdW1mbGV4BkxhY3V0ZQZsYWN1dGUGTmFjdXRlBm5hY3V0ZQZOY2Fyb24GbmNhcm9uBlJhY3V0ZQZyYWN1dGUGUmNhcm9uBnJjYXJvbgZTYWN1dGUGc2FjdXRlC1NjaXJjdW1mbGV4C3NjaXJjdW1mbGV4BlRjYXJvbgZVdGlsZGUGdXRpbGRlBVVyaW5nBXVyaW5nC1djaXJjdW1mbGV4C3djaXJjdW1mbGV4C1ljaXJjdW1mbGV4C3ljaXJjdW1mbGV4BlphY3V0ZQZ6YWN1dGUHdW5pMDE5Qwd1bmkwMUMzB3VuaTAxQzcHdW5pMDFDOAd1bmkwMUM5B3VuaTAxQ0EHdW5pMDFDQgd1bmkwMUNDB3VuaTAxQ0QHdW5pMDFDRQd1bmkwMUNGB3VuaTAxRDAHdW5pMDFEMQd1bmkwMUQyB3VuaTAxRDMHdW5pMDFENAd1bmkwMUREBkdjYXJvbgZnY2Fyb24HdW5pMDFGMAd1bmkwMUYxB3VuaTAxRjIHdW5pMDFGMwd1bmkwMUY0B3VuaTAxRjUHdW5pMDFGOAd1bmkwMUY5B0FFYWN1dGUHYWVhY3V0ZQtPc2xhc2hhY3V0ZQtvc2xhc2hhY3V0ZQd1bmkwMjFFB3VuaTAyMUYHdW5pMDIyOAd1bmkwMjI5B3VuaTAyMzcHdW5pMDI0NQd1bmkwMjUwB3VuaTAyNTkHdW5pMDI2NQd1bmkwMjZGB3VuaTAyNzkHdW5pMDI4Nwd1bmkwMjhDB3VuaTAyOEQHdW5pMDI4RQd1bmkwMjlFB3VuaTAzN0UHdW5pMDM3RgV0b25vcwpBbHBoYXRvbm9zDEVwc2lsb250b25vcwhFdGF0b25vcwlJb3RhdG9ub3MMT21pY3JvbnRvbm9zDFVwc2lsb250b25vcwVBbHBoYQRCZXRhB0Vwc2lsb24EWmV0YQNFdGEESW90YQVLYXBwYQJNdQJOdQdPbWljcm9uAlBpA1JobwNUYXUHVXBzaWxvbgNDaGkMSW90YWRpZXJlc2lzD1Vwc2lsb25kaWVyZXNpcwdvbWljcm9uB3VuaTAzREMHdW5pMDNGMwd1bmkwM0Y3B3VuaTAzRjgHdW5pMDNGQQd1bmkwNDAwCWFmaWkxMDAyMwlhZmlpMTAwNTQJYWZpaTEwMDU1CWFmaWkxMDA1NglhZmlpMTAwNTcJYWZpaTEwMDE3CWFmaWkxMDAxOQlhZmlpMTAwMjIJYWZpaTEwMDI4CWFmaWkxMDAzMAlhZmlpMTAwMzEJYWZpaTEwMDMyCWFmaWkxMDAzMwlhZmlpMTAwMzQJYWZpaTEwMDM1CWFmaWkxMDAzNglhZmlpMTAwMzkJYWZpaTEwMDY1CWFmaWkxMDA3MAlhZmlpMTAwODAJYWZpaTEwMDgyCWFmaWkxMDA4MwlhZmlpMTAwODUJYWZpaTEwMDg3B3VuaTA0NTAJYWZpaTEwMDcxCWFmaWkxMDEwMglhZmlpMTAxMDMJYWZpaTEwMTA0CWFmaWkxMDEwNQd1bmkwNEFFB3VuaTA0QkIHdW5pMDRDMAd1bmkwNENGB3VuaTA0RDIHdW5pMDREMwd1bmkwNEQ0B3VuaTA0RDUJYWZpaTEwODQ2B3VuaTA0REIHdW5pMDRFNgd1bmkwNEU3B3VuaTA1MDAHdW5pMDUwQwd1bmkwNTFBB3VuaTA1MUIHdW5pMDUxQwd1bmkwNTFEB3VuaTFEMDIHdW5pMUQwOQd1bmkxRDE0B3VuaTFENkIHdW5pMUQ3Nwd1bmkxRTA4B3VuaTFFMDkHdW5pMUUyNgd1bmkxRTI3B3VuaTFFMjgHdW5pMUUyOQd1bmkxRTMwB3VuaTFFMzEHdW5pMUUzRQd1bmkxRTNGB3VuaTFFNTQHdW5pMUU1NQd1bmkxRTdDB3VuaTFFN0QGV2dyYXZlBndncmF2ZQZXYWN1dGUGd2FjdXRlCVdkaWVyZXNpcwl3ZGllcmVzaXMHdW5pMUU4Qwd1bmkxRThEB3VuaTFFOTAHdW5pMUU5MQd1bmkxRTk3B3VuaTFFOTgHdW5pMUU5OQd1bmkxRUJDB3VuaTFFQkQGWWdyYXZlBnlncmF2ZQd1bmkxRUY4B3VuaTFFRjkJZXhjbGFtZGJsB3VuaTIwNDcHdW5pMjA0OAd1bmkyMDQ5B3VuaTIwNTEHdW5pMjEyNgd1bmkyMTI3B3VuaTIxMkEHdW5pMjEyQgd1bmkyMTMyB3VuaTIxM0EHdW5pMjE0MQd1bmkyMTQyB3VuaTIxNDQHdW5pMjE0Qgd1bmkyMTVGB3VuaTIxNjAHdW5pMjE2NAd1bmkyMTY5B3VuaTIxNkMHdW5pMjE2RAd1bmkyMTZFB3VuaTIxNkYHdW5pMjE3MAd1bmkyMTc0B3VuaTIxNzkHdW5pMjE3Qwd1bmkyMTdEB3VuaTIxN0UHdW5pMjE3Rgd1bmkyMThBB3VuaTIxOEIHdW5pMjE5Ng5jYXJyaWFnZXJldHVybgd1bmkyMUI5B3VuaTIxRTQHdW5pMjFFNQd1bmkyMUU3B3VuaTIxRTkHdW5pMjFFQQl1bml2ZXJzYWwLZXhpc3RlbnRpYWwHdW5pMjIwNghncmFkaWVudAd1bmkyMjEwB3VuaTIyMTMMYXN0ZXJpc2ttYXRoB3VuaTIyMkMHdW5pMjIyRAd1bmkyMjRCC2VxdWl2YWxlbmNlB3VuaTIyNjMHdW5pMjJEQwd1bmkyMkREB3VuaTIzMTgHdW5pMjMxQQd1bmkyMzI0B3VuaTIzMjUHdW5pMjMyNgd1bmkyMzJCB3VuaTI0MjMFc2hhZGUHdW5pMjVBOQd1bmkyNUI2B3VuaTI1RUYHdW5pMjYxMAd1bmkyNjEyB3VuaTI2QTAHdW5pMjcwQgd1bmkyNzEzB3VuaTJBNzUHdW5pMkE3Ngd1bmkyQjI1B3VuaTJCQzMHdW5pMkM2Rgd1bmkyQzgyB3VuaTJDOEMHdW5pMkM4RAd1bmkyQzhFB3VuaTJDOTIHdW5pMkM5Mwd1bmkyQzk0B3VuaTJDOTgHdW5pMkM5QQd1bmkyQzlFB3VuaTJDOUYHdW5pMkNBMAd1bmkyQ0ExB3VuaTJDQTIHdW5pMkNBMwd1bmkyQ0E0B3VuaTJDQTUHdW5pMkNBNgd1bmkyQ0E4B3VuaTJDQUMHdW5pMkNDQQd1bmkyQ0QwB3VuaTJDRDIHdW5pMkUyOAd1bmkyRTI5B3VuaTJFMzMHdW5pMkUzNAd1bmkyRTM4B3VuaUE3MzIHdW5pQTczNAd1bmlBNzM1B3VuaUE3MzYHdW5pQTczNwd1bmlBNzM4B3VuaUE3MzkHdW5pQTc0RQd1bmlBNzRGB3VuaUE3ODAHdW5pQTc4MQd1bmlBN0IwB3VuaUE3QjEHdW5pRkIwMQd1bmlGQjAyBnUxMDMwMAZ1MTAzMDEGdTEwMzAyBnUxMDMwMwZ1MTAzMDQGdTEwMzA1BnUxMDMwOQZ1MTAzMEEGdTEwMzBCBnUxMDMwRgZ1MTAzMTEGdTEwMzEzBnUxMDMxNQZ1MTAzMTYGdTEwMzE3BnUxMDMxQQZ1MTAzMjAGdTEwMzIyBnUxRDVBMAZ1MUQ1QTEGdTFENUEyBnUxRDVBMwZ1MUQ1QTQGdTFENUE1BnUxRDVBNgZ1MUQ1QTcGdTFENUE4BnUxRDVBOQZ1MUQ1QUEGdTFENUFCBnUxRDVBQwZ1MUQ1QUQGdTFENUFFBnUxRDVBRgZ1MUQ1QjAGdTFENUIxBnUxRDVCMgZ1MUQ1QjMGdTFENUI0BnUxRDVCNQZ1MUQ1QjYGdTFENUI3BnUxRDVCOAZ1MUQ1QjkGdTFENUJBBnUxRDVCQgZ1MUQ1QkMGdTFENUJEBnUxRDVCRQZ1MUQ1QkYGdTFENUMwBnUxRDVDMQZ1MUQ1QzIGdTFENUMzBnUxRDVDNAZ1MUQ1QzUGdTFENUM2BnUxRDVDNwZ1MUQ1QzgGdTFENUM5BnUxRDVDQQZ1MUQ1Q0IGdTFENUNDBnUxRDVDRAZ1MUQ1Q0UGdTFENUNGBnUxRDVEMAZ1MUQ1RDEGdTFENUQyBnUxRDVEMwZ1MUQ3RTIGdTFEN0UzBnUxRDdFNAZ1MUQ3RTUGdTFEN0U2BnUxRDdFNwZ1MUQ3RTgGdTFEN0U5BnUxRDdFQQZ1MUQ3RUIGdTFGMzRFBnUxRjM0RgZ1MUY0ODEGdTFGNEFDBnUxRjUxOA9vbmVxdWFydGVyLnNhbHQMb25laGFsZi5zYWx0EnRocmVlcXVhcnRlcnMuc2FsdAAAAAAAAf//AAIAAAABAAAAAMw9os8AAAAAvb8sxQAAAADPoR6L";
const FONT_FAMILY = "ChicagoFLF";
let registered = false;
function registerFont(fonts = globalThis.document?.fonts) {
  if (registered || !fonts || typeof FontFace === "undefined") return;
  registered = true;
  const face = new FontFace(FONT_FAMILY, `url(${fontUrl})`, { display: "block" });
  fonts.add(face);
  face.load().catch((error) => console.warn("[kotty-player] Could not load ChicagoFLF:", error));
}
class KottyPlayer extends HTMLElement {
  #model = new PlayerModel();
  #app = null;
  /** Milliseconds the boot screen stays up when the element is attached; 0 skips it. */
  bootDuration = DEFAULT_BOOT_MS;
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this.#model.onSettingChange = (setting, value) => this.dispatchEvent(
      new CustomEvent("player-setting-change", { bubbles: true, composed: true, detail: { setting, value } })
    );
    this.#model.onDevicesOpen = () => this.dispatchEvent(
      new CustomEvent("player-devices-open", { bubbles: true, composed: true })
    );
    this.#model.onRadioOpen = (route) => this.dispatchEvent(
      new CustomEvent("player-radio-open", { bubbles: true, composed: true, detail: { type: route.type, id: route.id } })
    );
  }
  connectedCallback() {
    registerFont();
    if (this.#app) return this.#model.wake();
    this.#app = mount(Player, { target: this.shadowRoot, props: { model: this.#model } });
    this.#model.boot(this.bootDuration);
  }
  disconnectedCallback() {
    queueMicrotask(() => {
      if (this.isConnected || !this.#app) return;
      unmount(this.#app);
      this.#app = null;
    });
  }
  get catalog() {
    return this.#model.catalog;
  }
  set catalog(value) {
    this.#model.setCatalog(value);
  }
  /** Image URL for the boot screen (a silhouette, drawn in LCD ink); null uses the built-in logo. */
  /** Version shown in Settings › About (e.g. the deployed commit); null hides it. */
  get version() {
    return this.#model.version;
  }
  set version(value) {
    this.#model.version = value ? String(value) : null;
  }
  /** Radio directory totals for About: { stations, countries, languages } (non-negative integers), or null. */
  get radioStats() {
    return this.#model.radioStats;
  }
  set radioStats(value) {
    const ok = value && ["stations", "countries", "languages"].every((key) => Number.isInteger(value[key]) && value[key] >= 0);
    this.#model.radioStats = ok ? { stations: value.stations, countries: value.countries, languages: value.languages } : null;
  }
  get bootLogo() {
    return this.#model.bootLogo;
  }
  set bootLogo(value) {
    this.#model.bootLogo = value || null;
  }
  /** 'photo' (default) or 'drawn'. */
  get skin() {
    return this.#model.skin;
  }
  set skin(value) {
    this.#model.skin = value === "drawn" ? "drawn" : "photo";
  }
  /** Case color of the drawn skin: 'white' (default), 'red', 'blue', 'orange', 'yellow', 'green' or 'steel'. */
  get caseColor() {
    return this.#model.caseColor;
  }
  set caseColor(value) {
    this.#model.caseColor = CASE_COLORS.includes(value) ? value : "white";
  }
  /** Menu order shown in Settings › Sort Order: {playlists, artists, songs}
   *  (true = A–Z), or null to hide that entry. The page applies the order. */
  get sortSettings() {
    return this.#model.sortSettings;
  }
  set sortSettings(value) {
    this.#model.sortSettings = value ? { playlists: value.playlists === true, artists: value.artists === true, songs: value.songs === true } : null;
  }
  /** Spotify Connect devices shown in Settings › Play On: [{ id, name, local,
   *  current, restricted }], or null to hide that entry. Choosing one emits
   *  player-setting-change with { setting: 'device', value: id }. */
  get devices() {
    return this.#model.devices;
  }
  set devices(value) {
    this.#model.devices = Array.isArray(value) ? value.map(({ id, name, local, current, restricted }) => ({ id: String(id), name: String(name ?? ""), local: Boolean(local), current: Boolean(current), restricted: Boolean(restricted) })) : null;
  }
  /** Radio menu data, or null to hide Radio. The page fills it when the iPod
   *  emits player-radio-open, and replaces the whole object on each change:
   *    { genres | countries | languages: [{ id, name }] | null | { error },
   *      stations: { [id]: [{ id: 'radio:<uuid>', name, detail? }] | null | { error } } }
   *  null means loading. A facet entry's id is the key of its station list
   *  (e.g. 'genre:rock'); the fixed lists are 'top' and 'random'. */
  get radio() {
    return this.#model.radio;
  }
  set radio(value) {
    this.#model.radio = value && typeof value === "object" ? value : null;
  }
  /** Song ids of a queue the adapter is already playing (not started from the
   *  iPod), so Now Playing shows its track. The page calls it before the
   *  adapter reports that playback. */
  adoptQueue(songIds) {
    this.#model.adoptQueue(Array.isArray(songIds) ? songIds : []);
  }
  get playback() {
    return this.#model.playback;
  }
  set playback(value) {
    this.#model.setPlayback(value);
  }
  /** Releases adapter subscriptions and timers. The adapter itself is not disposed. */
  destroy() {
    this.#model.destroy();
    if (this.#app) {
      unmount(this.#app);
      this.#app = null;
    }
  }
  focus(options) {
    this.shadowRoot.querySelector(".frame")?.focus(options);
  }
}
if (!customElements.get("kotty-player")) customElements.define("kotty-player", KottyPlayer);
export {
  KottyPlayer
};
