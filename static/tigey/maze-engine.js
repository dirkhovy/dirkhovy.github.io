/* Tigey Meeowy — Maze Engine, Shared Simulator, State-Space BFS Solver, Generator & Smart Hints
 * Legacy Safari (iOS 12+) compatible ES5 JavaScript.
 */
(function (root) {
  'use strict';

  var TILES = {
    FLOOR: 0,
    WALL: 1,
    FIREABLE: 2,
    GOAL: 3
  };

  var DIRS = ['UP', 'DOWN', 'LEFT', 'RIGHT'];
  var DIR_INDEX = { UP: 0, DOWN: 1, LEFT: 2, RIGHT: 3 };
  var DIR_DELTA = {
    UP: [-1, 0],
    DOWN: [1, 0],
    LEFT: [0, -1],
    RIGHT: [0, 1]
  };

  function isDir(cmd) {
    return cmd === 'UP' || cmd === 'DOWN' || cmd === 'LEFT' || cmd === 'RIGHT';
  }

  function cloneGrid(grid) {
    var out = [];
    for (var r = 0; r < grid.length; r++) {
      out.push(grid[r].slice());
    }
    return out;
  }

  function coordKey(r, c) {
    return r + ',' + c;
  }

  function dirBetween(r1, c1, r2, c2) {
    if (r2 === r1 - 1 && c2 === c1) return 'UP';
    if (r2 === r1 + 1 && c2 === c1) return 'DOWN';
    if (r2 === r1 && c2 === c1 - 1) return 'LEFT';
    if (r2 === r1 && c2 === c1 + 1) return 'RIGHT';
    return null;
  }

  function indexObstacles(grid) {
    var obstacles = [];
    var obstacleMap = {};
    for (var r = 0; r < grid.length; r++) {
      for (var c = 0; c < grid[r].length; c++) {
        if (grid[r][c] === TILES.FIREABLE) {
          var idx = obstacles.length;
          obstacles.push({ row: r, col: c, index: idx });
          obstacleMap[coordKey(r, c)] = idx;
        }
      }
    }
    return { obstacles: obstacles, obstacleMap: obstacleMap };
  }

  function createInitialState(level) {
    return {
      row: level.start.row,
      col: level.start.col,
      facing: level.initialFacing,
      clearedMask: 0,
      won: (level.start.row === level.goal.row && level.start.col === level.goal.col),
      bonked: false
    };
  }

  /* Expand command queue [{cmd, repeat}] or ['UP', ...] into primitive steps */
  function expandQueue(queue) {
    var steps = [];
    if (!queue || !queue.length) return steps;
    for (var i = 0; i < queue.length; i++) {
      var item = queue[i];
      var cmd = typeof item === 'string' ? item : item.cmd;
      var rep = (typeof item === 'object' && item && item.repeat && isDir(cmd)) ? item.repeat : 1;
      if (rep < 1) rep = 1;
      if (rep > 3) rep = 3;
      for (var k = 0; k < rep; k++) {
        steps.push({
          cmd: cmd,
          slotIndex: i,
          repeatIndex: k + 1,
          repeatTotal: rep
        });
      }
    }
    return steps;
  }

  /* Shared single-step simulation used by UI playback, queue previews, hints, and tests
   * heroMode: 'CLEAR' (default: clears obstacle ahead in place) | 'FLY_ONTO' (owl: flies onto tile ahead, clearing obstacle in 1 step)
   */
  function simulateStep(level, state, cmd, heroMode) {
    var mode = heroMode || 'CLEAR';
    var rows = level.rows;
    var cols = level.cols;
    var r = state.row;
    var c = state.col;
    var f = state.facing;
    var mask = state.clearedMask;

    if (isDir(cmd)) {
      var d = DIR_DELTA[cmd];
      var nr = r + d[0];
      var nc = c + d[1];

      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) {
        return {
          state: { row: r, col: c, facing: f, clearedMask: mask, won: false, bonked: true },
          event: 'BONK',
          bonkReason: 'BOUNDS',
          dir: cmd,
          fromRow: r,
          fromCol: c,
          targetRow: nr,
          targetCol: nc
        };
      }

      var tile = level.grid[nr][nc];
      if (tile === TILES.WALL) {
        return {
          state: { row: r, col: c, facing: f, clearedMask: mask, won: false, bonked: true },
          event: 'BONK',
          bonkReason: 'WALL',
          dir: cmd,
          fromRow: r,
          fromCol: c,
          targetRow: nr,
          targetCol: nc
        };
      }

      if (tile === TILES.FIREABLE) {
        var obsIdx = level.obstacleMap[coordKey(nr, nc)];
        if (obsIdx !== undefined && ((mask & (1 << obsIdx)) === 0)) {
          return {
            state: { row: r, col: c, facing: f, clearedMask: mask, won: false, bonked: true },
            event: 'BONK',
            bonkReason: 'FIREABLE',
            obstacleIndex: obsIdx,
            dir: cmd,
            fromRow: r,
            fromCol: c,
            targetRow: nr,
            targetCol: nc
          };
        }
      }

      var won = (nr === level.goal.row && nc === level.goal.col);
      return {
        state: { row: nr, col: nc, facing: cmd, clearedMask: mask, won: won, bonked: false },
        event: won ? 'WIN' : 'MOVE',
        dir: cmd,
        fromRow: r,
        fromCol: c,
        toRow: nr,
        toCol: nc
      };
    }

    if (cmd === 'FIRE') {
      var fd = DIR_DELTA[f];
      var fr = r + fd[0];
      var fc = c + fd[1];

      if (mode === 'FLY_ONTO') {
        if (fr >= 0 && fr < rows && fc >= 0 && fc < cols) {
          var targetTile = level.grid[fr][fc];
          if (targetTile === TILES.FIREABLE) {
            var owlObsIdx = level.obstacleMap[coordKey(fr, fc)];
            if (owlObsIdx !== undefined && ((mask & (1 << owlObsIdx)) === 0)) {
              var clearedNext = mask | (1 << owlObsIdx);
              return {
                state: { row: fr, col: fc, facing: f, clearedMask: clearedNext, won: false, bonked: false },
                event: 'FLY_ONTO',
                dir: f,
                fromRow: r,
                fromCol: c,
                toRow: fr,
                toCol: fc,
                targetRow: fr,
                targetCol: fc,
                obstacleIndex: owlObsIdx
              };
            }
            return {
              state: { row: fr, col: fc, facing: f, clearedMask: mask, won: false, bonked: false },
              event: 'FLY_MOVE',
              dir: f,
              fromRow: r,
              fromCol: c,
              toRow: fr,
              toCol: fc,
              targetRow: fr,
              targetCol: fc
            };
          }
          if (targetTile === TILES.FLOOR || targetTile === TILES.GOAL) {
            var flyWon = (fr === level.goal.row && fc === level.goal.col);
            return {
              state: { row: fr, col: fc, facing: f, clearedMask: mask, won: flyWon, bonked: false },
              event: flyWon ? 'WIN' : 'FLY_MOVE',
              isFly: true,
              dir: f,
              fromRow: r,
              fromCol: c,
              toRow: fr,
              toCol: fc,
              targetRow: fr,
              targetCol: fc
            };
          }
        }
        return {
          state: { row: r, col: c, facing: f, clearedMask: mask, won: false, bonked: false },
          event: 'PUFF',
          dir: f,
          fromRow: r,
          fromCol: c,
          targetRow: fr,
          targetCol: fc
        };
      }

      if (fr >= 0 && fr < rows && fc >= 0 && fc < cols && level.grid[fr][fc] === TILES.FIREABLE) {
        var fObsIdx = level.obstacleMap[coordKey(fr, fc)];
        if (fObsIdx !== undefined && ((mask & (1 << fObsIdx)) === 0)) {
          var nextMask = mask | (1 << fObsIdx);
          return {
            state: { row: r, col: c, facing: f, clearedMask: nextMask, won: false, bonked: false },
            event: 'MELT',
            dir: f,
            fromRow: r,
            fromCol: c,
            targetRow: fr,
            targetCol: fc,
            obstacleIndex: fObsIdx
          };
        }
      }

      return {
        state: { row: r, col: c, facing: f, clearedMask: mask, won: false, bonked: false },
        event: 'PUFF',
        dir: f,
        fromRow: r,
        fromCol: c,
        targetRow: fr,
        targetCol: fc
      };
    }

    return {
      state: { row: r, col: c, facing: f, clearedMask: mask, won: state.won, bonked: false },
      event: 'NOOP',
      dir: f,
      fromRow: r,
      fromCol: c
    };
  }

  /* Simulate entire queue and also collect facing direction for each action card slot */
  function simulateQueue(level, queue, heroMode) {
    var mode = heroMode || level.heroMode || 'CLEAR';
    var steps = expandQueue(queue);
    var state = createInitialState(level);
    var trace = [];
    var fireDirectionsBySlot = {};
    var halted = false;
    var bonkSlotIndex = -1;
    var bonkStepIndex = -1;

    for (var i = 0; i < steps.length; i++) {
      var step = steps[i];
      if (step.cmd === 'FIRE' && fireDirectionsBySlot[step.slotIndex] === undefined) {
        fireDirectionsBySlot[step.slotIndex] = state.facing;
      }
      if (halted) {
        continue;
      }
      var res = simulateStep(level, state, step.cmd, mode);
      trace.push({
        step: step,
        result: res
      });
      state = res.state;
      if (res.event === 'BONK') {
        halted = true;
        bonkSlotIndex = step.slotIndex;
        bonkStepIndex = i;
      } else if (res.event === 'WIN') {
        halted = true;
      }
    }

    return {
      finalState: state,
      stepsTrace: trace,
      won: state.won,
      bonked: state.bonked,
      bonkSlotIndex: bonkSlotIndex,
      bonkStepIndex: bonkStepIndex,
      fireDirectionsBySlot: fireDirectionsBySlot
    };
  }

  function computeQueueFireDirections(level, queue, heroMode) {
    return simulateQueue(level, queue, heroMode).fireDirectionsBySlot;
  }

  /* State-Space BFS Solver over (row, col, facing, clearedObstaclesBitmask)
   * Legal transitions (cost 1 each):
   *   - MOVE(dir) if adjacent tile is in bounds and currently passable (updates row, col, facing)
   *   - FIRE (hero action):
   *       CLEAR mode: stays on (r, c), clears uncleared fireable obstacle at (fr, fc)
   *       FLY_ONTO mode (Owl): flies onto (fr, fc) and clears uncleared fireable obstacle in 1 step
   */
  function solveMaze(level, startStateOverride, maxVisited, heroMode) {
    var mode = heroMode || level.heroMode || 'CLEAR';
    var rows = level.rows;
    var cols = level.cols;
    var goalR = level.goal.row;
    var goalC = level.goal.col;
    var grid = level.grid;
    var obstacleMap = level.obstacleMap;
    var obsCount = level.obstacles.length;
    var limit = maxVisited || 60000;

    var init = startStateOverride || createInitialState(level);
    var startR = init.row;
    var startC = init.col;
    var startF = DIR_INDEX[init.facing];
    var startMask = init.clearedMask || 0;

    if (startR === goalR && startC === goalC) {
      return {
        solvable: true,
        optimalLength: 0,
        optimalSolution: [],
        finalMask: startMask
      };
    }

    var useIntKey = (obsCount <= 12 && rows * cols <= 64);
    function makeKey(r, c, f, mask) {
      if (useIntKey) {
        return (((mask * 4 + f) * rows + r) * cols + c);
      }
      return r + ',' + c + ',' + f + ',' + mask;
    }

    var qR = [startR];
    var qC = [startC];
    var qF = [startF];
    var qM = [startMask];
    var qParent = [-1];
    var qCmd = [null];
    var qHead = 0;

    var visited = {};
    visited[makeKey(startR, startC, startF, startMask)] = 1;
    var visitedCount = 1;

    while (qHead < qR.length) {
      var r = qR[qHead];
      var c = qC[qHead];
      var f = qF[qHead];
      var mask = qM[qHead];
      var curIdx = qHead;
      qHead++;

      // 1. Try MOVE(dir) for all 4 directions
      for (var dIdx = 0; dIdx < 4; dIdx++) {
        var dirName = DIRS[dIdx];
        var delta = DIR_DELTA[dirName];
        var nr = r + delta[0];
        var nc = c + delta[1];
        if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;

        var tile = grid[nr][nc];
        if (tile === TILES.WALL) continue;
        if (tile === TILES.FIREABLE) {
          var oIdx = obstacleMap[coordKey(nr, nc)];
          if (oIdx !== undefined && ((mask & (1 << oIdx)) === 0)) continue;
        }

        if (nr === goalR && nc === goalC) {
          var sol = [dirName];
          var p = curIdx;
          while (p > 0) {
            sol.push(qCmd[p]);
            p = qParent[p];
          }
          sol.reverse();
          return {
            solvable: true,
            optimalLength: sol.length,
            optimalSolution: sol,
            finalMask: mask
          };
        }

        var nextKey = makeKey(nr, nc, dIdx, mask);
        if (!visited[nextKey]) {
          visited[nextKey] = 1;
          visitedCount++;
          if (visitedCount > limit) {
            return { solvable: false, optimalLength: -1, optimalSolution: [], finalMask: 0 };
          }
          qR.push(nr);
          qC.push(nc);
          qF.push(dIdx);
          qM.push(mask);
          qParent.push(curIdx);
          qCmd.push(dirName);
        }
      }

      // 2. Try hero obstacle action ('FIRE') in current facing direction
      var fDirName = DIRS[f];
      var fDelta = DIR_DELTA[fDirName];
      var fr = r + fDelta[0];
      var fc = c + fDelta[1];
      if (fr >= 0 && fr < rows && fc >= 0 && fc < cols && grid[fr][fc] === TILES.FIREABLE) {
        var foIdx = obstacleMap[coordKey(fr, fc)];
        if (foIdx !== undefined && ((mask & (1 << foIdx)) === 0)) {
          var nextMask = mask | (1 << foIdx);
          var nextR = (mode === 'FLY_ONTO') ? fr : r;
          var nextC = (mode === 'FLY_ONTO') ? fc : c;
          var fireKey = makeKey(nextR, nextC, f, nextMask);
          if (!visited[fireKey]) {
            visited[fireKey] = 1;
            visitedCount++;
            if (visitedCount > limit) {
              return { solvable: false, optimalLength: -1, optimalSolution: [], finalMask: 0 };
            }
            qR.push(nextR);
            qC.push(nextC);
            qF.push(f);
            qM.push(nextMask);
            qParent.push(curIdx);
            qCmd.push('FIRE');
          }
        }
      }
    }

    return {
      solvable: false,
      optimalLength: -1,
      optimalSolution: [],
      finalMask: 0
    };
  }

  /* Construct a normalized Level object and attach BFS solution */
  function createLevelFromGrid(grid, start, goal, initialFacing, theme, heroMode) {
    var mode = heroMode || 'CLEAR';
    var g = cloneGrid(grid);
    var rows = g.length;
    var cols = g[0].length;
    g[goal.row][goal.col] = TILES.GOAL;
    if (g[start.row][start.col] === TILES.WALL || g[start.row][start.col] === TILES.FIREABLE) {
      g[start.row][start.col] = TILES.FLOOR;
    }
    var obs = indexObstacles(g);
    var level = {
      rows: rows,
      cols: cols,
      grid: g,
      start: { row: start.row, col: start.col },
      goal: { row: goal.row, col: goal.col },
      initialFacing: initialFacing || 'RIGHT',
      obstacles: obs.obstacles,
      obstacleMap: obs.obstacleMap,
      theme: theme || 'ice',
      heroMode: mode,
      targetSteps: 0,
      optimalSolution: [],
      optimalLength: -1,
      solvable: false,
      isFallback: false
    };
    var sol = solveMaze(level, null, null, mode);
    level.solvable = sol.solvable;
    level.optimalLength = sol.optimalLength;
    level.optimalSolution = sol.optimalSolution;
    level.targetSteps = sol.solvable ? sol.optimalLength : 0;
    return level;
  }

  function recomputeSolutionForHero(level, heroMode) {
    var mode = heroMode || 'CLEAR';
    level.heroMode = mode;
    var sol = solveMaze(level, null, null, mode);
    level.solvable = sol.solvable;
    level.optimalLength = sol.optimalLength;
    level.optimalSolution = sol.optimalSolution;
    if (sol.solvable && sol.optimalLength >= 1) {
      level.targetSteps = sol.optimalLength;
    }
    return level;
  }

  /* Two-Tier Smart Hint Computation */
  function computeHint(level, queue, heroMode) {
    var mode = heroMode || level.heroMode || 'CLEAR';
    var fullSim = simulateQueue(level, queue, mode);
    if (fullSim.won) {
      return {
        status: 'READY_TO_PLAY',
        divergingSlot: -1,
        nextCmd: null,
        hintBoardKind: null,
        targetTile: null,
        lastValidState: fullSim.finalState
      };
    }

    var steps = expandQueue(queue);
    var curState = createInitialState(level);
    var baseSol = solveMaze(level, curState, null, mode);
    if (!baseSol.solvable) {
      return {
        status: 'UNSOLVABLE',
        divergingSlot: -1,
        nextCmd: null,
        hintBoardKind: null,
        targetTile: null,
        lastValidState: curState
      };
    }
    var curDist = baseSol.optimalLength;

    for (var i = 0; i < steps.length; i++) {
      var step = steps[i];
      var res = simulateStep(level, curState, step.cmd, mode);

      if (res.event === 'BONK' || res.event === 'PUFF') {
        var fixSol1 = solveMaze(level, curState, null, mode);
        return {
          status: 'MISTAKE',
          divergingSlot: step.slotIndex,
          nextCmd: fixSol1.solvable ? fixSol1.optimalSolution[0] : null,
          hintBoardKind: null,
          targetTile: null,
          lastValidState: curState
        };
      }

      var afterSol = solveMaze(level, res.state, null, mode);
      if (!afterSol.solvable || afterSol.optimalLength !== curDist - 1) {
        var fixSol2 = solveMaze(level, curState, null, mode);
        return {
          status: 'MISTAKE',
          divergingSlot: step.slotIndex,
          nextCmd: fixSol2.solvable ? fixSol2.optimalSolution[0] : null,
          hintBoardKind: null,
          targetTile: null,
          lastValidState: curState
        };
      }

      curState = res.state;
      curDist = afterSol.optimalLength;
    }

    var nextSol = solveMaze(level, curState, null, mode);
    var nextCmd = nextSol.solvable && nextSol.optimalSolution.length > 0 ? nextSol.optimalSolution[0] : null;
    if (!nextCmd) {
      return {
        status: 'READY_TO_PLAY',
        divergingSlot: -1,
        nextCmd: null,
        hintBoardKind: null,
        targetTile: null,
        lastValidState: curState
      };
    }

    if (nextCmd === 'FIRE') {
      var fd = DIR_DELTA[curState.facing];
      return {
        status: 'VALID_PREFIX',
        divergingSlot: -1,
        nextCmd: 'FIRE',
        hintBoardKind: 'OBSTACLE',
        targetTile: { row: curState.row + fd[0], col: curState.col + fd[1] },
        lastValidState: curState
      };
    }

    var md = DIR_DELTA[nextCmd];
    return {
      status: 'VALID_PREFIX',
      divergingSlot: -1,
      nextCmd: nextCmd,
      hintBoardKind: 'PAW',
      targetTile: { row: curState.row + md[0], col: curState.col + md[1] },
      lastValidState: curState
    };
  }

  /* ================= PROCEDURAL GENERATOR ================= */

  function randInt(rng, min, max) {
    return min + Math.floor(rng() * (max - min + 1));
  }

  function shuffle(arr, rng) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(rng() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  function pickGridSize(targetSteps, rng) {
    if (targetSteps <= 3) {
      return { rows: 3, cols: 4 };
    }
    if (targetSteps === 4) {
      return rng() < 0.65 ? { rows: 4, cols: 5 } : { rows: 4, cols: 4 };
    }
    if (targetSteps === 5) {
      return rng() < 0.6 ? { rows: 4, cols: 5 } : { rows: 5, cols: 5 };
    }
    if (targetSteps === 6) {
      return rng() < 0.6 ? { rows: 5, cols: 6 } : { rows: 5, cols: 5 };
    }
    return rng() < 0.55 ? { rows: 5, cols: 6 } : { rows: 6, cols: 6 };
  }

  /* Carve a self-avoiding walk of exact tile step length M (M+1 cells) */
  function carvePath(rows, cols, moveLen, options, rng) {
    var straightOnly = !!options.straightOnly;
    var minTurns = options.minTurns || 0;
    var needCollinearFireSlots = options.needCollinearFireSlots || 0;
    var allowStartFireSlot = !!options.allowStartFireSlot;

    for (var tries = 0; tries < 40; tries++) {
      var sr = randInt(rng, 0, rows - 1);
      var sc = randInt(rng, 0, cols - 1);
      var path = [{ row: sr, col: sc }];
      var used = {};
      used[coordKey(sr, sc)] = true;

      if (straightOnly) {
        var sDirs = shuffle(DIRS, rng);
        for (var di = 0; di < sDirs.length; di++) {
          var sd = DIR_DELTA[sDirs[di]];
          var endR = sr + sd[0] * moveLen;
          var endC = sc + sd[1] * moveLen;
          if (endR >= 0 && endR < rows && endC >= 0 && endC < cols) {
            var sp = [{ row: sr, col: sc }];
            for (var s = 1; s <= moveLen; s++) {
              sp.push({ row: sr + sd[0] * s, col: sc + sd[1] * s });
            }
            return sp;
          }
        }
        continue;
      }

      var ok = true;
      var lastDir = null;
      for (var step = 0; step < moveLen; step++) {
        var cur = path[path.length - 1];
        var cand = [];
        for (var k = 0; k < 4; k++) {
          var dn = DIRS[k];
          var dl = DIR_DELTA[dn];
          var nr = cur.row + dl[0];
          var nc = cur.col + dl[1];
          if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
          if (used[coordKey(nr, nc)]) continue;

          // Avoid hugging already-visited non-parent path tiles to reduce unintended shortcuts
          var adjCount = 0;
          for (var a = 0; a < 4; a++) {
            var ad = DIR_DELTA[DIRS[a]];
            if (used[coordKey(nr + ad[0], nc + ad[1])]) adjCount++;
          }
          if (adjCount > 1) continue;

          cand.push({ row: nr, col: nc, dir: dn, straight: (dn === lastDir) });
        }
        if (cand.length === 0) {
          ok = false;
          break;
        }
        // Slight preference for straight step when we need collinear fire slots, else balanced
        var chosen;
        if (needCollinearFireSlots > 0 && rng() < 0.48) {
          var straights = [];
          for (var si = 0; si < cand.length; si++) {
            if (cand[si].straight) straights.push(cand[si]);
          }
          chosen = straights.length > 0 ? straights[randInt(rng, 0, straights.length - 1)] : cand[randInt(rng, 0, cand.length - 1)];
        } else {
          chosen = cand[randInt(rng, 0, cand.length - 1)];
        }
        path.push({ row: chosen.row, col: chosen.col });
        used[coordKey(chosen.row, chosen.col)] = true;
        lastDir = chosen.dir;
      }

      if (!ok) continue;

      // Count turns & valid collinear fire positions
      var turns = 0;
      var fireSlots = [];
      for (var p = 1; p < path.length - 1; p++) {
        var dPrev = dirBetween(path[p - 1].row, path[p - 1].col, path[p].row, path[p].col);
        var dNext = dirBetween(path[p].row, path[p].col, path[p + 1].row, path[p + 1].col);
        if (dPrev !== dNext) turns++;
        if (p >= 2) {
          var dBeforePrev = dirBetween(path[p - 2].row, path[p - 2].col, path[p - 1].row, path[p - 1].col);
          if (dBeforePrev === dPrev) {
            fireSlots.push(p);
          }
        } else if (p === 1 && allowStartFireSlot) {
          fireSlots.push(1);
        }
      }

      if (turns < minTurns) continue;
      if (fireSlots.length < needCollinearFireSlots) continue;

      return path;
    }
    return null;
  }

  /* Verify every required obstacle is strictly essential (not bypassable in <= N steps) */
  function verifyObstacles(level, targetSteps, requiredFireCount, allowDecoyObstacle, heroMode) {
    var mode = heroMode || level.heroMode || 'CLEAR';
    var sol = solveMaze(level, null, null, mode);
    if (!sol.solvable || sol.optimalLength !== targetSteps) return false;

    var totalObs = level.obstacles.length;
    var essentialCount = 0;
    var clearedInOpt = 0;

    for (var i = 0; i < totalObs; i++) {
      var bit = 1 << i;
      var usedInCanonical = (sol.finalMask & bit) !== 0;
      if (usedInCanonical) clearedInOpt++;

      // Test replacing obstacle i with an unbreakable WALL
      var testGrid = cloneGrid(level.grid);
      testGrid[level.obstacles[i].row][level.obstacles[i].col] = TILES.WALL;
      var testLevel = createLevelFromGrid(testGrid, level.start, level.goal, level.initialFacing, level.theme, mode);
      var isEssential = (!testLevel.solvable || testLevel.optimalLength > targetSteps);

      if (isEssential) {
        essentialCount++;
      } else {
        if (!allowDecoyObstacle) return false;
        if (usedInCanonical) return false;
      }
    }

    if (essentialCount < requiredFireCount) return false;
    if (clearedInOpt < requiredFireCount) return false;
    return true;
  }

  /* Verify replay via shared simulateStep reaches GOAL with zero bonks */
  function verifyReplay(level, heroMode) {
    var mode = heroMode || level.heroMode || 'CLEAR';
    var sim = simulateQueue(level, level.optimalSolution, mode);
    return sim.won && !sim.bonked && sim.stepsTrace.length === level.optimalLength;
  }

  /* Verify initialFacing aligns with first move or first adjacent obstacle */
  function alignAndVerifyFacing(level, targetSteps, heroMode) {
    var mode = heroMode || level.heroMode || 'CLEAR';
    var sol = solveMaze(level, null, null, mode);
    if (!sol.solvable || sol.optimalLength !== targetSteps || sol.optimalSolution.length === 0) {
      return null;
    }
    var firstCmd = sol.optimalSolution[0];
    if (firstCmd === 'FIRE') {
      var fd = DIR_DELTA[level.initialFacing];
      var fr = level.start.row + fd[0];
      var fc = level.start.col + fd[1];
      if (fr >= 0 && fr < level.rows && fc >= 0 && fc < level.cols && level.grid[fr][fc] === TILES.FIREABLE) {
        return level;
      }
      return null;
    }
    if (level.initialFacing !== firstCmd) {
      var aligned = createLevelFromGrid(level.grid, level.start, level.goal, firstCmd, level.theme, mode);
      if (!aligned.solvable || aligned.optimalLength !== targetSteps) return null;
      if (aligned.optimalSolution[0] !== firstCmd && aligned.optimalSolution[0] !== 'FIRE') return null;
      return aligned;
    }
    return level;
  }

  /* Transform fallback template via 0/90/180/270 deg rotation + optional mirror for variety */
  function transformTemplate(tpl, rng) {
    var grid = cloneGrid(tpl.grid);
    var start = { row: tpl.start.row, col: tpl.start.col };
    var goal = { row: tpl.goal.row, col: tpl.goal.col };
    var facing = tpl.facing;

    // Optional horizontal flip
    if (rng() < 0.5) {
      var cols = grid[0].length;
      for (var r = 0; r < grid.length; r++) {
        grid[r].reverse();
      }
      start.col = cols - 1 - start.col;
      goal.col = cols - 1 - goal.col;
      if (facing === 'LEFT') facing = 'RIGHT';
      else if (facing === 'RIGHT') facing = 'LEFT';
    }

    // Optional vertical flip
    if (rng() < 0.5) {
      var rows = grid.length;
      grid.reverse();
      start.row = rows - 1 - start.row;
      goal.row = rows - 1 - goal.row;
      if (facing === 'UP') facing = 'DOWN';
      else if (facing === 'DOWN') facing = 'UP';
    }

    return { grid: grid, start: start, goal: goal, facing: facing };
  }

  /* Parse compact ASCII template: '.' floor, '#' wall, 'F' fireable, 'S' start, 'G' goal */
  function parseTemplate(lines, facing) {
    var rows = lines.length;
    var cols = lines[0].length;
    var grid = [];
    var start = { row: 0, col: 0 };
    var goal = { row: 0, col: cols - 1 };
    for (var r = 0; r < rows; r++) {
      var rowArr = [];
      for (var c = 0; c < cols; c++) {
        var ch = lines[r].charAt(c);
        if (ch === '#') rowArr.push(TILES.WALL);
        else if (ch === 'F') rowArr.push(TILES.FIREABLE);
        else if (ch === 'G') { rowArr.push(TILES.GOAL); goal = { row: r, col: c }; }
        else if (ch === 'S') { rowArr.push(TILES.FLOOR); start = { row: r, col: c }; }
        else rowArr.push(TILES.FLOOR);
      }
      grid.push(rowArr);
    }
    return { grid: grid, start: start, goal: goal, facing: facing };
  }

  /* Handcrafted verified fallback templates per step length N (2..8), fire & no-fire */
  var FALLBACK_TEMPLATES = {
    '2_nofire': parseTemplate([
      '....',
      '.S.G',
      '....'
    ], 'RIGHT'),
    '2_fire': parseTemplate([
      '....',
      '.S.G',
      '....'
    ], 'RIGHT'),
    '3_nofire': parseTemplate([
      'S##.',
      '..#.',
      '#G#.'
    ], 'DOWN'),
    '3_fire': parseTemplate([
      '##..',
      'SF#.',
      '#G#.'
    ], 'RIGHT'),
    '4_nofire': parseTemplate([
      'S#...',
      '.#.##',
      '..G#.',
      '#####'
    ], 'DOWN'),
    '4_fire': parseTemplate([
      'S.F#.',
      '##G#.',
      '#..#.',
      '#####'
    ], 'RIGHT'),
    '5_nofire': parseTemplate([
      'S#...',
      '.#.##',
      '....#',
      '##G##'
    ], 'DOWN'),
    '5_fire': parseTemplate([
      '#.##.',
      'S.F#.',
      '##.#.',
      '##G#.'
    ], 'RIGHT'),
    '6_nofire': parseTemplate([
      'S##...',
      '.#.###',
      '...###',
      '##.G.#',
      '######'
    ], 'DOWN'),
    '6_fire': parseTemplate([
      '#.####',
      'S.F###',
      '##.###',
      '##.G.#',
      '######'
    ], 'RIGHT'),
    '7_nofire': parseTemplate([
      'S##...',
      '.#.###',
      '...###',
      '##..G#',
      '###.##'
    ], 'DOWN'),
    '7_fire': parseTemplate([
      '#.####',
      'S.F###',
      '##.###',
      '##FG##',
      '######'
    ], 'RIGHT'),
    '8_nofire': parseTemplate([
      'S##...',
      '.#.###',
      '...###',
      '##..##',
      '###.G#'
    ], 'DOWN'),
    '8_fire': parseTemplate([
      '#.####',
      'S.F###',
      '##.###',
      '##F.G#',
      '######'
    ], 'RIGHT'),
    '3_fly': parseTemplate([
      '####',
      'SF.#',
      '##G#'
    ], 'RIGHT'),
    '4_fly': parseTemplate([
      'S.F.#',
      '###G#',
      '#####'
    ], 'RIGHT'),
    '5_fly': parseTemplate([
      '#.##.',
      'S.F.#',
      '###.#',
      '###G#'
    ], 'RIGHT'),
    '6_fly': parseTemplate([
      '#.####',
      'S.F.##',
      '###.##',
      '###.G#',
      '######'
    ], 'RIGHT'),
    '7_fly': parseTemplate([
      '#.####',
      'S.F.##',
      '###.##',
      '###F.#',
      '####G#'
    ], 'RIGHT'),
    '8_fly': parseTemplate([
      '#.####',
      'S.F.##',
      '###.##',
      '###F##',
      '#G..##'
    ], 'RIGHT')
  };

  /* Verified fallback builder: guarantees exact target length N */
  function buildFallback(targetSteps, allowFire, theme, rng, heroMode) {
    var mode = heroMode || 'CLEAR';
    var fireKey = 'nofire';
    if (allowFire && targetSteps >= 3) {
      fireKey = (mode === 'FLY_ONTO') ? 'fly' : 'fire';
    }
    var key = targetSteps + '_' + fireKey;
    var tpl = FALLBACK_TEMPLATES[key];
    var tx = transformTemplate(tpl, rng);
    var level = createLevelFromGrid(tx.grid, tx.start, tx.goal, tx.facing, theme, mode);
    level.isFallback = true;
    level.targetSteps = targetSteps;
    return level;
  }

  /* Main Procedural Labyrinth Generator */
  function generateMaze(options) {
    var opts = options || {};
    var targetSteps = opts.targetSteps !== undefined ? opts.targetSteps : 2;
    if (targetSteps < 2) targetSteps = 2;
    if (targetSteps > 8) targetSteps = 8;

    var allowFire = opts.allowFire !== undefined ? !!opts.allowFire : true;
    var theme = opts.theme || 'ice';
    var heroMode = opts.heroMode || 'CLEAR';
    var straightOnly = !!opts.straightOnly;
    var rng = typeof opts.rng === 'function' ? opts.rng : Math.random;
    var maxAttempts = opts.maxAttempts || 260;

    // Determine required fire obstacles according to progression curve
    var useFire = allowFire && targetSteps >= 3;
    var requiredFire = 0;
    if (useFire) {
      if (targetSteps <= 5) {
        requiredFire = 1;
      } else if (targetSteps === 6) {
        requiredFire = rng() < 0.65 ? 1 : 2;
      } else {
        requiredFire = rng() < 0.45 ? 1 : 2;
      }
    }

    var allowDecoyObstacle = useFire && targetSteps >= 6;

    for (var attempt = 0; attempt < maxAttempts; attempt++) {
      var reqFire = requiredFire;
      if (attempt > 130 && reqFire === 2) {
        reqFire = 1;
      }

      var size = pickGridSize(targetSteps, rng);
      var rows = size.rows;
      var cols = size.cols;
      // In FLY_ONTO mode (Owl), flying onto an obstacle tile also moves onto it (cost = 1 total, not 2!)
      var moveLen = (heroMode === 'FLY_ONTO') ? targetSteps : (targetSteps - reqFire);
      if (moveLen < 2) continue;

      var minTurns = 0;
      if (targetSteps === 2) minTurns = 0;
      else if (targetSteps === 3) minTurns = useFire ? (rng() < 0.65 ? 1 : 0) : 1;
      else if (targetSteps <= 5) minTurns = 1;
      else minTurns = 2;

      var allowStartFire = (targetSteps === 3 && reqFire === 1) || (targetSteps >= 4 && reqFire >= 1 && rng() < 0.35);

      var path = carvePath(rows, cols, moveLen, {
        straightOnly: (targetSteps === 2 && (straightOnly || rng() < 0.72)),
        minTurns: minTurns,
        needCollinearFireSlots: reqFire,
        allowStartFireSlot: allowStartFire
      }, rng);
      if (!path) continue;

      // Build grid
      var grid = [];
      var r, c;
      var openMeadow = (targetSteps === 2);
      for (r = 0; r < rows; r++) {
        var rowArr = [];
        for (c = 0; c < cols; c++) {
          rowArr.push(openMeadow ? TILES.FLOOR : TILES.WALL);
        }
        grid.push(rowArr);
      }

      // Carve main path
      var onPath = {};
      for (var pi = 0; pi < path.length; pi++) {
        grid[path[pi].row][path[pi].col] = TILES.FLOOR;
        onPath[coordKey(path[pi].row, path[pi].col)] = pi;
      }

      var start = path[0];
      var goal = path[path.length - 1];
      grid[goal.row][goal.col] = TILES.GOAL;

      if (openMeadow) {
        var stoneCount = straightOnly ? randInt(rng, 0, 2) : randInt(rng, 1, 3);
        for (var st = 0; st < stoneCount; st++) {
          var sr2 = randInt(rng, 0, rows - 1);
          var sc2 = randInt(rng, 0, cols - 1);
          if (onPath[coordKey(sr2, sc2)] === undefined) {
            grid[sr2][sc2] = TILES.WALL;
          }
        }
      }

      // Identify valid fire/action positions along path
      var validFireIndices = [];
      if (targetSteps === 3 && reqFire === 1 && heroMode !== 'FLY_ONTO') {
        validFireIndices.push(1);
      } else {
        for (var fi = 1; fi < path.length - 1; fi++) {
          var dp = dirBetween(path[fi - 1].row, path[fi - 1].col, path[fi].row, path[fi].col);
          if (fi >= 2) {
            var dbp = dirBetween(path[fi - 2].row, path[fi - 2].col, path[fi - 1].row, path[fi - 1].col);
            if (dbp === dp) validFireIndices.push(fi);
          } else if (fi === 1 && allowStartFire) {
            validFireIndices.push(1);
          }
        }
      }
      if (validFireIndices.length < reqFire) continue;

      var pickedFire = shuffle(validFireIndices, rng).slice(0, reqFire);
      for (var pfi = 0; pfi < pickedFire.length; pfi++) {
        var cell = path[pickedFire[pfi]];
        grid[cell.row][cell.col] = TILES.FIREABLE;
      }

      var initialFacing = dirBetween(path[0].row, path[0].col, path[1].row, path[1].col);

      // Carve cozy decoy branches & extra meadow space (for N >= 3) without introducing shortcuts
      var decoyCells = [];
      if (!openMeadow) {
        var numBranches = targetSteps >= 5 ? randInt(rng, 2, 3) : randInt(rng, 1, 2);
        for (var b = 0; b < numBranches; b++) {
          var anchorIdx = randInt(rng, 0, path.length - 2);
          var anchor = path[anchorIdx];
          var bLen = targetSteps >= 6 ? randInt(rng, 1, 3) : randInt(rng, 1, 2);
          var br = anchor.row;
          var bc = anchor.col;
          for (var bs = 0; bs < bLen; bs++) {
            var bDirs = shuffle(DIRS, rng);
            var extended = false;
            for (var bdi = 0; bdi < bDirs.length; bdi++) {
              var bd = DIR_DELTA[bDirs[bdi]];
              var bnr = br + bd[0];
              var bnc = bc + bd[1];
              if (bnr < 0 || bnr >= rows || bnc < 0 || bnc >= cols) continue;
              if (grid[bnr][bnc] !== TILES.WALL) continue;

              var openNeighbors = 0;
              for (var na = 0; na < 4; na++) {
                var nad = DIR_DELTA[DIRS[na]];
                var tr = bnr + nad[0];
                var tc = bnc + nad[1];
                if (tr >= 0 && tr < rows && tc >= 0 && tc < cols && grid[tr][tc] !== TILES.WALL) {
                  openNeighbors++;
                }
              }
              if (openNeighbors !== 1) continue;

              grid[bnr][bnc] = TILES.FLOOR;
              decoyCells.push({ row: bnr, col: bnc });
              br = bnr;
              bc = bnc;
              extended = true;
              break;
            }
            if (!extended) break;
          }
        }

        if (allowDecoyObstacle && reqFire === 1 && decoyCells.length > 0 && rng() < 0.35) {
          var dcCell = decoyCells[randInt(rng, 0, decoyCells.length - 1)];
          grid[dcCell.row][dcCell.col] = TILES.FIREABLE;
        }
      }

      // Create & verify via exact state-space BFS for heroMode
      var candidate = createLevelFromGrid(grid, start, goal, initialFacing, theme, heroMode);
      if (!candidate.solvable || candidate.optimalLength !== targetSteps) continue;

      candidate = alignAndVerifyFacing(candidate, targetSteps, heroMode);
      if (!candidate) continue;

      if (!verifyObstacles(candidate, targetSteps, reqFire, allowDecoyObstacle, heroMode)) continue;
      if (!verifyReplay(candidate, heroMode)) continue;

      candidate.targetSteps = targetSteps;
      candidate.isFallback = false;
      return candidate;
    }

    return buildFallback(targetSteps, allowFire, theme, rng, heroMode);
  }

  /* Simple seeded PRNG (Mulberry32) for deterministic testing */
  function createSeededRng(seed) {
    var s = seed >>> 0;
    return function () {
      s = (s + 0x6D2B79F5) >>> 0;
      var t = Math.imul ? Math.imul(s ^ (s >>> 15), 1 | s) : ((s ^ (s >>> 15)) * (1 | s)) >>> 0;
      t = (t + (Math.imul ? Math.imul(t ^ (t >>> 7), 61 | t) : ((t ^ (t >>> 7)) * (61 | t)))) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  var MazeEngine = {
    TILES: TILES,
    DIRS: DIRS,
    DIR_INDEX: DIR_INDEX,
    DIR_DELTA: DIR_DELTA,
    isDir: isDir,
    cloneGrid: cloneGrid,
    createInitialState: createInitialState,
    createLevelFromGrid: createLevelFromGrid,
    recomputeSolutionForHero: recomputeSolutionForHero,
    expandQueue: expandQueue,
    simulateStep: simulateStep,
    simulateQueue: simulateQueue,
    computeQueueFireDirections: computeQueueFireDirections,
    solveMaze: solveMaze,
    computeHint: computeHint,
    generateMaze: generateMaze,
    buildFallback: buildFallback,
    createSeededRng: createSeededRng
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = MazeEngine;
  }
  root.MazeEngine = MazeEngine;
})(typeof window !== 'undefined' ? window : this);
