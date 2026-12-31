/* Tigey Meeowy — Versioned localStorage Wrapper with In-Memory Fallback & Friend Album Catalog
 * Safe in Safari Private Browsing and quota-restricted environments.
 */
(function (root) {
  'use strict';

  var STORAGE_KEY = 'tigey_meeowy_v1';
  var SCHEMA_VERSION = 1;
  var memoryFallback = null;

  var HEROES = {
    tigey:    { id: 'tigey',    name: 'Tigey Meeowy', mode: 'CLEAR',    actionKey: 'fire',   actionLabel: 'Fire Breath',  badgeColor: '#FF622E' },
    leopard:  { id: 'leopard',  name: 'Shadow',       mode: 'CLEAR',    actionKey: 'swipe',  actionLabel: 'Claw Swipe',   badgeColor: '#22C55E' },
    seal:     { id: 'seal',     name: 'Pebble',       mode: 'CLEAR',    actionKey: 'splash', actionLabel: 'Wave Splash',  badgeColor: '#0EA5E9' },
    hedgehog: { id: 'hedgehog', name: 'Bramble',      mode: 'CLEAR',    actionKey: 'roll',   actionLabel: 'Roll Crush',   badgeColor: '#A86432' },
    fox:      { id: 'fox',      name: 'Rusty',        mode: 'CLEAR',    actionKey: 'whirl',  actionLabel: 'Tail Whirl',   badgeColor: '#F97316' },
    squirrel: { id: 'squirrel', name: 'Nutkin',       mode: 'CLEAR',    actionKey: 'acorn',  actionLabel: 'Acorn Toss',   badgeColor: '#D97706' },
    owl:      { id: 'owl',      name: 'Rosie',        mode: 'FLY_ONTO', actionKey: 'swoop',  actionLabel: 'Wing Swoop',   badgeColor: '#EC6FA4' }
  };

  var FRIENDS_CATALOG = [
    {
      id: 'leopard',
      name: 'Shadow',
      clueIcon: 'star',
      clueCount: 1,
      check: function (p) { return p.totalWins >= 1; }
    },
    {
      id: 'seal',
      name: 'Pebble',
      clueIcon: 'star',
      clueCount: 2,
      check: function (p) { return p.totalWins >= 2; }
    },
    {
      id: 'hedgehog',
      name: 'Bramble',
      clueIcon: 'fire',
      clueCount: 1,
      check: function (p) { return p.obstaclesMelted >= 1 || p.totalWins >= 3; }
    },
    {
      id: 'fox',
      name: 'Rusty',
      clueIcon: 'sparkle',
      clueCount: 3,
      check: function (p) { return p.optimalWins >= 3 || p.totalWins >= 4; }
    },
    {
      id: 'squirrel',
      name: 'Nutkin',
      clueIcon: 'star',
      clueCount: 5,
      check: function (p) { return p.totalWins >= 5; }
    },
    {
      id: 'owl',
      name: 'Rosie',
      clueIcon: 'rainbow',
      clueCount: 6,
      check: function (p) { return p.totalWins >= 6 || p.obstaclesMelted >= 4 || p.highestStepWon >= 6 || p.customPlayed >= 1; }
    }
  ];

  function createDefaultData() {
    return {
      version: SCHEMA_VERSION,
      settings: {
        stepMode: 'auto',      // 'auto' or 2..8
        allowFire: true,
        repeatMode: 'auto',    // 'off' | 'auto' | 'on'
        speed: 'normal',       // 'slow' | 'normal' | 'fast'
        theme: 'auto',         // 'auto' | 'ice' | 'vines'
        muted: false,
        reducedMotion: false,
        activeHero: 'tigey'
      },
      progress: {
        currentStep: 2,
        winsAtStep: 0,
        totalWins: 0,
        stars: 0,
        optimalWins: 0,
        winStreak: 0,
        bestStreak: 0,
        obstaclesMelted: 0,
        highestStepWon: 0,
        customPlayed: 0,
        levelCounter: 0
      },
      friends: {
        unlocked: [],
        seen: []
      },
      customMazes: [null, null, null, null]
    };
  }

  function safeInt(val, fallback, minVal, maxVal) {
    var n = typeof val === 'number' ? val : parseInt(val, 10);
    if (isNaN(n) || !isFinite(n)) return fallback;
    n = Math.floor(n);
    if (n < minVal) return minVal;
    if (n > maxVal) return maxVal;
    return n;
  }

  function strictIntInRange(val, minVal, maxVal) {
    if (typeof val !== 'number' || isNaN(val) || !isFinite(val) || Math.floor(val) !== val) {
      return -1;
    }
    if (val < minVal || val > maxVal) return -1;
    return val;
  }

  function sanitizeSettings(rawSettings) {
    var def = createDefaultData().settings;
    if (!rawSettings || typeof rawSettings !== 'object') return def;

    var stepMode = def.stepMode;
    if (rawSettings.stepMode === 'auto') {
      stepMode = 'auto';
    } else if (rawSettings.stepMode !== undefined) {
      var parsedStep = strictIntInRange(Number(rawSettings.stepMode), 2, 8);
      if (parsedStep !== -1) stepMode = parsedStep;
    }

    var repeatMode = (rawSettings.repeatMode === 'off' || rawSettings.repeatMode === 'auto' || rawSettings.repeatMode === 'on')
      ? rawSettings.repeatMode : def.repeatMode;
    var speed = (rawSettings.speed === 'slow' || rawSettings.speed === 'normal' || rawSettings.speed === 'fast')
      ? rawSettings.speed : def.speed;
    var theme = (rawSettings.theme === 'auto' || rawSettings.theme === 'ice' || rawSettings.theme === 'vines')
      ? rawSettings.theme : def.theme;

    var activeHero = (rawSettings.activeHero && Object.prototype.hasOwnProperty.call(HEROES, rawSettings.activeHero))
      ? rawSettings.activeHero : def.activeHero;

    return {
      stepMode: stepMode,
      allowFire: rawSettings.allowFire !== undefined ? !!rawSettings.allowFire : def.allowFire,
      repeatMode: repeatMode,
      speed: speed,
      theme: theme,
      muted: rawSettings.muted !== undefined ? !!rawSettings.muted : def.muted,
      reducedMotion: rawSettings.reducedMotion !== undefined ? !!rawSettings.reducedMotion : def.reducedMotion,
      activeHero: activeHero
    };
  }

  function sanitizeProgress(rawProgress) {
    var def = createDefaultData().progress;
    if (!rawProgress || typeof rawProgress !== 'object') return def;

    return {
      currentStep: safeInt(rawProgress.currentStep, def.currentStep, 2, 8),
      winsAtStep: safeInt(rawProgress.winsAtStep, def.winsAtStep, 0, 1000),
      totalWins: safeInt(rawProgress.totalWins, def.totalWins, 0, 1000000),
      stars: safeInt(rawProgress.stars, def.stars, 0, 1000000),
      optimalWins: safeInt(rawProgress.optimalWins, def.optimalWins, 0, 1000000),
      winStreak: safeInt(rawProgress.winStreak, def.winStreak, 0, 1000000),
      bestStreak: safeInt(rawProgress.bestStreak, def.bestStreak, 0, 1000000),
      obstaclesMelted: safeInt(rawProgress.obstaclesMelted, def.obstaclesMelted, 0, 1000000),
      highestStepWon: safeInt(rawProgress.highestStepWon, def.highestStepWon, 0, 8),
      customPlayed: safeInt(rawProgress.customPlayed, def.customPlayed, 0, 1000000),
      levelCounter: safeInt(rawProgress.levelCounter, def.levelCounter, 0, 1000000)
    };
  }

  function sanitizeCustomMaze(m) {
    if (!m || typeof m !== 'object') return null;
    var rows = strictIntInRange(m.rows, 3, 6);
    var cols = strictIntInRange(m.cols, 3, 6);
    if (rows === -1 || cols === -1) return null;
    if (!Array.isArray(m.grid) || m.grid.length !== rows) return null;

    var cleanGrid = [];
    var fireCount = 0;
    for (var r = 0; r < rows; r++) {
      if (!Array.isArray(m.grid[r]) || m.grid[r].length !== cols) return null;
      var rowArr = [];
      for (var c = 0; c < cols; c++) {
        var tile = strictIntInRange(m.grid[r][c], 0, 3);
        if (tile === -1) return null;
        if (tile === 2) {
          fireCount++;
          if (fireCount > 6) tile = 0;
        }
        rowArr.push(tile);
      }
      cleanGrid.push(rowArr);
    }

    if (!m.start || typeof m.start !== 'object' || !m.goal || typeof m.goal !== 'object') return null;
    var sr = strictIntInRange(m.start.row, 0, rows - 1);
    var sc = strictIntInRange(m.start.col, 0, cols - 1);
    var gr = strictIntInRange(m.goal.row, 0, rows - 1);
    var gc = strictIntInRange(m.goal.col, 0, cols - 1);
    if (sr === -1 || sc === -1 || gr === -1 || gc === -1) return null;
    if (sr === gr && sc === gc) return null;

    var validDirs = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
    var facing = validDirs.indexOf(m.initialFacing) !== -1 ? m.initialFacing : 'RIGHT';
    var theme = (m.theme === 'vines') ? 'vines' : 'ice';

    cleanGrid[sr][sc] = 0;
    cleanGrid[gr][gc] = 3;

    return {
      rows: rows,
      cols: cols,
      grid: cleanGrid,
      start: { row: sr, col: sc },
      goal: { row: gr, col: gc },
      initialFacing: facing,
      theme: theme
    };
  }

  function filterValidFriendIds(list) {
    var out = [];
    if (!Array.isArray(list)) return out;
    for (var i = 0; i < list.length; i++) {
      var id = list[i];
      for (var j = 0; j < FRIENDS_CATALOG.length; j++) {
        if (FRIENDS_CATALOG[j].id === id && out.indexOf(id) === -1) {
          out.push(id);
          break;
        }
      }
    }
    return out;
  }

  function normalizeData(raw) {
    var def = createDefaultData();
    if (!raw || typeof raw !== 'object') return def;

    var unlocked = raw.friends ? filterValidFriendIds(raw.friends.unlocked) : [];
    var seen = raw.friends ? filterValidFriendIds(raw.friends.seen) : [];
    var settings = sanitizeSettings(raw.settings);
    if (settings.activeHero !== 'tigey' && unlocked.indexOf(settings.activeHero) === -1) {
      settings.activeHero = 'tigey';
    }

    var out = {
      version: SCHEMA_VERSION,
      settings: settings,
      progress: sanitizeProgress(raw.progress),
      friends: {
        unlocked: unlocked,
        seen: seen
      },
      customMazes: [null, null, null, null]
    };

    if (Array.isArray(raw.customMazes)) {
      for (var i = 0; i < 4; i++) {
        out.customMazes[i] = sanitizeCustomMaze(raw.customMazes[i]);
      }
    }
    return out;
  }

  function load() {
    var str = null;
    try {
      if (root.localStorage) {
        str = root.localStorage.getItem(STORAGE_KEY);
      }
    } catch (e) {
      str = null;
    }

    if (str) {
      try {
        var parsed = JSON.parse(str);
        var normalized = normalizeData(parsed);
        memoryFallback = normalized;
        return normalized;
      } catch (e2) {}
    }

    if (memoryFallback) {
      return normalizeData(memoryFallback);
    }
    memoryFallback = createDefaultData();
    return normalizeData(memoryFallback);
  }

  function save(data) {
    var normalized = normalizeData(data);
    memoryFallback = normalized;
    try {
      if (root.localStorage) {
        root.localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
      }
    } catch (e) {
      // Silently fall back to memoryFallback in Private Browsing or quota error
    }
    return normalized;
  }

  function resetToStart(data) {
    data.settings.stepMode = 'auto';
    data.progress.currentStep = 2;
    data.progress.winsAtStep = 0;
    data.progress.winStreak = 0;
    data.progress.levelCounter = 0;
    return save(data);
  }

  function resetProgress(data) {
    var def = createDefaultData();
    data.progress = def.progress;
    data.friends = def.friends;
    data.settings.stepMode = 'auto';
    data.settings.allowFire = true;
    data.settings.activeHero = 'tigey';
    return save(data);
  }

  function getHeroInfo(heroId) {
    return (heroId && Object.prototype.hasOwnProperty.call(HEROES, heroId)) ? HEROES[heroId] : HEROES.tigey;
  }

  function evaluateFriendUnlocks(data) {
    var newlyUnlocked = [];
    for (var i = 0; i < FRIENDS_CATALOG.length; i++) {
      var friend = FRIENDS_CATALOG[i];
      if (data.friends.unlocked.indexOf(friend.id) === -1) {
        if (friend.check(data.progress)) {
          data.friends.unlocked.push(friend.id);
          newlyUnlocked.push(friend);
        }
      }
    }
    return newlyUnlocked;
  }

  function hasUnseenFriends(data) {
    for (var i = 0; i < data.friends.unlocked.length; i++) {
      if (data.friends.seen.indexOf(data.friends.unlocked[i]) === -1) {
        return true;
      }
    }
    return false;
  }

  function markAllFriendsSeen(data) {
    data.friends.seen = data.friends.unlocked.slice();
    return save(data);
  }

  root.TigeyStorage = {
    STORAGE_KEY: STORAGE_KEY,
    HEROES: HEROES,
    FRIENDS_CATALOG: FRIENDS_CATALOG,
    getHeroInfo: getHeroInfo,
    createDefaultData: createDefaultData,
    load: load,
    save: save,
    resetToStart: resetToStart,
    resetProgress: resetProgress,
    evaluateFriendUnlocks: evaluateFriendUnlocks,
    hasUnseenFriends: hasUnseenFriends,
    markAllFriendsSeen: markAllFriendsSeen
  };
})(typeof window !== 'undefined' ? window : this);
