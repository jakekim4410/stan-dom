import { markOrder } from "./logistics";
import { perkAction } from "./progress";
import { defend } from "./siege";

import {
  Save,
  initialTrip,
  chart,
  dist,
  relics,
  jobs,
  prices,
  items,
  order,
  collect,
  pay,
  give,
  land,
  chapters,
} from "./world";
import { replay } from "./race";
export type Command = [string, number?, string?];
export function act(d: Save, cmd: Command, now: number, bonus = false) {
  if (!Array.isArray(cmd)) return "";
  const [name, i = 0, path = ""] = cmd;
  if (!Number.isFinite(i) || i < 0 || (name !== "fish" && !Number.isInteger(i)))
    return "";
  const t = d.trip;
  function random(n: number) {
    d.seedRoll = (d.seedRoll * 16807) % 2147483647;
    return d.seedRoll % n;
  }
  if (typeof path !== "string") return "";
  const previous = d.fort.cleared;
  if (perkAction(d.fort, name, i, path, now)) {
    if (
      (name === "march" || name === "campaign") &&
      i > previous &&
      d.fort.stage === i + 1
    ) {
      d.gold += 20;
      d.xp += 30;
      give(d, 0, 2);
      if (i % 3 === 0) give(d, 1, 2);
    }
    return "";
  }
  switch (name) {
    case "build":
    case "perk":
    case "clear": {
      if (name === "clear" && d.fort.army) return "";
      const n = defend(d.fort, name, i, path);
      if (n && name === "build") markOrder(d.fort, now, 1);

      if (n > 0 && name === "clear") {
        d.gold += 20;
        d.xp += 30;
        give(d, 0, 2);
        if (i % 3 === 0) give(d, 1, 2);
      }
      return "";
    }
    case "supply": {
      if (
        i === 0 &&
        pay(d, [
          [3, 4],
          [6, 2],
        ])
      ) {
        d.fort.coins += 25;
        d.fort.history.push("supply:0:");
        return "군량 +25";
      }
      if (
        i === 1 &&
        pay(d, [
          [0, 8],
          [1, 2],
        ])
      ) {
        d.fort.free++;
        d.fort.history.push("supply:1:");
        return "모집권 +1";
      }
      if (
        i === 2 &&
        pay(d, [
          [9, 1],
          [10, 1],
        ])
      ) {
        d.fort.coins += 50;
        d.fort.history.push("supply:2:");
        return "교역 · 군량 +50";
      }
      return "";
    }
    case "fish": {
      if (i > 0.51) return "";
      const dist = i;
      const perfect = dist < 0.065,
        good = dist < 0.17;
      return (
        (perfect ? "완벽! " : good ? "성공! " : "작은 입질! ") +
        give(d, 6, 1 + d.level[2]) +
        (good ? " · " + give(d, 7, 1 + d.level[2]) : "") +
        (perfect ? " · " + give(d, 8) : "")
      );
    }
    case "auto": {
      if (i > 2) return "";
      const j = i;
      const a = collect(d, now);
      d.work = d.work === j ? -1 : j;
      d.since = now;
      return [a, jobs[j] + (d.work < 0 ? " 종료" : " 시작")]
        .filter(Boolean)
        .join(" · ");
    }
    case "mine": {
      if (d.tiles[i] !== -1) return "";
      const n = d.tiles.filter((x) => x >= 0).length;
      const ore =
        n === 15 || random(20) === 0
          ? 2
          : n % 4 === 3 || random(5) === 0
            ? 1
            : 0;
      d.tiles[i] = ore;
      return give(d, ore, 1 + d.level[0]);
    }
    case "down": {
      if (d.tiles.filter((v) => v >= 0).length < 5) return "";
      d.tiles.fill(-1);
      d.depth++;
      return "지하 " + (d.depth + 1) + "층 도착";
    }
    case "color": {
      if (i > 4) return "";
      d.color = i;
      return "여행복을 갈아입었어요.";
    }
    case "decor": {
      if (i > 2 || d.gold < i * 60 || d.decor === i) return "";
      const t = ["나무 다락방", "정원 테라스", "보랏빛 천문대"][i];
      d.decor = i;
      d.gold -= i * 60;
      return t + " 시공 완료";
    }
    case "upgrade": {
      const cost = (d.level[i] + 1) * 80,
        j = jobs[i];
      if (i > 2 || d.level[i] >= 5 || d.gold < cost) return "";
      collect(d, now);
      d.level[i]++;
      d.gold -= cost;
      return j + " 수확량 +1";
    }
    case "plant": {
      if (i < 3 || i > 5 || d.crop) return "";
      const k = i - 3;
      d.seed = i;
      d.crop = now + [15, 30, 75][k] * 1000;
      return items[i] + " 파종";
    }
    case "water": {
      if (!d.crop) return "";
      const remaining = d.crop > now;
      if (remaining) {
        d.crop = Math.max(1, d.crop - 5000);
        return "물 주기 · 5초 단축";
      }
      d.crop = 0;
      return give(d, d.seed, (d.seed === 5 ? 1 : 3) + d.level[1]);
    }
    case "order": {
      const task = order(d);
      if (d.bag[task.i] < task.n) return "";
      d.bag[task.i] -= task.n;
      d.gold += task.reward;
      d.order++;
      return "의뢰 완료 · +" + task.reward + " G";
    }
    case "sell": {
      if (!d.bag[i]) return "";
      d.bag[i]--;
      d.gold += prices[i];
      return items[i] + " 판매 · +" + prices[i] + " G";
    }
    case "chapter": {
      const q = chapters[d.chapter];
      if (!q) return "";
      if (!pay(d, q.need)) return "";
      d.chapter++;
      d.gold += q.reward;
      d.xp += 50;
      return q.title + " 완료 · +" + q.reward + " G";
    }
    case "sail": {
      if (random(100) < Math.min(60, d.boat * 7)) {
        d.boat = 0;
        d.hold.fill(0);
        return "폭풍! 화물을 잃고 구조됐어요.";
      }
      d.boat++;
      const i = d.boat >= 5 ? 2 : d.boat >= 3 ? 1 : 0;
      d.hold[i]++;
      return items[i + 9] + " 발견";
    }
    case "step": {
      if (!t.day || i > 48) return "";
      const grid = chart(t.day, t.stage),
        cost = (n: number) => (grid[n] === 1 ? 2 : 1);
      const a = d.trip;
      if (dist(i, a.at) !== 1 || a.food < cost(i)) return "";
      a.at = i;
      a.food -= cost(i);
      if (!a.visited.includes(i)) {
        a.visited.push(i);
        if (grid[i] === 2) {
          a.food += 4;
          return "야영지 · 식량 +4";
        }
        if (grid[i] === 3) {
          a.gems++;
          return "보석을 주웠어요.";
        }
        if (grid[i] === 4) {
          a.stars++;
          return "별 조각 발견!";
        }
      }
      return "";
    }
    case "start": {
      if (t.day) return "";
      const packed = i,
        day = Math.floor((now + 32400000) / 86400000);
      if (
        packed &&
        !pay(d, [
          [3, 2],
          [6, 2],
        ])
      )
        return "";
      d.trip = {
        ...initialTrip(),
        day,
        stage: t.stage,
        record: t.record,
        food: (packed ? 26 : 18) + (bonus ? 2 : 0),
      };
      return "섬 남쪽에 상륙했어요.";
    }
    case "finish": {
      if (!t.day) return "";
      const rescue = i;
      const a = d.trip;
      if (!rescue && a.at !== 45) return "";
      const win = !rescue && a.stars === 3;
      const gold = rescue ? 0 : a.gems * 30 + a.stars * 40 + (win ? 150 : 0);
      d.gold += gold;
      d.xp += gold;
      if (!rescue && a.gems) give(d, 1, a.gems);
      d.trip = {
        ...initialTrip(),
        stage: t.stage + Number(win),
        record: Math.max(t.record, gold),
      };
      return rescue
        ? "구조선이 도착했어요. 짐은 두고 왔어요."
        : (win ? relics[t.stage % 9] + " 복원! " : "귀항 완료 ") +
            "+" +
            gold +
            " G";
    }
    case "signal":
      d.sent = now;
      return "";
    case "land":
      return d.boat ? land(d) : "";
    case "collect":
      return collect(d, now);
    case "launch":
      d.run++;
      d.raceAt = now;
      return "";
    case "hull":
      if (
        d.hull >= 2 ||
        !pay(d, [
          [0, 5],
          [1, 2],
        ])
      )
        return "";
      d.hull++;
      return "선체 보강 · 하트 +1";
    case "bank": {
      if (
        !d.raceAt ||
        i !== d.run ||
        typeof path !== "string" ||
        !/^([0-4]{10}){1,3}$/.test(path) ||
        now - d.raceAt < path.length * 350
      )
        return "";
      const r = replay(i, path, d.hull);
      if (!r.hp) return "";
      d.raceAt = 0;
      d.gold += r.gold;
      d.xp += r.stars * 3;
      d.best = Math.max(d.best, r.gold);
      if (r.stars >= 4) give(d, 9, 1);
      if (path.length >= 20) give(d, 10);
      if (path.length === 30) give(d, 11);
      return "무사 귀환 · +" + r.gold + " G";
    }
    default:
      return "";
  }
}
export function apply(d: Save, command: Command, now: number, bonus = false) {
  const text = act(d, command, now, bonus);
  if (text) d.log = [text, ...d.log].slice(0, 15);
  return text;
}
