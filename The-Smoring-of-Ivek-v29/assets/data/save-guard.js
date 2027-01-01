/* Save schema guard — Phase 1 (2027-01-01).
   Runs first (in <head>, before any game script reads localStorage).
   - Stamps schema version smoring-schema-version = 1.
   - Before first migration, snapshots every existing smoring* key into
     smoring-backup-v1 (never overwritten once created) so old progress
     can always be recovered manually / by export.
   - Validates known JSON keys: a malformed value is copied to
     smoring-quarantine-<key> and removed so the game falls back to its
     own defaults instead of crashing or silently wiping other keys.
     The original bytes stay in both the backup and the quarantine key.
   - Never touches valid values; plain-string keys (lang, best, filip)
     are left exactly as they are. */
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
  function isSaveKey(k) {
    return k && k.indexOf('smoring') === 0 &&
      k !== SCHEMA_KEY && k !== BACKUP_KEY &&
      k.indexOf('smoring-quarantine-') !== 0;
  }
  try {
    var ls = window.localStorage;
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
    JSON_KEYS.concat([0, 1, 2].map(function (n) { return 'smoringSaveV1_' + n; }))
      .forEach(function (k) {
        var v = ls.getItem(k);
        if (v == null || v === '') return;
        try { JSON.parse(v); }
        catch (e) {
          try { ls.setItem('smoring-quarantine-' + k, v); } catch (e2) {}
          ls.removeItem(k);
        }
      });
    if (prev < SCHEMA) ls.setItem(SCHEMA_KEY, String(SCHEMA));
    window.SMORING_SAVE = { schema: SCHEMA, backupKey: BACKUP_KEY };
  } catch (e) { /* private mode / quota: game must still boot */ }
})();
