/* Save schema guard — Phase 1 (2027-01-01), Aspect 113 patch (2027-01-02).
   Runs first (in <head>, before any game script reads localStorage).
   - Stamps schema version smoring-schema-version = 1.
   - Before first migration, snapshots every existing smoring* key into
     smoring-backup-v1 (never overwritten once created) so old progress
     can always be recovered manually / by export.
   - Validates known JSON keys, including ALL THREE save slots
     (smoringSaveV1_1..3 — slot 3 was missing from the original list,
     which wrongly checked the nonexistent slot 0 instead):
       * unparseable JSON, or JSON whose top level is not a plain object
         (array / string / number / null), is copied to
         smoring-quarantine-<key> and removed so the game falls back to
         its own defaults instead of crashing or silently wiping the
         value on the next persist;
       * a slot whose top level is fine but a known section (unlocks,
         foods, stats, settings, run, ...) has the wrong shape is copied
         to quarantine but LEFT IN PLACE, so SaveSys.sanitize can still
         salvage the readable sections — the copy preserves the original
         bytes before a later persist rewrites the slot without them.
   - A key is removed only after its quarantine copy is written and read
     back intact; if the copy fails (quota / private mode) the original
     stays put and the guard retries on the next load. An existing
     quarantine copy is never overwritten: a different corrupt value for
     the same key goes to smoring-quarantine-<key>-<timestamp>.
   - Never touches valid values; missing fields are fine (old saves get
     defaults at load); plain-string keys (lang, best, filip) are left
     exactly as they are. */
(function () {
  'use strict';
  var SCHEMA_KEY = 'smoring-schema-version';
  var SCHEMA = 1;
  var BACKUP_KEY = 'smoring-backup-v1';
  var JSON_KEYS = [
    'smoring-expansion', 'smoring-mastery-meta', 'smoring-mega-active',
    'smoring-mega-hints', 'smoring-mega-opts', 'smoring-stats',
    'smoring-surviving-best', 'smoring-surviving-meta',
    'smoring-surviving-zvuk', 'smoringDaily', 'smoringDescentMetaV1',
    'smoringDex', 'smoringOdredV1', 'smoringPG'
  ];
  var SLOT_KEYS = [1, 2, 3].map(function (n) { return 'smoringSaveV1_' + n; });
  /* Slot sections SaveSys.sanitize reads as objects; present-but-wrong-type
     means that section would be silently dropped on the next persist. */
  var SLOT_SECTIONS = ['unlocks', 'foods', 'itemsDiscovered', 'bossesBeaten',
    'dealsSeen', 'ach', 'stats', 'settings'];
  function isSaveKey(k) {
    return k && k.indexOf('smoring') === 0 &&
      k !== SCHEMA_KEY && k !== BACKUP_KEY &&
      k.indexOf('smoring-quarantine-') !== 0;
  }
  function isObj(x) {
    return !!x && typeof x === 'object' && !Array.isArray(x);
  }
  /* 'ok' | 'nested' (salvageable, copy only) — top-level shape is checked
     by the caller. Missing sections are ok: old saves predate them. */
  function slotShape(o) {
    for (var i = 0; i < SLOT_SECTIONS.length; i++) {
      var f = SLOT_SECTIONS[i];
      if (o[f] !== undefined && !isObj(o[f])) return 'nested';
    }
    if (isObj(o.unlocks) && o.unlocks.pg !== undefined && !isObj(o.unlocks.pg)) {
      return 'nested';
    }
    if (o.run !== undefined && o.run !== null) {
      if (!isObj(o.run)) return 'nested';
      if (o.run.player !== undefined && !isObj(o.run.player)) return 'nested';
    }
    return 'ok';
  }
  try {
    var ls = window.localStorage;
    var quarantined = [];
    /* Preserve v under smoring-quarantine-<k> (or a timestamped sibling if
       an earlier, different corrupt value already sits there). Returns
       true only when the exact bytes are safely stored. */
    function quarantine(k, v) {
      var base = 'smoring-quarantine-' + k;
      try {
        var existing = ls.getItem(base);
        if (existing === v) return true;
        var target = base;
        if (existing != null) {
          var stamp = Date.now();
          target = base + '-' + stamp;
          for (var i = 1; ls.getItem(target) != null && ls.getItem(target) !== v; i++) {
            target = base + '-' + stamp + '-' + i;
          }
          if (ls.getItem(target) === v) return true;
        }
        ls.setItem(target, v);
        return ls.getItem(target) === v;
      } catch (e) { return false; }
    }
    function guardKey(k, isSlot) {
      var v = ls.getItem(k);
      if (v == null || v === '') return;
      var parsed;
      try { parsed = JSON.parse(v); }
      catch (e) {
        if (quarantine(k, v)) { ls.removeItem(k); quarantined.push(k); }
        return;
      }
      if (!isObj(parsed)) {
        if (quarantine(k, v)) { ls.removeItem(k); quarantined.push(k); }
        return;
      }
      if (isSlot && slotShape(parsed) !== 'ok') {
        if (quarantine(k, v)) quarantined.push(k);
        /* Slot stays: sanitize salvages the readable sections. */
      }
    }
    var prev = parseInt(ls.getItem(SCHEMA_KEY) || '0', 10) || 0;
    if (prev < SCHEMA && !ls.getItem(BACKUP_KEY)) {
      var entries = {};
      for (var i = 0; i < ls.length; i++) {
        var k = ls.key(i);
        if (isSaveKey(k)) entries[k] = ls.getItem(k);
      }
      if (Object.keys(entries).length) {
        ls.setItem(BACKUP_KEY, JSON.stringify({
          schema: prev, migratedTo: SCHEMA,
          ts: new Date().toISOString(), entries: entries
        }));
      }
    }
    JSON_KEYS.forEach(function (k) { guardKey(k, false); });
    SLOT_KEYS.forEach(function (k) { guardKey(k, true); });
    if (prev < SCHEMA) ls.setItem(SCHEMA_KEY, String(SCHEMA));
    window.SMORING_SAVE = {
      schema: SCHEMA, backupKey: BACKUP_KEY,
      slotKeys: SLOT_KEYS.slice(), quarantined: quarantined
    };
  } catch (e) { /* private mode / quota: game must still boot */ }
})();
