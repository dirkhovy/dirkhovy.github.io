/* Tigey Meeowy — Main Application Controller
 * Zero external dependencies, ES5/iOS 12+ Safari safe, touch-first kids coding game.
 */
(function (root) {
  'use strict';

  var Engine = root.MazeEngine;
  var AudioFX = root.TigeyAudio;
  var Store = root.TigeyStorage;
  var Art = root.TigeyArt;
  var Confetti = root.TigeyConfetti;

  var SPEED_MS = {
    slow: 900,
    normal: 650,
    fast: 400
  };

  var MAX_BUILDER_FIREABLES = 6;

  /* ================= APPLICATION STATE ================= */
  var data = null;
  var mode = 'PLAY'; // 'PLAY' | 'BUILDER'
  var isCustomPlay = false;
  var currentLevel = null;
  var simState = null;

  var queue = []; // Array of { cmd: 'UP'|'DOWN'|'LEFT'|'RIGHT'|'FIRE', repeat: 1..3 }
  var maxSlots = 6;

  var isRunning = false;
  var playTimer = null;
  var winDelayTimer = null;
  var unlockSoundTimer = null;
  var fxClearTimer = null;
  var playSteps = [];
  var playCursor = 0;
  var stepCursor = 0;
  var hasSteppedOrRun = false;
  var levelAlreadyWon = false;
  var levelMeltedEverMask = 0;
  var lastSavedSlot = -1;
  var savedSlotFlashTimer = null;

  var activeSlotIndex = -1;
  var activeRepeatText = '';
  var bonkedSlotIndex = -1;
  var editingSlotIndex = -1;

  var hintTier = 0; // 0 = off, 1 = nudge, 2 = show palette button
  var activeHint = null;

  var clearConfirmPending = false;
  var clearConfirmTimer = null;
  var parentResetConfirming = false;
  var parentResetTimer = null;

  var tigeyMood = 'normal'; // 'normal' | 'happy' | 'bonk' | 'fire'
  var tigeyAnim = 'idle';   // 'idle' | 'hopping' | 'breathing-fire' | 'dancing' | 'bonk-DIR'
  var boardFx = null;       // { kind: 'MELT'|'PUFF'|'FLAME', row, col, dir, fromRow, fromCol, theme }
  var wobbleObsIdx = -1;
  var moveSlideRaf = null;
  var slideFrom = null;     // { row, col } for smooth rAF slide-hop

  /* Builder state */
  var builderSize = { rows: 4, cols: 5 };
  var builderTool = 'WALL'; // 'START' | 'GOAL' | 'WALL' | 'FIREABLE' | 'FLOOR'
  var builderGrid = [];
  var builderStart = { row: 1, col: 0 };
  var builderGoal = { row: 1, col: 4 };
  var builderFacing = 'RIGHT';
  var builderEval = null;

  /* DOM Cache */
  var dom = {};

  function $(id) {
    return document.getElementById(id);
  }

  /* ================= INITIALIZATION ================= */
  function init() {
    data = Store.load();
    AudioFX.setMuted(data.settings.muted);
    applyReducedMotion();

    cacheDom();
    initStaticIcons();
    Confetti.init(dom.confettiCanvas, dom.reducedBurst);

    bindEvents();
    initBuilderBoard(4, 5);
    updateViewportLayout();
    loadNewAdventureLevel();

    // Read-only state snapshot (no privileged mutation hooks exposed globally)
    root.TigeyApp = {
      getState: function () {
        return {
          mode: mode,
          isCustomPlay: isCustomPlay,
          level: currentLevel ? {
            rows: currentLevel.rows,
            cols: currentLevel.cols,
            targetSteps: currentLevel.targetSteps,
            optimalLength: currentLevel.optimalLength,
            optimalSolution: currentLevel.optimalSolution.slice(),
            theme: currentLevel.theme
          } : null,
          simState: simState ? {
            row: simState.row,
            col: simState.col,
            facing: simState.facing,
            won: simState.won,
            bonked: simState.bonked
          } : null,
          queueLength: queue.length,
          maxSlots: maxSlots,
          hintTier: hintTier,
          confettiActive: Confetti.isActive()
        };
      }
    };
  }

  function cacheDom() {
    dom.app = $('app');
    dom.brandIcon = $('brand-tigey-icon');
    dom.levelPips = $('level-pips');
    dom.levelNumber = $('level-number');
    dom.scoreStarIcon = $('score-star-icon');
    dom.scoreCount = $('score-count');
    dom.streakPill = $('streak-pill');
    dom.streakIcon = $('streak-icon');
    dom.streakCount = $('streak-count');

    dom.btnAlbum = $('btn-album');
    dom.iconAlbum = $('icon-album');
    dom.albumBadgeDot = $('album-badge-dot');
    dom.btnBuilder = $('btn-builder');
    dom.iconBuilder = $('icon-builder');
    dom.btnMute = $('btn-mute');
    dom.iconMute = $('icon-mute');
    dom.btnParent = $('btn-parent');
    dom.iconParent = $('icon-parent');
    dom.parentHoldRing = $('parent-hold-ring');

    dom.playView = $('play-view');
    dom.customBanner = $('custom-play-banner');
    dom.btnExitCustom = $('btn-exit-custom');
    dom.iconExitCustom = $('icon-exit-custom');
    dom.btnEditCustom = $('btn-edit-custom');
    dom.iconEditCustom = $('icon-edit-custom');
    dom.boardStage = $('board-stage');
    dom.boardSvgWrap = $('board-svg-wrap');

    dom.traySlots = $('tray-slots');
    dom.cardPopover = $('card-popover');
    dom.popoverReplaceRow = $('popover-replace-row');
    dom.popoverActionsRow = $('popover-actions-row');

    dom.palBtns = {
      LEFT: $('pal-LEFT'),
      UP: $('pal-UP'),
      DOWN: $('pal-DOWN'),
      RIGHT: $('pal-RIGHT'),
      FIRE: $('pal-FIRE')
    };

    dom.btnPlay = $('btn-play');
    dom.btnStep = $('btn-step');
    dom.btnUndo = $('btn-undo');
    dom.btnHint = $('btn-hint');
    dom.iconHint = $('icon-hint');
    dom.hintTierDots = $('hint-tier-dots');
    dom.btnClear = $('btn-clear');
    dom.iconClear = $('icon-clear');
    dom.clearConfirmBadge = $('clear-confirm-badge');

    dom.builderView = $('builder-view');
    dom.builderStage = $('builder-board-stage');
    dom.builderSvgWrap = $('builder-svg-wrap');
    dom.builderStatusPill = $('builder-status-pill');
    dom.builderStatusIcon = $('builder-status-icon');
    dom.builderStatusSteps = $('builder-status-steps');
    dom.savedSlotsRow = $('saved-slots-row');
    dom.btnBuilderPlay = $('btn-builder-play');
    dom.btnBuilderClear = $('btn-builder-clear');
    dom.btnBuilderBack = $('btn-builder-back');

    dom.winOverlay = $('win-overlay');
    dom.winStars = $('win-stars');
    dom.winUnlock = $('win-unlock');
    dom.winUnlockArt = $('win-unlock-art');
    dom.winUnlockSparkle = $('win-unlock-sparkle');
    dom.btnWinReplay = $('btn-win-replay');
    dom.btnWinNext = $('btn-win-next');

    dom.confettiCanvas = $('confetti-canvas');
    dom.reducedBurst = $('reduced-burst');

    dom.albumModal = $('album-modal');
    dom.albumHeaderIcon = $('album-header-icon');
    dom.albumProgressPill = $('album-progress-pill');
    dom.albumGrid = $('album-grid');
    dom.btnCloseAlbum = $('btn-close-album');

    dom.parentModal = $('parent-modal');
    dom.btnCloseParent = $('btn-close-parent');
    dom.parentStepsRow = $('parent-steps-row');
    dom.toggleFire = $('toggle-fire');
    dom.parentRepeatRow = $('parent-repeat-row');
    dom.parentSpeedRow = $('parent-speed-row');
    dom.parentThemeRow = $('parent-theme-row');
    dom.toggleSound = $('toggle-sound');
    dom.toggleMotion = $('toggle-motion');
    dom.btnParentNewMaze = $('btn-parent-new-maze');
    dom.btnParentReset = $('btn-parent-reset');
  }

  function initStaticIcons() {
    dom.brandIcon.innerHTML = Art.getIconSvg('tigey_head');
    dom.scoreStarIcon.innerHTML = Art.getIconSvg('star');
    dom.streakIcon.innerHTML = Art.getIconSvg('streak');
    dom.iconAlbum.innerHTML = Art.getIconSvg('album');
    dom.iconBuilder.innerHTML = Art.getIconSvg('builder');
    dom.iconParent.innerHTML = Art.getIconSvg('gear');
    dom.iconExitCustom.innerHTML = Art.getIconSvg('back');
    dom.iconEditCustom.innerHTML = Art.getIconSvg('builder');

    dom.palBtns.LEFT.innerHTML = Art.getCommandIconSvg('LEFT');
    dom.palBtns.UP.innerHTML = Art.getCommandIconSvg('UP');
    dom.palBtns.DOWN.innerHTML = Art.getCommandIconSvg('DOWN');
    dom.palBtns.RIGHT.innerHTML = Art.getCommandIconSvg('RIGHT');
    dom.palBtns.FIRE.innerHTML = Art.getCommandIconSvg('FIRE');

    dom.btnPlay.innerHTML = Art.getIconSvg('play');
    dom.btnStep.innerHTML = Art.getIconSvg('step');
    dom.btnUndo.innerHTML = Art.getIconSvg('undo');
    dom.iconHint.innerHTML = Art.getIconSvg('hint');
    dom.iconClear.innerHTML = Art.getIconSvg('clear');

    dom.btnWinReplay.innerHTML = Art.getIconSvg('replay');
    dom.btnWinNext.innerHTML = Art.getIconSvg('next');
    dom.winUnlockSparkle.innerHTML = Art.getIconSvg('sparkle');

    dom.albumHeaderIcon.innerHTML = Art.getIconSvg('album');
    dom.btnCloseAlbum.innerHTML = Art.getIconSvg('close');
    dom.btnCloseParent.innerHTML = Art.getIconSvg('close');

    $('size-4x3').innerHTML = Art.getIconSvg('grid_s');
    $('size-5x4').innerHTML = Art.getIconSvg('grid_m');
    $('size-6x5').innerHTML = Art.getIconSvg('grid_l');

    $('tool-START').innerHTML = '<svg viewBox="0 0 100 100">' + Art.getTigeySvg('RIGHT', 'normal') + '</svg>';
    $('tool-GOAL').innerHTML = '<svg viewBox="0 0 100 100">' + Art.getRainbowGoalSvg() + '</svg>';
    $('tool-WALL').innerHTML = '<svg viewBox="0 0 100 100">' + Art.getWallSvg(0) + '</svg>';
    $('tool-FIREABLE').innerHTML = '<svg viewBox="0 0 100 100">' + Art.getIceBlockSvg() + '</svg>';
    $('tool-FLOOR').innerHTML = Art.getIconSvg('eraser');

    dom.btnBuilderPlay.innerHTML = Art.getIconSvg('play');
    dom.btnBuilderClear.innerHTML = Art.getIconSvg('replay');
    dom.btnBuilderBack.innerHTML = Art.getIconSvg('back');
  }

  /* ================= VIEWPORT & BOARD SIZING ================= */
  function updateViewportLayout() {
    var w = root.innerWidth || document.documentElement.clientWidth || 1024;
    var h = root.innerHeight || document.documentElement.clientHeight || 768;

    dom.app.style.height = h + 'px';

    var classes = ['app'];
    if (w < 820 || h >= w) {
      classes.push('layout-portrait');
    } else if (h <= 690) {
      classes.push('layout-compact');
    }
    dom.app.className = classes.join(' ');

    Confetti.resize();
    if (mode === 'PLAY' && currentLevel) {
      sizeBoardContainer(dom.boardStage, dom.boardSvgWrap, currentLevel.rows, currentLevel.cols);
    } else if (mode === 'BUILDER') {
      sizeBoardContainer(dom.builderStage, dom.builderSvgWrap, builderSize.rows, builderSize.cols);
    }
  }

  function sizeBoardContainer(stageEl, wrapEl, rows, cols) {
    if (!stageEl || !wrapEl) return;
    var availW = Math.max(160, stageEl.clientWidth - 28);
    var availH = Math.max(140, stageEl.clientHeight - 28);
    var tilePx = Math.floor(Math.min(availW / cols, availH / rows));
    if (tilePx < 36) tilePx = 36;
    if (tilePx > 120) tilePx = 120;

    var bw = tilePx * cols;
    var bh = tilePx * rows;
    wrapEl.style.width = bw + 'px';
    wrapEl.style.height = bh + 'px';

    var svg = wrapEl.querySelector('svg');
    if (svg) {
      svg.setAttribute('width', String(bw));
      svg.setAttribute('height', String(bh));
    }
  }

  function applyReducedMotion() {
    if (data.settings.reducedMotion) {
      document.body.className = 'reduced-motion';
    } else {
      document.body.className = '';
    }
  }

  /* ================= LEVEL MANAGEMENT ================= */
  function getActiveTargetStep() {
    if (data.settings.stepMode === 'auto') {
      var s = data.progress.currentStep || 2;
      if (s < 2) s = 2;
      if (s > 8) s = 8;
      return s;
    }
    var pinned = parseInt(data.settings.stepMode, 10);
    if (isNaN(pinned) || pinned < 2) pinned = 2;
    if (pinned > 8) pinned = 8;
    return pinned;
  }

  function pickTheme() {
    if (data.settings.theme === 'ice') return 'ice';
    if (data.settings.theme === 'vines') return 'vines';
    return (data.progress.levelCounter % 2 === 0) ? 'ice' : 'vines';
  }

  function isRepeatEnabledForLevel() {
    if (data.settings.repeatMode === 'on') return true;
    if (data.settings.repeatMode === 'off') return false;
    return currentLevel && currentLevel.targetSteps >= 7;
  }

  function isFireAllowedInPalette() {
    if (isCustomPlay) {
      return currentLevel && currentLevel.obstacles.length > 0 ? true : data.settings.allowFire;
    }
    if (!data.settings.allowFire) return false;
    if (!currentLevel) return false;
    return currentLevel.targetSteps >= 3 || currentLevel.obstacles.length > 0;
  }

  function loadNewAdventureLevel() {
    stopPlayback(true);
    Confetti.stop();
    hideWinOverlay();
    isCustomPlay = false;

    var target = getActiveTargetStep();
    var theme = pickTheme();
    var straightOnly = (target === 2 && data.progress.winsAtStep < 2);

    currentLevel = Engine.generateMaze({
      targetSteps: target,
      allowFire: data.settings.allowFire,
      theme: theme,
      straightOnly: straightOnly
    });

    data.progress.levelCounter = (data.progress.levelCounter || 0) + 1;
    Store.save(data);

    resetForLevel();
  }

  function loadCustomLevel(levelObj) {
    stopPlayback(true);
    Confetti.stop();
    hideWinOverlay();
    isCustomPlay = true;
    currentLevel = levelObj;
    mode = 'PLAY';
    dom.builderView.className = 'main-area builder-view hidden';
    dom.playView.className = 'main-area';
    dom.btnBuilder.className = 'icon-btn builder-btn';
    resetForLevel();
    updateViewportLayout();
  }

  function resetForLevel() {
    queue = [];
    maxSlots = Math.min(12, Math.max(4, currentLevel.optimalLength + 2));
    levelAlreadyWon = false;
    levelMeltedEverMask = 0;
    resetTigeyToStart();
    clearHintState();
    closeCardPopover();
    resetClearConfirm();
    renderAll();
    updateViewportLayout();
  }

  function cancelPendingWinTimers() {
    if (winDelayTimer !== null) {
      clearTimeout(winDelayTimer);
      winDelayTimer = null;
    }
    if (unlockSoundTimer !== null) {
      clearTimeout(unlockSoundTimer);
      unlockSoundTimer = null;
    }
  }

  function cancelFxClearTimer() {
    if (fxClearTimer !== null) {
      clearTimeout(fxClearTimer);
      fxClearTimer = null;
    }
  }

  function cancelMoveSlide() {
    if (moveSlideRaf !== null) {
      cancelAnimationFrame(moveSlideRaf);
      moveSlideRaf = null;
    }
    slideFrom = null;
  }

  function resetTigeyToStart() {
    cancelMoveSlide();
    cancelPendingWinTimers();
    cancelFxClearTimer();
    simState = Engine.createInitialState(currentLevel);
    stepCursor = 0;
    hasSteppedOrRun = false;
    activeSlotIndex = -1;
    activeRepeatText = '';
    bonkedSlotIndex = -1;
    tigeyMood = 'normal';
    tigeyAnim = 'idle';
    boardFx = null;
    wobbleObsIdx = -1;
  }

  function autoResetBeforeEdit() {
    if (isRunning) {
      stopPlayback(false);
    }
    if (hasSteppedOrRun || simState.won || simState.bonked || simState.clearedMask !== 0 ||
        simState.row !== currentLevel.start.row || simState.col !== currentLevel.start.col ||
        simState.facing !== currentLevel.initialFacing) {
      hideWinOverlay();
      Confetti.stop();
      resetTigeyToStart();
    }
  }

  /* ================= RENDERING ================= */
  function renderAll() {
    renderTopBar();
    renderCustomBanner();
    renderPlayBoard(false);
    renderPalette();
    renderTray();
    renderActionButtons();
  }

  function renderTopBar() {
    // Level pips (2..8 => 7 pips)
    var step = currentLevel ? currentLevel.targetSteps : getActiveTargetStep();
    var pipsHtml = '';
    for (var s = 2; s <= 8; s++) {
      var cls = 'level-pip';
      if (s < step) cls += ' active';
      else if (s === step) cls += ' current';
      pipsHtml += '<span class="' + cls + '"></span>';
    }
    dom.levelPips.innerHTML = pipsHtml;
    dom.levelNumber.textContent = String(step);
    dom.scoreCount.textContent = String(data.progress.stars || 0);

    if (data.progress.winStreak >= 2) {
      dom.streakPill.className = 'streak-pill';
      dom.streakCount.textContent = String(data.progress.winStreak);
    } else {
      dom.streakPill.className = 'streak-pill hidden';
    }

    dom.iconMute.innerHTML = Art.getIconSvg(data.settings.muted ? 'sound_off' : 'sound_on');
    dom.albumBadgeDot.className = Store.hasUnseenFriends(data) ? 'badge-dot' : 'badge-dot hidden';
  }

  function renderCustomBanner() {
    if (isCustomPlay) {
      dom.customBanner.className = 'custom-banner';
    } else {
      dom.customBanner.className = 'custom-banner hidden';
    }
  }

  function renderPlayBoard(animateMove) {
    if (!currentLevel) return;
    var rows = currentLevel.rows;
    var cols = currentLevel.cols;
    var vbW = cols * 100;
    var vbH = rows * 100;

    var parts = [];
    parts.push('<svg class="board-svg" viewBox="0 0 ' + vbW + ' ' + vbH + '" xmlns="http://www.w3.org/2000/svg">');

    // Layer 1: Alternating warm high-contrast meadow/sand floor tiles
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var fill = ((r + c) % 2 === 0) ? '#F7EED6' : '#ECE0BF';
        parts.push('<rect x="' + (c * 100) + '" y="' + (r * 100) + '" width="100" height="100" fill="' + fill + '"/>');
        parts.push('<rect x="' + (c * 100 + 2) + '" y="' + (r * 100 + 2) + '" width="96" height="96" rx="10" fill="none" stroke="#E2D2AC" stroke-width="1.5"/>');
      }
    }

    // Layer 2: Subtle start pad marker
    var sx = currentLevel.start.col * 100;
    var sy = currentLevel.start.row * 100;
    parts.push('<circle cx="' + (sx + 50) + '" cy="' + (sy + 58) + '" r="28" fill="#E3D2AA" opacity="0.5"/>');

    // Layer 3: Goal, Walls, Obstacles (uncleared or melted residue)
    for (var r2 = 0; r2 < rows; r2++) {
      for (var c2 = 0; c2 < cols; c2++) {
        var tile = currentLevel.grid[r2][c2];
        var tx = c2 * 100;
        var ty = r2 * 100;

        if (tile === Engine.TILES.GOAL) {
          parts.push('<g transform="translate(' + tx + ',' + ty + ')">' + Art.getRainbowGoalSvg() + '</g>');
        } else if (tile === Engine.TILES.WALL) {
          parts.push('<g transform="translate(' + tx + ',' + ty + ')">' + Art.getWallSvg(r2 * 5 + c2) + '</g>');
        } else if (tile === Engine.TILES.FIREABLE) {
          var obsIdx = currentLevel.obstacleMap[r2 + ',' + c2];
          var isCleared = (obsIdx !== undefined && ((simState.clearedMask & (1 << obsIdx)) !== 0));
          if (isCleared) {
            parts.push('<g transform="translate(' + tx + ',' + ty + ')">' + Art.getClearedResidueSvg(currentLevel.theme) + '</g>');
          } else {
            var obsCls = (wobbleObsIdx === obsIdx) ? ' class="obs-wobble"' : '';
            parts.push('<g transform="translate(' + tx + ',' + ty + ')"><g' + obsCls + '>' + Art.getObstacleSvg(currentLevel.theme) + '</g></g>');
          }
        }
      }
    }

    // Layer 4: Hint Nudge on Board (Paw Print or Obstacle Glow)
    if (hintTier >= 1 && activeHint && activeHint.status === 'VALID_PREFIX' && activeHint.targetTile) {
      var hx = activeHint.targetTile.col * 100;
      var hy = activeHint.targetTile.row * 100;
      if (activeHint.hintBoardKind === 'OBSTACLE') {
        parts.push('<g transform="translate(' + hx + ',' + hy + ')">' + Art.getHintObstacleGlowSvg() + '</g>');
      } else {
        parts.push('<g transform="translate(' + hx + ',' + hy + ')">' + Art.getHintPawSvg() + '</g>');
      }
    }

    // Layer 5: Tigey Meeowy Sprite
    var startX = (animateMove && slideFrom && !data.settings.reducedMotion) ? slideFrom.col * 100 : simState.col * 100;
    var startY = (animateMove && slideFrom && !data.settings.reducedMotion) ? slideFrom.row * 100 : simState.row * 100;
    parts.push('<g id="tigey-mover" class="tigey-mover instant" transform="translate(' + startX + ',' + startY + ')">');
    parts.push('<g id="tigey-inner" class="tigey-inner ' + tigeyAnim + '">');
    parts.push(Art.getTigeySvg(simState.facing, tigeyMood));
    parts.push('</g></g>');

    // Layer 6: Transient Fire / Melt / Puff FX
    if (boardFx) {
      if (boardFx.kind === 'MELT') {
        // Flame cone bridging from Tigey to target tile + melt sparkle burst
        var fxMidX = ((boardFx.fromCol + boardFx.col) / 2) * 100;
        var fxMidY = ((boardFx.fromRow + boardFx.row) / 2) * 100;
        parts.push('<g transform="translate(' + fxMidX + ',' + fxMidY + ')">' + Art.getFlameBreathSvg(boardFx.dir) + '</g>');
        parts.push('<g transform="translate(' + (boardFx.col * 100) + ',' + (boardFx.row * 100) + ')">' + Art.getMeltFxSvg(boardFx.theme) + '</g>');
      } else if (boardFx.kind === 'PUFF') {
        var puffCol = Math.max(0, Math.min(cols - 1, (boardFx.fromCol + boardFx.col) / 2));
        var puffRow = Math.max(0, Math.min(rows - 1, (boardFx.fromRow + boardFx.row) / 2));
        parts.push('<g transform="translate(' + (puffCol * 100) + ',' + (puffRow * 100) + ')">' + Art.getPuffSvg() + '</g>');
      }
    }

    parts.push('</svg>');
    dom.boardSvgWrap.innerHTML = parts.join('');
    sizeBoardContainer(dom.boardStage, dom.boardSvgWrap, rows, cols);

    if (animateMove && slideFrom && !data.settings.reducedMotion) {
      var fromX = slideFrom.col * 100;
      var fromY = slideFrom.row * 100;
      var toX = simState.col * 100;
      var toY = simState.row * 100;
      slideFrom = null;
      animateTigeySlide(fromX, fromY, toX, toY);
    } else {
      slideFrom = null;
    }
  }

  function animateTigeySlide(fromX, fromY, toX, toY) {
    cancelMoveSlide();
    var mover = document.getElementById('tigey-mover');
    if (!mover) return;
    var dur = Math.min(320, Math.floor(getStepDurationMs() * 0.56));
    var t0 = Date.now();

    function frame() {
      var el = document.getElementById('tigey-mover');
      if (!el) {
        moveSlideRaf = null;
        return;
      }
      var p = (Date.now() - t0) / dur;
      if (p >= 1) {
        el.setAttribute('transform', 'translate(' + toX + ',' + toY + ')');
        moveSlideRaf = null;
        return;
      }
      // Smooth ease-out cubic + cheerful parabolic hop arc
      var ease = 1 - Math.pow(1 - p, 3);
      var cx = fromX + (toX - fromX) * ease;
      var cy = fromY + (toY - fromY) * ease - Math.sin(p * Math.PI) * 14;
      el.setAttribute('transform', 'translate(' + cx.toFixed(1) + ',' + cy.toFixed(1) + ')');
      moveSlideRaf = requestAnimationFrame(frame);
    }

    moveSlideRaf = requestAnimationFrame(frame);
  }

  function renderPalette() {
    var fireVisible = isFireAllowedInPalette();
    // Only pulse a palette button when prefix is VALID (so we never pulse a disabled button on a full mistakened queue)
    var hintCmd = (hintTier >= 2 && activeHint && activeHint.status === 'VALID_PREFIX' && activeHint.nextCmd)
      ? activeHint.nextCmd : null;
    var cmds = ['LEFT', 'UP', 'DOWN', 'RIGHT', 'FIRE'];
    var queueFull = (queue.length >= maxSlots);

    for (var i = 0; i < cmds.length; i++) {
      var cmd = cmds[i];
      var btn = dom.palBtns[cmd];
      if (!btn) continue;

      if (cmd === 'FIRE' && !fireVisible) {
        btn.className = 'cmd-btn cmd-fire hidden';
        continue;
      }

      var baseCls = 'cmd-btn cmd-' + cmd.toLowerCase();
      if (hintCmd === cmd && !queueFull) baseCls += ' hint-target';
      btn.className = baseCls;
      btn.disabled = queueFull || isRunning;
    }
  }

  function renderTray() {
    var fireDirs = Engine.computeQueueFireDirections(currentLevel, queue);
    var divergeSlot = (hintTier >= 1 && activeHint && activeHint.status === 'MISTAKE') ? activeHint.divergingSlot : -1;
    var html = [];

    for (var i = 0; i < maxSlots; i++) {
      var item = i < queue.length ? queue[i] : null;
      var slotClasses = ['tray-slot'];
      var inner = '';

      if (item) {
        slotClasses.push('filled');
        slotClasses.push('cmd-' + item.cmd);
        if (i === activeSlotIndex) slotClasses.push('executing');
        if (i === bonkedSlotIndex) slotClasses.push('bonked');
        if (i === divergeSlot) slotClasses.push('hint-diverge');
        if (i === editingSlotIndex) slotClasses.push('selected-edit');

        inner += '<span class="tray-slot-icon">' + Art.getCommandIconSvg(item.cmd) + '</span>';

        // Queue preview facing arrow badge on FIRE cards
        if (item.cmd === 'FIRE') {
          var fDir = fireDirs[i] || currentLevel.initialFacing;
          inner += '<span class="fire-dir-badge" aria-label="Fire ' + fDir + '">' + Art.getCommandIconSvg(fDir, '#D9480F') + '</span>';
        }

        // Repeat badge
        if (item.repeat > 1 && Engine.isDir(item.cmd)) {
          inner += '<span class="repeat-badge">×' + item.repeat + '</span>';
        }

        // Step-by-step repeat expansion counter during playback
        if (i === activeSlotIndex && activeRepeatText) {
          inner += '<span class="repeat-progress">' + activeRepeatText + '</span>';
        }
      }

      var numCls = (i === activeSlotIndex) ? 'tray-slot-num active-num' : 'tray-slot-num';
      html.push(
        '<div class="tray-slot-wrap" role="listitem">' +
          '<button type="button" class="' + slotClasses.join(' ') + '" data-slot="' + i + '" ' +
            (item ? 'aria-label="Slot ' + (i + 1) + ' ' + item.cmd + '"' : 'aria-label="Empty Slot ' + (i + 1) + '" disabled') + '>' +
            inner +
          '</button>' +
          '<span class="' + numCls + '">' + (i + 1) + '</span>' +
        '</div>'
      );
    }

    dom.traySlots.innerHTML = html.join('');
  }

  function renderActionButtons() {
    var hasCards = queue.length > 0;
    var readyHint = (hintTier >= 1 && activeHint && activeHint.status === 'READY_TO_PLAY');

    // Play / Stop
    var playCls = 'act-btn act-play';
    if (isRunning) playCls += ' running';
    if (readyHint && !isRunning) playCls += ' hint-target';
    dom.btnPlay.className = playCls;
    dom.btnPlay.innerHTML = Art.getIconSvg(isRunning ? 'stop' : 'play');
    dom.btnPlay.disabled = !hasCards && !isRunning;

    // Step, Undo, Hint, Clear
    var undoHint = (hintTier >= 2 && activeHint && activeHint.status === 'MISTAKE' &&
      activeHint.divergingSlot === queue.length - 1 && queue.length > 0 && !isRunning);
    dom.btnStep.disabled = !hasCards || isRunning;
    dom.btnUndo.disabled = !hasCards || isRunning;
    dom.btnUndo.className = undoHint ? 'act-btn act-undo hint-target' : 'act-btn act-undo';
    dom.btnHint.disabled = isRunning || (simState && simState.won);
    dom.btnClear.disabled = !hasCards || isRunning;

    // Hint tier dots
    var dots = '';
    for (var d = 0; d < hintTier; d++) {
      dots += '<span class="hint-dot"></span>';
    }
    dom.hintTierDots.innerHTML = dots;

    // Clear double-tap visual state
    if (clearConfirmPending) {
      dom.btnClear.className = 'act-btn act-clear confirming';
      dom.iconClear.innerHTML = Art.getIconSvg('clear_white');
      dom.clearConfirmBadge.className = 'clear-confirm-badge';
    } else {
      dom.btnClear.className = 'act-btn act-clear';
      dom.iconClear.innerHTML = Art.getIconSvg('clear');
      dom.clearConfirmBadge.className = 'clear-confirm-badge hidden';
    }
  }

  /* ================= QUEUE EDITING & CARD MINI-MENU ================= */
  function addCommand(cmd) {
    AudioFX.unlock();
    if (isRunning) return;
    if (queue.length >= maxSlots) return;

    autoResetBeforeEdit();
    clearHintState();
    closeCardPopover();
    resetClearConfirm();

    queue.push({ cmd: cmd, repeat: 1 });
    AudioFX.playTap(cmd);
    renderAll();
  }

  function undoLastCommand() {
    AudioFX.unlock();
    if (isRunning || queue.length === 0) return;

    autoResetBeforeEdit();
    clearHintState();
    closeCardPopover();
    resetClearConfirm();

    queue.pop();
    AudioFX.playUndo();
    renderAll();
  }

  function handleClearTap() {
    AudioFX.unlock();
    if (isRunning || queue.length === 0) return;

    // Protect kids from accidental clear when 4+ cards are placed
    if (queue.length >= 4 && !clearConfirmPending) {
      clearConfirmPending = true;
      AudioFX.playUndo();
      renderActionButtons();
      if (clearConfirmTimer) clearTimeout(clearConfirmTimer);
      clearConfirmTimer = setTimeout(function () {
        clearConfirmPending = false;
        clearConfirmTimer = null;
        renderActionButtons();
      }, 2600);
      return;
    }

    autoResetBeforeEdit();
    clearHintState();
    closeCardPopover();
    resetClearConfirm();

    queue = [];
    AudioFX.playClear();
    renderAll();
  }

  function resetClearConfirm() {
    clearConfirmPending = false;
    if (clearConfirmTimer) {
      clearTimeout(clearConfirmTimer);
      clearConfirmTimer = null;
    }
  }

  function openCardPopover(slotIdx) {
    if (isRunning || slotIdx < 0 || slotIdx >= queue.length) return;
    editingSlotIndex = slotIdx;
    var item = queue[slotIdx];
    var fireAllowed = isFireAllowedInPalette();
    var repeatAllowed = isRepeatEnabledForLevel() && Engine.isDir(item.cmd);

    var cmds = fireAllowed ? ['LEFT', 'UP', 'DOWN', 'RIGHT', 'FIRE'] : ['LEFT', 'UP', 'DOWN', 'RIGHT'];
    var suggestedCmd = (hintTier >= 1 && activeHint && activeHint.status === 'MISTAKE' &&
      activeHint.divergingSlot === slotIdx && activeHint.nextCmd) ? activeHint.nextCmd : null;
    var replaceHtml = [];
    for (var i = 0; i < cmds.length; i++) {
      var c = cmds[i];
      var pCls = 'pop-btn cmd-' + c + (suggestedCmd === c ? ' hint-target' : '');
      replaceHtml.push(
        '<button type="button" class="' + pCls + '" data-pop-replace="' + c + '" aria-label="Change to ' + c + '">' +
          Art.getCommandIconSvg(c) +
        '</button>'
      );
    }
    dom.popoverReplaceRow.innerHTML = replaceHtml.join('');

    var actionsHtml = [];
    if (repeatAllowed) {
      actionsHtml.push(
        '<button type="button" class="pop-btn pop-repeat" data-pop-action="repeat" aria-label="Cycle Repeat">×' + item.repeat + '</button>'
      );
    }
    actionsHtml.push(
      '<button type="button" class="pop-btn pop-delete" data-pop-action="delete" aria-label="Remove Card">' + Art.getIconSvg('clear') + '</button>'
    );
    actionsHtml.push(
      '<button type="button" class="pop-btn pop-close" data-pop-action="close" aria-label="Done">' + Art.getIconSvg('check') + '</button>'
    );
    dom.popoverActionsRow.innerHTML = actionsHtml.join('');

    dom.cardPopover.className = 'card-popover';
    renderTray();
  }

  function closeCardPopover() {
    editingSlotIndex = -1;
    if (dom.cardPopover) {
      dom.cardPopover.className = 'card-popover hidden';
    }
  }

  function replaceEditingCard(newCmd) {
    if (editingSlotIndex < 0 || editingSlotIndex >= queue.length) return;
    autoResetBeforeEdit();
    clearHintState();
    resetClearConfirm();

    var prevRep = queue[editingSlotIndex].repeat || 1;
    queue[editingSlotIndex] = {
      cmd: newCmd,
      repeat: Engine.isDir(newCmd) ? prevRep : 1
    };
    AudioFX.playTap(newCmd);
    closeCardPopover();
    renderAll();
  }

  function cycleEditingCardRepeat() {
    if (editingSlotIndex < 0 || editingSlotIndex >= queue.length) return;
    var item = queue[editingSlotIndex];
    if (!Engine.isDir(item.cmd)) return;

    autoResetBeforeEdit();
    clearHintState();
    resetClearConfirm();

    item.repeat = (item.repeat % 3) + 1;
    AudioFX.playTap(item.cmd);
    openCardPopover(editingSlotIndex);
    renderPlayBoard(false);
    renderTray();
    renderActionButtons();
  }

  function deleteEditingCard() {
    if (editingSlotIndex < 0 || editingSlotIndex >= queue.length) return;
    autoResetBeforeEdit();
    clearHintState();
    resetClearConfirm();

    queue.splice(editingSlotIndex, 1);
    AudioFX.playUndo();
    closeCardPopover();
    renderAll();
  }

  /* ================= PLAYBACK & STEP EXECUTION ================= */
  function getStepDurationMs() {
    return SPEED_MS[data.settings.speed] || 650;
  }

  function stopPlayback(clearActive) {
    isRunning = false;
    if (playTimer !== null) {
      clearTimeout(playTimer);
      playTimer = null;
    }
    cancelFxClearTimer();
    if (clearActive) {
      activeSlotIndex = -1;
      activeRepeatText = '';
    }
  }

  function startPlaySequence() {
    AudioFX.unlock();
    if (isRunning) {
      stopPlayback(true);
      resetTigeyToStart();
      renderAll();
      return;
    }
    if (queue.length === 0) return;

    closeCardPopover();
    clearHintState();
    resetClearConfirm();
    hideWinOverlay();
    Confetti.stop();

    resetTigeyToStart();
    playSteps = Engine.expandQueue(queue);
    playCursor = 0;
    isRunning = true;
    hasSteppedOrRun = true;

    renderAll();
    // Slight initial beat before step 1 so kids see Tigey ready at start
    playTimer = setTimeout(runNextPlayStep, 140);
  }

  function runNextPlayStep() {
    if (!isRunning) return;
    if (playCursor >= playSteps.length) {
      stopPlayback(true);
      tigeyMood = 'normal';
      tigeyAnim = 'idle';
      boardFx = null;
      renderAll();
      return;
    }

    var step = playSteps[playCursor];
    playCursor++;
    var outcome = executeSingleStep(step);

    if (outcome === 'BONK' || outcome === 'WIN') {
      stopPlayback(false);
      if (outcome === 'BONK') {
        activeSlotIndex = -1;
        activeRepeatText = '';
      }
      renderActionButtons();
      renderPalette();
      renderTray();
      return;
    }

    playTimer = setTimeout(runNextPlayStep, getStepDurationMs());
  }

  function runSingleManualStep() {
    AudioFX.unlock();
    if (isRunning || queue.length === 0) return;

    closeCardPopover();
    clearHintState();
    resetClearConfirm();

    var steps = Engine.expandQueue(queue);
    if (simState.bonked || simState.won || stepCursor >= steps.length) {
      hideWinOverlay();
      Confetti.stop();
      resetTigeyToStart();
    }

    var step = steps[stepCursor];
    stepCursor++;
    hasSteppedOrRun = true;
    executeSingleStep(step);
  }

  function executeSingleStep(step) {
    activeSlotIndex = step.slotIndex;
    activeRepeatText = step.repeatTotal > 1 ? (step.repeatIndex + '/' + step.repeatTotal) : '';
    bonkedSlotIndex = -1;
    boardFx = null;
    wobbleObsIdx = -1;

    var res = Engine.simulateStep(currentLevel, simState, step.cmd);
    simState = res.state;

    if (res.event === 'MOVE') {
      slideFrom = { row: res.fromRow, col: res.fromCol };
      tigeyMood = 'normal';
      tigeyAnim = 'idle';
      AudioFX.playStep(res.dir);
      renderPlayBoard(true);
      renderTray();
      renderActionButtons();
      return 'MOVE';
    }

    if (res.event === 'WIN') {
      slideFrom = { row: res.fromRow, col: res.fromCol };
      tigeyMood = 'happy';
      tigeyAnim = 'dancing';
      AudioFX.playStep(res.dir);
      renderPlayBoard(true);
      renderTray();
      renderActionButtons();
      handleLevelWin();
      return 'WIN';
    }

    if (res.event === 'MELT') {
      cancelFxClearTimer();
      tigeyMood = 'fire';
      tigeyAnim = 'breathing-fire';
      boardFx = {
        kind: 'MELT',
        fromRow: res.fromRow,
        fromCol: res.fromCol,
        row: res.targetRow,
        col: res.targetCol,
        dir: res.dir,
        theme: currentLevel.theme
      };
      var meltBit = (res.obstacleIndex !== undefined) ? (1 << res.obstacleIndex) : 0;
      if (meltBit && (levelMeltedEverMask & meltBit) === 0) {
        levelMeltedEverMask |= meltBit;
        data.progress.obstaclesMelted = (data.progress.obstaclesMelted || 0) + 1;
        Store.save(data);
      }
      AudioFX.playMelt(currentLevel.theme);
      renderPlayBoard(false);
      renderTray();
      renderActionButtons();
      if (!isRunning) {
        fxClearTimer = setTimeout(function () {
          fxClearTimer = null;
          if (!isRunning && simState && !simState.won && !simState.bonked) {
            tigeyMood = 'normal';
            tigeyAnim = 'idle';
            boardFx = null;
            renderPlayBoard(false);
          }
        }, 480);
      }
      return 'MELT';
    }

    if (res.event === 'PUFF') {
      cancelFxClearTimer();
      tigeyMood = 'fire';
      tigeyAnim = 'breathing-fire';
      boardFx = {
        kind: 'PUFF',
        fromRow: res.fromRow,
        fromCol: res.fromCol,
        row: res.targetRow,
        col: res.targetCol,
        dir: res.dir
      };
      AudioFX.playPuff();
      renderPlayBoard(false);
      renderTray();
      renderActionButtons();
      if (!isRunning) {
        fxClearTimer = setTimeout(function () {
          fxClearTimer = null;
          if (!isRunning && simState && !simState.won && !simState.bonked) {
            tigeyMood = 'normal';
            tigeyAnim = 'idle';
            boardFx = null;
            renderPlayBoard(false);
          }
        }, 480);
      }
      return 'PUFF';
    }

    if (res.event === 'BONK') {
      tigeyMood = 'bonk';
      tigeyAnim = 'bonk-' + res.dir;
      bonkedSlotIndex = step.slotIndex;
      if (res.bonkReason === 'FIREABLE' && res.obstacleIndex !== undefined) {
        wobbleObsIdx = res.obstacleIndex;
      }
      AudioFX.playBonk();
      renderPlayBoard(false);
      renderTray();
      renderActionButtons();
      return 'BONK';
    }

    return 'NOOP';
  }

  /* ================= WIN CELEBRATION & PROGRESSION ================= */
  function handleLevelWin() {
    var expandedSteps = Engine.expandQueue(queue);
    var usedSteps = expandedSteps.length;
    var isOptimal = (usedSteps <= currentLevel.optimalLength);
    var newlyUnlocked = [];

    // Award stars, streak, unlocks & progression once per level (replays still celebrate!)
    if (!levelAlreadyWon) {
      levelAlreadyWon = true;
      data.progress.totalWins = (data.progress.totalWins || 0) + 1;
      data.progress.stars = (data.progress.stars || 0) + (isOptimal ? 2 : 1);
      data.progress.winStreak = (data.progress.winStreak || 0) + 1;
      if (data.progress.winStreak > (data.progress.bestStreak || 0)) {
        data.progress.bestStreak = data.progress.winStreak;
      }
      if (isOptimal) {
        data.progress.optimalWins = (data.progress.optimalWins || 0) + 1;
      }
      if (currentLevel.targetSteps > (data.progress.highestStepWon || 0)) {
        data.progress.highestStepWon = currentLevel.targetSteps;
      }
      if (isCustomPlay) {
        data.progress.customPlayed = (data.progress.customPlayed || 0) + 1;
      } else if (data.settings.stepMode === 'auto') {
        data.progress.winsAtStep = (data.progress.winsAtStep || 0) + 1;
        if (data.progress.winsAtStep >= 2 && data.progress.currentStep < 8) {
          data.progress.currentStep += 1;
          data.progress.winsAtStep = 0;
        }
      }

      newlyUnlocked = Store.evaluateFriendUnlocks(data);
      Store.save(data);
      renderTopBar();
    }

    // Audio fanfare + full-screen confetti shower (cancellable if user navigates away!)
    cancelPendingWinTimers();
    winDelayTimer = setTimeout(function () {
      winDelayTimer = null;
      if (mode !== 'PLAY' || !simState || !simState.won) return;
      AudioFX.playWin();
      Confetti.burst(data.settings.reducedMotion);
      if (newlyUnlocked.length > 0) {
        unlockSoundTimer = setTimeout(function () {
          unlockSoundTimer = null;
          AudioFX.playUnlock();
        }, 420);
      }
      showWinOverlay(isOptimal, newlyUnlocked.length > 0 ? newlyUnlocked[0] : null);
    }, 220);
  }

  function showWinOverlay(isOptimal, unlockedFriend) {
    var starsHtml = '<div class="win-star-item">' + Art.getIconSvg('smiling_star') + '</div>';
    if (isOptimal) {
      starsHtml += '<div class="win-star-item">' + Art.getIconSvg('sparkle_flame') + '</div>';
    }
    dom.winStars.innerHTML = starsHtml;

    if (unlockedFriend) {
      dom.winUnlockArt.innerHTML = Art.getFriendSvg(unlockedFriend.id, true);
      dom.winUnlock.className = 'win-unlock';
    } else {
      dom.winUnlock.className = 'win-unlock hidden';
    }

    dom.winOverlay.className = 'win-overlay';
  }

  function hideWinOverlay() {
    cancelPendingWinTimers();
    if (dom.winOverlay) {
      dom.winOverlay.className = 'win-overlay hidden';
    }
  }

  /* ================= TWO-TIER SMART HINTS ================= */
  function handleHintTap() {
    AudioFX.unlock();
    if (isRunning || (simState && simState.won)) return;

    // If Tigey previously ran/bonked, reset Tigey visually to Start before hinting
    autoResetBeforeEdit();
    closeCardPopover();

    activeHint = Engine.computeHint(currentLevel, queue);
    if (activeHint.status === 'READY_TO_PLAY') {
      hintTier = 1;
    } else {
      hintTier = hintTier < 2 ? hintTier + 1 : 2;
    }

    AudioFX.playHint();
    renderPlayBoard(false);
    renderPalette();
    renderTray();
    renderActionButtons();
  }

  function clearHintState() {
    hintTier = 0;
    activeHint = null;
  }

  /* ================= FRIEND ALBUM ================= */
  function openAlbumModal() {
    AudioFX.unlock();
    closeCardPopover();
    Store.markAllFriendsSeen(data);
    renderTopBar();
    renderAlbumGrid();
    dom.albumModal.className = 'modal-backdrop';
  }

  function closeAlbumModal() {
    dom.albumModal.className = 'modal-backdrop hidden';
  }

  function renderAlbumGrid() {
    var unlockedList = data.friends.unlocked || [];
    dom.albumProgressPill.textContent = unlockedList.length + ' / ' + Store.FRIENDS_CATALOG.length;

    var html = [];
    for (var i = 0; i < Store.FRIENDS_CATALOG.length; i++) {
      var f = Store.FRIENDS_CATALOG[i];
      var unlocked = unlockedList.indexOf(f.id) !== -1;
      var clueIconName = f.clueIcon === 'fire' ? 'streak' : (f.clueIcon === 'sparkle' ? 'sparkle' : (f.clueIcon === 'rainbow' ? 'rainbow_mini' : 'star'));
      var clueHtml = unlocked
        ? Art.getIconSvg('star') + '<span>✓</span>'
        : Art.getIconSvg(clueIconName) + '<span>×' + f.clueCount + '</span>';

      html.push(
        '<div class="album-card ' + (unlocked ? 'unlocked' : 'locked') + '" data-friend-id="' + f.id + '" aria-label="' + f.name + '">' +
          '<div class="album-art">' + Art.getFriendSvg(f.id, unlocked) + '</div>' +
          '<div class="album-clue">' + clueHtml + '</div>' +
        '</div>'
      );
    }
    dom.albumGrid.innerHTML = html.join('');
  }

  /* ================= BUILD A MAZE MODE ================= */
  function initBuilderBoard(rows, cols) {
    builderSize = { rows: rows, cols: cols };
    builderGrid = [];
    for (var r = 0; r < rows; r++) {
      var rowArr = [];
      for (var c = 0; c < cols; c++) {
        rowArr.push(Engine.TILES.FLOOR);
      }
      builderGrid.push(rowArr);
    }
    builderStart = { row: Math.floor(rows / 2), col: 0 };
    builderGoal = { row: Math.floor(rows / 2), col: cols - 1 };
    builderFacing = 'RIGHT';
    builderGrid[builderGoal.row][builderGoal.col] = Engine.TILES.GOAL;
    evaluateBuilderBoard();
  }

  function enterBuilderMode() {
    AudioFX.unlock();
    stopPlayback(true);
    Confetti.stop();
    hideWinOverlay();
    closeCardPopover();

    if (mode === 'BUILDER') {
      exitBuilderMode();
      return;
    }

    mode = 'BUILDER';
    dom.playView.className = 'main-area hidden';
    dom.builderView.className = 'main-area builder-view';
    dom.btnBuilder.className = 'icon-btn builder-btn active';

    evaluateBuilderBoard();
    renderBuilderAll();
    updateViewportLayout();
  }

  function exitBuilderMode() {
    mode = 'PLAY';
    dom.builderView.className = 'main-area builder-view hidden';
    dom.playView.className = 'main-area';
    dom.btnBuilder.className = 'icon-btn builder-btn';
    renderAll();
    updateViewportLayout();
  }

  function evaluateBuilderBoard() {
    var theme = pickTheme();
    builderEval = Engine.createLevelFromGrid(builderGrid, builderStart, builderGoal, builderFacing, theme);
  }

  function renderBuilderAll() {
    renderBuilderBoard();
    renderBuilderControls();
    renderSavedSlots();
  }

  function renderBuilderBoard() {
    var rows = builderSize.rows;
    var cols = builderSize.cols;
    var vbW = cols * 100;
    var vbH = rows * 100;
    var theme = builderEval ? builderEval.theme : 'ice';

    var parts = [];
    parts.push('<svg class="board-svg" id="builder-board-svg" viewBox="0 0 ' + vbW + ' ' + vbH + '" xmlns="http://www.w3.org/2000/svg">');

    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var fill = ((r + c) % 2 === 0) ? '#F7EED6' : '#ECE0BF';
        var tx = c * 100;
        var ty = r * 100;
        parts.push('<g class="builder-cell" data-bcell="' + r + ',' + c + '">');
        parts.push('<rect x="' + tx + '" y="' + ty + '" width="100" height="100" fill="' + fill + '"/>');
        parts.push('<rect x="' + (tx + 2) + '" y="' + (ty + 2) + '" width="96" height="96" rx="10" fill="none" stroke="#DCCBA3" stroke-width="2"/>');

        var tile = builderGrid[r][c];
        if (r === builderGoal.row && c === builderGoal.col) {
          parts.push('<g transform="translate(' + tx + ',' + ty + ')">' + Art.getRainbowGoalSvg() + '</g>');
        } else if (tile === Engine.TILES.WALL) {
          parts.push('<g transform="translate(' + tx + ',' + ty + ')">' + Art.getWallSvg(r * 5 + c) + '</g>');
        } else if (tile === Engine.TILES.FIREABLE) {
          parts.push('<g transform="translate(' + tx + ',' + ty + ')">' + Art.getObstacleSvg(theme) + '</g>');
        }

        if (r === builderStart.row && c === builderStart.col) {
          parts.push('<g transform="translate(' + tx + ',' + ty + ')">' + Art.getTigeySvg(builderFacing, 'normal') + '</g>');
        }
        parts.push('</g>');
      }
    }

    parts.push('</svg>');
    dom.builderSvgWrap.innerHTML = parts.join('');
    sizeBoardContainer(dom.builderStage, dom.builderSvgWrap, rows, cols);
  }

  function renderBuilderControls() {
    var solvable = builderEval && builderEval.solvable && builderEval.optimalLength >= 1;
    if (solvable) {
      dom.builderStatusPill.className = 'builder-status-pill solvable';
      dom.builderStatusIcon.innerHTML = Art.getIconSvg('check');
      dom.builderStatusSteps.textContent = String(builderEval.optimalLength);
    } else {
      dom.builderStatusPill.className = 'builder-status-pill';
      dom.builderStatusIcon.innerHTML = Art.getIconSvg('waving_paw');
      dom.builderStatusSteps.textContent = '';
    }
    dom.btnBuilderPlay.disabled = !solvable;

    // Highlight active size button
    var sizes = ['4x3', '5x4', '6x5'];
    var activeSizeKey = builderSize.cols + 'x' + builderSize.rows;
    for (var i = 0; i < sizes.length; i++) {
      var sb = $('size-' + sizes[i]);
      if (sb) {
        sb.className = (sizes[i] === activeSizeKey) ? 'size-btn active' : 'size-btn';
      }
    }

    // Sync fireable painter tool icon with active obstacle theme
    var activeTheme = builderEval ? builderEval.theme : pickTheme();
    $('tool-FIREABLE').innerHTML = '<svg viewBox="0 0 100 100">' + Art.getObstacleSvg(activeTheme) + '</svg>';

    // Highlight active tool button
    var tools = ['START', 'GOAL', 'WALL', 'FIREABLE', 'FLOOR'];
    for (var t = 0; t < tools.length; t++) {
      var tb = $('tool-' + tools[t]);
      if (tb) {
        tb.className = (tools[t] === builderTool) ? 'tool-btn active' : 'tool-btn';
      }
    }
  }

  function renderSavedSlots() {
    var html = [];
    for (var i = 0; i < 4; i++) {
      var saved = data.customMazes[i];
      var occCls = saved ? 'saved-slot occupied' : 'saved-slot';
      var saveCls = (i === lastSavedSlot) ? 'saved-slot-save just-saved' : 'saved-slot-save';
      var label = saved ? ('★ ' + (i + 1)) : String(i + 1);
      html.push(
        '<div class="saved-slot-box">' +
          '<button type="button" class="' + occCls + '" data-load-slot="' + i + '" aria-label="Load Slot ' + (i + 1) + '">' + label + '</button>' +
          '<button type="button" class="' + saveCls + '" data-save-slot="' + i + '" aria-label="Save to Slot ' + (i + 1) + '">' +
            Art.getIconSvg(i === lastSavedSlot ? 'check' : 'save') +
          '</button>' +
        '</div>'
      );
    }
    dom.savedSlotsRow.innerHTML = html.join('');
  }

  function countBuilderFireables() {
    var count = 0;
    for (var r = 0; r < builderSize.rows; r++) {
      for (var c = 0; c < builderSize.cols; c++) {
        if (builderGrid[r][c] === Engine.TILES.FIREABLE) count++;
      }
    }
    return count;
  }

  function paintBuilderCell(r, c) {
    AudioFX.unlock();
    var isStart = (r === builderStart.row && c === builderStart.col);
    var isGoal = (r === builderGoal.row && c === builderGoal.col);

    if (builderTool === 'START') {
      if (isGoal) return;
      if (isStart) {
        // Rotate facing clockwise when tapping Tigey again!
        var rotOrder = ['RIGHT', 'DOWN', 'LEFT', 'UP'];
        var idx = rotOrder.indexOf(builderFacing);
        builderFacing = rotOrder[(idx + 1) % 4];
      } else {
        builderStart = { row: r, col: c };
        builderGrid[r][c] = Engine.TILES.FLOOR;
      }
    } else if (builderTool === 'GOAL') {
      if (isStart) return;
      builderGrid[builderGoal.row][builderGoal.col] = Engine.TILES.FLOOR;
      builderGoal = { row: r, col: c };
      builderGrid[r][c] = Engine.TILES.GOAL;
    } else if (builderTool === 'WALL') {
      if (isStart || isGoal) return;
      builderGrid[r][c] = (builderGrid[r][c] === Engine.TILES.WALL) ? Engine.TILES.FLOOR : Engine.TILES.WALL;
    } else if (builderTool === 'FIREABLE') {
      if (isStart || isGoal) return;
      if (builderGrid[r][c] === Engine.TILES.FIREABLE) {
        builderGrid[r][c] = Engine.TILES.FLOOR;
      } else if (countBuilderFireables() < MAX_BUILDER_FIREABLES) {
        builderGrid[r][c] = Engine.TILES.FIREABLE;
      }
    } else if (builderTool === 'FLOOR') {
      if (!isStart && !isGoal) {
        builderGrid[r][c] = Engine.TILES.FLOOR;
      }
    }

    AudioFX.playPaint();
    evaluateBuilderBoard();
    renderBuilderAll();
  }

  function saveCustomSlot(slotIdx) {
    AudioFX.unlock();
    data.customMazes[slotIdx] = {
      rows: builderSize.rows,
      cols: builderSize.cols,
      grid: Engine.cloneGrid(builderGrid),
      start: { row: builderStart.row, col: builderStart.col },
      goal: { row: builderGoal.row, col: builderGoal.col },
      initialFacing: builderFacing,
      theme: builderEval ? builderEval.theme : 'ice'
    };
    Store.save(data);
    AudioFX.playHint();
    lastSavedSlot = slotIdx;
    renderSavedSlots();
    if (savedSlotFlashTimer) clearTimeout(savedSlotFlashTimer);
    savedSlotFlashTimer = setTimeout(function () {
      lastSavedSlot = -1;
      savedSlotFlashTimer = null;
      renderSavedSlots();
    }, 900);
  }

  function loadCustomSlot(slotIdx) {
    AudioFX.unlock();
    var saved = data.customMazes[slotIdx];
    if (!saved) return;
    builderSize = { rows: saved.rows, cols: saved.cols };
    builderGrid = Engine.cloneGrid(saved.grid);
    builderStart = { row: saved.start.row, col: saved.start.col };
    builderGoal = { row: saved.goal.row, col: saved.goal.col };
    builderFacing = saved.initialFacing || 'RIGHT';
    AudioFX.playPaint();
    evaluateBuilderBoard();
    renderBuilderAll();
    updateViewportLayout();
  }

  /* ================= HIDDEN PARENT MENU (2s PRESS & HOLD) ================= */
  var holdActive = false;
  var holdStart = 0;
  var holdRaf = null;
  var lastTouchTime = 0;
  var HOLD_MS = 2000;
  var RING_CIRC = 126;

  function startParentHold(fromTouch) {
    if (fromTouch) {
      lastTouchTime = Date.now();
    } else if (Date.now() - lastTouchTime < 700) {
      return; // Ignore synthetic mouse event after touch
    }
    AudioFX.unlock();
    holdActive = true;
    holdStart = Date.now();
    dom.btnParent.className = 'icon-btn parent-btn holding';
    animateHoldRing();
  }

  function animateHoldRing() {
    if (!holdActive) return;
    var elapsed = Date.now() - holdStart;
    var pct = Math.min(1, elapsed / HOLD_MS);
    dom.parentHoldRing.style.strokeDashoffset = String(RING_CIRC * (1 - pct));
    if (pct >= 1) {
      cancelParentHold();
      openParentModal();
      return;
    }
    holdRaf = requestAnimationFrame(animateHoldRing);
  }

  function cancelParentHold() {
    holdActive = false;
    if (holdRaf !== null) {
      cancelAnimationFrame(holdRaf);
      holdRaf = null;
    }
    dom.btnParent.className = 'icon-btn parent-btn';
    dom.parentHoldRing.style.strokeDashoffset = String(RING_CIRC);
  }

  function openParentModal() {
    closeCardPopover();
    resetParentResetConfirm();
    renderParentModal();
    dom.parentModal.className = 'modal-backdrop';
  }

  function closeParentModal() {
    resetParentResetConfirm();
    dom.parentModal.className = 'modal-backdrop hidden';
  }

  function resetParentResetConfirm() {
    parentResetConfirming = false;
    if (parentResetTimer) {
      clearTimeout(parentResetTimer);
      parentResetTimer = null;
    }
    if (dom.btnParentReset) {
      dom.btnParentReset.className = 'parent-action-btn danger';
      dom.btnParentReset.textContent = 'Reset Progress';
    }
  }

  function renderParentModal() {
    var s = data.settings;
    var stepBtns = dom.parentStepsRow.querySelectorAll('.seg-btn');
    for (var i = 0; i < stepBtns.length; i++) {
      var val = stepBtns[i].getAttribute('data-step');
      stepBtns[i].className = (String(s.stepMode) === val) ? 'seg-btn active' : 'seg-btn';
    }

    dom.toggleFire.className = s.allowFire ? 'toggle-btn on' : 'toggle-btn';
    dom.toggleFire.textContent = s.allowFire ? 'ON' : 'OFF';

    var repBtns = dom.parentRepeatRow.querySelectorAll('.seg-btn');
    for (var r = 0; r < repBtns.length; r++) {
      repBtns[r].className = (repBtns[r].getAttribute('data-repeat') === s.repeatMode) ? 'seg-btn active' : 'seg-btn';
    }

    var spdBtns = dom.parentSpeedRow.querySelectorAll('.seg-btn');
    for (var p = 0; p < spdBtns.length; p++) {
      spdBtns[p].className = (spdBtns[p].getAttribute('data-speed') === s.speed) ? 'seg-btn active' : 'seg-btn';
    }

    var thmBtns = dom.parentThemeRow.querySelectorAll('.seg-btn');
    for (var t = 0; t < thmBtns.length; t++) {
      thmBtns[t].className = (thmBtns[t].getAttribute('data-theme') === s.theme) ? 'seg-btn active' : 'seg-btn';
    }

    dom.toggleSound.className = !s.muted ? 'toggle-btn on' : 'toggle-btn';
    dom.toggleSound.textContent = !s.muted ? 'ON' : 'OFF';

    dom.toggleMotion.className = s.reducedMotion ? 'toggle-btn on' : 'toggle-btn';
    dom.toggleMotion.textContent = s.reducedMotion ? 'ON' : 'OFF';
  }

  /* ================= EVENT BINDING ================= */
  function bindEvents() {
    // Viewport resize & orientationchange for Safari iOS toolbars
    root.addEventListener('resize', updateViewportLayout, false);
    root.addEventListener('orientationchange', function () {
      setTimeout(updateViewportLayout, 120);
      setTimeout(updateViewportLayout, 350);
    }, false);

    // Command palette buttons
    var cmds = ['LEFT', 'UP', 'DOWN', 'RIGHT', 'FIRE'];
    for (var i = 0; i < cmds.length; i++) {
      (function (cmd) {
        dom.palBtns[cmd].addEventListener('click', function () {
          addCommand(cmd);
        }, false);
      })(cmds[i]);
    }

    // Action controls
    dom.btnPlay.addEventListener('click', startPlaySequence, false);
    dom.btnStep.addEventListener('click', runSingleManualStep, false);
    dom.btnUndo.addEventListener('click', undoLastCommand, false);
    dom.btnHint.addEventListener('click', handleHintTap, false);
    dom.btnClear.addEventListener('click', handleClearTap, false);

    // Tray slot delegation (tap placed card to open inline mini-menu)
    dom.traySlots.addEventListener('click', function (ev) {
      var target = ev.target;
      while (target && target !== dom.traySlots && !target.getAttribute('data-slot')) {
        target = target.parentNode;
      }
      if (!target || target === dom.traySlots) return;
      var slotIdx = parseInt(target.getAttribute('data-slot'), 10);
      if (isNaN(slotIdx) || slotIdx >= queue.length) return;
      ev.stopPropagation();
      if (editingSlotIndex === slotIdx) {
        closeCardPopover();
        renderTray();
      } else {
        openCardPopover(slotIdx);
      }
    }, false);

    // Popover delegation
    dom.cardPopover.addEventListener('click', function (ev) {
      ev.stopPropagation();
      var target = ev.target;
      while (target && target !== dom.cardPopover && !target.getAttribute('data-pop-replace') && !target.getAttribute('data-pop-action')) {
        target = target.parentNode;
      }
      if (!target || target === dom.cardPopover) return;
      var repCmd = target.getAttribute('data-pop-replace');
      if (repCmd) {
        replaceEditingCard(repCmd);
        return;
      }
      var act = target.getAttribute('data-pop-action');
      if (act === 'repeat') cycleEditingCardRepeat();
      else if (act === 'delete') deleteEditingCard();
      else if (act === 'close') { closeCardPopover(); renderTray(); }
    }, false);

    // Win celebration actions
    dom.btnWinReplay.addEventListener('click', function () {
      AudioFX.unlock();
      Confetti.stop();
      hideWinOverlay();
      resetTigeyToStart();
      renderAll();
    }, false);

    dom.btnWinNext.addEventListener('click', function () {
      AudioFX.unlock();
      Confetti.stop();
      hideWinOverlay();
      if (isCustomPlay) {
        enterBuilderMode();
      } else {
        loadNewAdventureLevel();
      }
    }, false);

    // Custom play back buttons
    dom.btnExitCustom.addEventListener('click', function () {
      AudioFX.unlock();
      loadNewAdventureLevel();
    }, false);

    dom.btnEditCustom.addEventListener('click', function () {
      enterBuilderMode();
    }, false);

    // Header buttons
    dom.btnAlbum.addEventListener('click', openAlbumModal, false);
    dom.btnCloseAlbum.addEventListener('click', closeAlbumModal, false);
    dom.albumModal.addEventListener('click', function (ev) {
      if (ev.target === dom.albumModal) closeAlbumModal();
    }, false);

    dom.btnBuilder.addEventListener('click', enterBuilderMode, false);

    dom.btnMute.addEventListener('click', function () {
      data.settings.muted = !data.settings.muted;
      AudioFX.setMuted(data.settings.muted);
      Store.save(data);
      if (!data.settings.muted) {
        AudioFX.unlock();
        AudioFX.playHint();
      }
      renderTopBar();
    }, false);

    // Close inline card popover when tapping outside tray/popover
    document.addEventListener('click', function (ev) {
      if (editingSlotIndex === -1) return;
      var t = ev.target;
      if (dom.cardPopover.contains(t) || dom.traySlots.contains(t)) return;
      closeCardPopover();
      renderTray();
    }, false);

    // Hidden 2-second press-and-hold Parent Menu (touch + mouse fallbacks, NO PointerEvent-only!)
    var passiveSupported = false;
    try {
      var testOpts = Object.defineProperty({}, 'passive', {
        get: function () { passiveSupported = true; return false; }
      });
      root.addEventListener('testpassive', null, testOpts);
      root.removeEventListener('testpassive', null, testOpts);
    } catch (e) {}

    dom.btnParent.addEventListener('touchstart', function (ev) {
      ev.preventDefault();
      startParentHold(true);
    }, passiveSupported ? { passive: false } : false);
    dom.btnParent.addEventListener('touchend', cancelParentHold, false);
    dom.btnParent.addEventListener('touchcancel', cancelParentHold, false);
    dom.btnParent.addEventListener('contextmenu', function (ev) {
      ev.preventDefault();
    }, false);
    dom.btnParent.addEventListener('mousedown', function () {
      startParentHold(false);
    }, false);
    dom.btnParent.addEventListener('mouseup', cancelParentHold, false);
    dom.btnParent.addEventListener('mouseleave', cancelParentHold, false);
    root.addEventListener('blur', cancelParentHold, false);
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) cancelParentHold();
    }, false);

    // Builder events
    dom.builderSvgWrap.addEventListener('click', function (ev) {
      var target = ev.target;
      while (target && target !== dom.builderSvgWrap && !target.getAttribute('data-bcell')) {
        target = target.parentNode;
      }
      if (!target || target === dom.builderSvgWrap) return;
      var parts = target.getAttribute('data-bcell').split(',');
      paintBuilderCell(parseInt(parts[0], 10), parseInt(parts[1], 10));
    }, false);

    var sizeMap = { 'size-4x3': [3, 4], 'size-5x4': [4, 5], 'size-6x5': [5, 6] };
    for (var sid in sizeMap) {
      if (Object.prototype.hasOwnProperty.call(sizeMap, sid)) {
        (function (id, dims) {
          $(id).addEventListener('click', function () {
            AudioFX.unlock();
            AudioFX.playPaint();
            initBuilderBoard(dims[0], dims[1]);
            renderBuilderAll();
            updateViewportLayout();
          }, false);
        })(sid, sizeMap[sid]);
      }
    }

    var tools = ['START', 'GOAL', 'WALL', 'FIREABLE', 'FLOOR'];
    for (var ti = 0; ti < tools.length; ti++) {
      (function (tl) {
        $('tool-' + tl).addEventListener('click', function () {
          AudioFX.unlock();
          builderTool = tl;
          AudioFX.playPaint();
          renderBuilderControls();
        }, false);
      })(tools[ti]);
    }

    dom.savedSlotsRow.addEventListener('click', function (ev) {
      var target = ev.target;
      while (target && target !== dom.savedSlotsRow && !target.getAttribute('data-load-slot') && !target.getAttribute('data-save-slot')) {
        target = target.parentNode;
      }
      if (!target || target === dom.savedSlotsRow) return;
      var loadIdx = target.getAttribute('data-load-slot');
      if (loadIdx !== null) {
        loadCustomSlot(parseInt(loadIdx, 10));
        return;
      }
      var saveIdx = target.getAttribute('data-save-slot');
      if (saveIdx !== null) {
        saveCustomSlot(parseInt(saveIdx, 10));
      }
    }, false);

    dom.btnBuilderPlay.addEventListener('click', function () {
      AudioFX.unlock();
      evaluateBuilderBoard();
      if (builderEval && builderEval.solvable && builderEval.optimalLength >= 1) {
        loadCustomLevel(builderEval);
      }
    }, false);

    dom.btnBuilderClear.addEventListener('click', function () {
      AudioFX.unlock();
      AudioFX.playClear();
      initBuilderBoard(builderSize.rows, builderSize.cols);
      renderBuilderAll();
    }, false);

    dom.btnBuilderBack.addEventListener('click', exitBuilderMode, false);

    // Parent modal events
    dom.btnCloseParent.addEventListener('click', closeParentModal, false);
    dom.parentModal.addEventListener('click', function (ev) {
      if (ev.target === dom.parentModal) closeParentModal();
    }, false);

    dom.parentStepsRow.addEventListener('click', function (ev) {
      var stepAttr = ev.target.getAttribute('data-step');
      if (!stepAttr) return;
      data.settings.stepMode = (stepAttr === 'auto') ? 'auto' : parseInt(stepAttr, 10);
      Store.save(data);
      renderParentModal();
      loadNewAdventureLevel();
    }, false);

    dom.toggleFire.addEventListener('click', function () {
      data.settings.allowFire = !data.settings.allowFire;
      Store.save(data);
      renderParentModal();
      loadNewAdventureLevel();
    }, false);

    dom.parentRepeatRow.addEventListener('click', function (ev) {
      var repAttr = ev.target.getAttribute('data-repeat');
      if (!repAttr) return;
      data.settings.repeatMode = repAttr;
      if (repAttr === 'off') {
        for (var qi = 0; qi < queue.length; qi++) {
          queue[qi].repeat = 1;
        }
      }
      Store.save(data);
      renderParentModal();
      renderTray();
    }, false);

    dom.parentSpeedRow.addEventListener('click', function (ev) {
      var spdAttr = ev.target.getAttribute('data-speed');
      if (!spdAttr) return;
      data.settings.speed = spdAttr;
      Store.save(data);
      renderParentModal();
    }, false);

    dom.parentThemeRow.addEventListener('click', function (ev) {
      var thmAttr = ev.target.getAttribute('data-theme');
      if (!thmAttr) return;
      data.settings.theme = thmAttr;
      Store.save(data);
      renderParentModal();
      if (currentLevel) {
        currentLevel.theme = pickTheme();
        renderPlayBoard(false);
      }
    }, false);

    dom.toggleSound.addEventListener('click', function () {
      data.settings.muted = !data.settings.muted;
      AudioFX.setMuted(data.settings.muted);
      Store.save(data);
      renderParentModal();
      renderTopBar();
    }, false);

    dom.toggleMotion.addEventListener('click', function () {
      data.settings.reducedMotion = !data.settings.reducedMotion;
      applyReducedMotion();
      Store.save(data);
      renderParentModal();
    }, false);

    dom.btnParentNewMaze.addEventListener('click', function () {
      closeParentModal();
      loadNewAdventureLevel();
    }, false);

    dom.btnParentReset.addEventListener('click', function () {
      if (!parentResetConfirming) {
        parentResetConfirming = true;
        dom.btnParentReset.className = 'parent-action-btn danger confirming';
        dom.btnParentReset.textContent = 'Tap Again to Reset';
        if (parentResetTimer) clearTimeout(parentResetTimer);
        parentResetTimer = setTimeout(resetParentResetConfirm, 3500);
        return;
      }
      data = Store.resetProgress(data);
      resetParentResetConfirm();
      closeParentModal();
      loadNewAdventureLevel();
    }, false);

    // Optional keyboard shortcuts for desktop play & accessibility
    document.addEventListener('keydown', function (ev) {
      var k = ev.key || '';
      if (k === 'Escape') {
        if (dom.parentModal.className.indexOf('hidden') === -1) { closeParentModal(); return; }
        if (dom.albumModal.className.indexOf('hidden') === -1) { closeAlbumModal(); return; }
        if (editingSlotIndex !== -1) { closeCardPopover(); renderTray(); return; }
        return;
      }
      if (mode !== 'PLAY') return;
      if (dom.albumModal.className.indexOf('hidden') === -1 || dom.parentModal.className.indexOf('hidden') === -1) return;

      var tag = ev.target && ev.target.tagName ? ev.target.tagName.toUpperCase() : '';
      var isBtnFocused = (tag === 'BUTTON' || tag === 'INPUT' || tag === 'SELECT');

      if (k === 'ArrowUp') { ev.preventDefault(); addCommand('UP'); }
      else if (k === 'ArrowDown') { ev.preventDefault(); addCommand('DOWN'); }
      else if (k === 'ArrowLeft') { ev.preventDefault(); addCommand('LEFT'); }
      else if (k === 'ArrowRight') { ev.preventDefault(); addCommand('RIGHT'); }
      else if (k === 'f' || k === 'F') {
        if (isFireAllowedInPalette()) { ev.preventDefault(); addCommand('FIRE'); }
      } else if ((k === 'Enter' || k === ' ') && !isBtnFocused) {
        if (dom.winOverlay.className.indexOf('hidden') === -1) {
          ev.preventDefault();
          dom.btnWinNext.click();
        } else if (queue.length > 0) {
          ev.preventDefault();
          startPlaySequence();
        }
      } else if (k === 'Backspace') {
        ev.preventDefault();
        undoLastCommand();
      }
    }, false);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, false);
  } else {
    init();
  }
})(typeof window !== 'undefined' ? window : this);
