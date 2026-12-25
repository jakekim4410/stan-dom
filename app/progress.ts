import {
  collections,
  chapterStars,
  seasonNo,
  thresholds,
  seasonGoals,
} from "./campaign";
import { legends, unlocked } from "./citadel";
import { evolve, gearCost } from "./growth";
import { attendance, feats, depth } from "./rewards";
import { complete as oldGuard, enlist as oldEnlist } from "./guardReplay";
import { logistics, mission, markOrder } from "./logistics";
import { points, ready } from "./doctrine";
import { complete as replayV1 } from "./legacyMarch";
import { complete, enlist, replayMatch, trialTeam } from "./march";
import { defense, defend, normalize, type Fort } from "./siege";
import {
  side,
  weekOf,
  firstOfficers,
  recruitment,
  heroCount,
  tier,
  today,
} from "./heroes";
export function upgrade(old: Fort, choose = false) {
  const f = normalize(old);
  f.peak = Math.max(f.peak, f.wave - 1);
  if (f.expanded && !f.history.includes("roster:0:70"))
    f.history.push("roster:0:70");
  enlist(f, choose);
  if (!f.history.some((a) => a.startsWith("expedition:")))
    f.history.push(f.choosingFirst ? "expedition:0:pick" : "expedition:0:");
  if (!f.history.includes("command:0:")) f.history.push("command:0:");
  return f;
}
export function modernize(f: Fort) {
  if (!f.dynasty) {
    f.dynasty = true;
    f.history.push("dynasty:0:1");
  }
  if (!f.choreography) {
    f.choreography = true;
    f.history.push("choreography:0:1");
  }
  if (!f.campRules) {
    f.campRules = true;
    f.history.push("citadel:0:1");
  }
  f.expanded = true;
  if (!f.history.includes("roster:0:70")) f.history.push("roster:0:70");
  f.fourCamps = true;
  if (!f.history.includes("factions:0:4")) f.history.push("factions:0:4");
  if (!f.epic) {
    f.epic = true;
    f.history.push("awakening:0:");
  }
  return f;
}
export function benefit(f: Fort, now: number) {
  if (f.signup) return;
  f.signup = true;
  f.signupAt = now;
  f.free++;
  f.ticket = true;
}
export function perkAction(
  f: Fort,
  name: string,
  i: number,
  path: string,
  now: number,
) {
  const day = today(now);
  if (logistics(f, name, i, now)) {
    f.history.push([name, i, now].join(":"));
    return true;
  }
  if (evolve(f, name, i, path)) {
    if (["levelHero", "ascend", "trainAll"].includes(name))
      markOrder(f, now, 2);
    f.history.push([name, i, path, now].join(":"));
    return true;
  }
  if (f.campRules && name === "plan") {
    if (i > 5 || i === f.plan) return false;
    f.plan = i;
  } else if (f.campRules && name === "appoint") {
    if (i > heroCount || (i && !f.owned[i - 1]) || f.officer === i)
      return false;
    f.officer = i;
  } else if (f.campRules && name === "steed") {
    if (i > 2 || f.cleared < [5, 10, 20][i] || i === f.steed) return false;
    f.steed = i;
  } else if (f.campRules && name === "sendScout") {
    if (
      f.sortieHero ||
      i >= heroCount ||
      !f.owned[i] ||
      f.towers.includes(i + 1) ||
      now < f.sentAt
    )
      return false;
    f.sortieHero = i + 1;
    f.sentAt = now;
  } else if (f.campRules && name === "receiveScout") {
    if (!f.sortieHero || now - f.sentAt < 1800000) return false;
    f.merits[f.sortieHero - 1] += 2;
    f.coins += 60;
    f.sortieHero = 0;
    f.sentAt = now;
  } else if (f.campRules && name === "chronicleGift") {
    const tale = legends[i];
    if (!tale || !unlocked(f, i)) return false;
    f.relicMask |= 1 << i;
    f.weaponOrders++;
    for (const id of tale.ids) f.merits[id] += 3;
  } else if (f.dynasty && name === "visitor") {
    if (i !== f.historyQuest || i >= 3 || f.cleared < [3, 7, 10][i])
      return false;
    f.historyQuest++;
    if (i === 0) f.coins += 80;
    if (i === 1) f.free++;
    if (i === 2) invite(f, 27, "reserve");
  } else if (f.dynasty && name === "mount") {
    if (
      i > heroCount ||
      i === f.horse ||
      f.cleared < 5 ||
      (i && !f.owned[i - 1])
    )
      return false;
    f.horse = i;
  } else if (f.dynasty && name === "spotlight") {
    if (
      i !== weekOf(day) ||
      i <= f.spotlightWeek ||
      f.dispatchWeek !== i ||
      !f.dispatchGoals.length
    )
      return false;
    f.spotlightWeek = i;
    const pool = recruitment(true)[3],
      featured = pool[Math.floor(i / 7) % pool.length];
    f.seed = (f.seed * 16807) % 2147483647;
    const others = pool.filter((id) => id !== featured);
    invite(
      f,
      f.seed % 2 ? featured : others[Math.floor(f.seed / 2) % others.length],
      "reserve",
    );
    f.spotlightOfficer = f.last;
    f.pulls = [f.last, ...f.pulls].slice(0, 30);
  } else if (f.dynasty && name === "weeklyGuest") {
    if (
      i !== weekOf(day) ||
      i <= f.lastPatron ||
      f.dispatchWeek !== i ||
      f.dispatchGoals.length < 3
    )
      return false;
    f.lastPatron = i;
    const pool = recruitment(true)[3];
    invite(f, pool[Math.floor(i / 7) % pool.length], "reserve");
  } else if (name === "collectionChest") {
    if (
      !Number.isInteger(i) ||
      i < 0 ||
      i >= collections.length ||
      f.collectionPrizes.includes(i) ||
      f.seen.filter(Boolean).length < collections[i]
    )
      return false;
    f.collectionPrizes.push(i);
    f.free += i + 1;
  } else if (name === "chest") {
    if (
      !Number.isInteger(i) ||
      i < 0 ||
      i >= 48 ||
      f.chapterPrizes.includes(i) ||
      chapterStars(f, Math.floor(i / 3)) < thresholds[i % 3]
    )
      return false;
    f.chapterPrizes.push(i);
    f.free += 1 + (i % 3);
  } else if (name === "seasonChest") {
    if (
      !Number.isInteger(i) ||
      i < 0 ||
      i > 2 ||
      f.campaignSeason !== seasonNo(now) ||
      f.seasonTaken.includes(i) ||
      f.seasonMarks < seasonGoals[i]
    )
      return false;
    f.seasonTaken.push(i);
    f.free += i + 1;
  } else if (name === "firstOfficer") {
    if (
      !f.choosingFirst ||
      f.draws ||
      f.cleared ||
      f.wave !== 1 ||
      !firstOfficers.some((o) => o.id === i) ||
      tier(i) !== 0 ||
      !/^[0-5]$/.test(path) ||
      f.owned.reduce((a, b) => a + b, 0) !== 1
    )
      return false;
    f.owned.fill(0);
    f.seen.fill(0);
    f.towers.fill(0);
    f.owned[i] = f.seen[i] = 1;
    f.towers[Number(path)] = i + 1;
    f.last = i;
    f.choosingFirst = false;
    f.reportCard.starter = i;
  } else if (
    name === "trial" &&
    f.cleared >= 3 &&
    i === f.floor + 1 &&
    i <= 32
  ) {
    const g = replayMatch(trialTeam(f), path);
    if (!g?.won) return false;
    f.floor = i;
    f.coins += 50 + i * 10;
    if (i % 2 === 0) f.free++;
  } else if (name === "path" && depth(f) && i >= 0 && i <= 3)
    f.route = i === 3 ? -1 : i;
  else if (
    name === "feat" &&
    feats(f)[i] &&
    !f.claims.includes(i) &&
    feats(f)[i][1] >= feats(f)[i][2]
  ) {
    f.claims.push(i);
    f.coins += feats(f)[i][3];
  } else if (
    name === "checkin" &&
    i === day &&
    f.cleared > 0 &&
    f.days.length < 7 &&
    i > (f.days.at(-1) ?? 0)
  ) {
    const gift = attendance[f.days.length];
    if (gift) f.coins += gift;
    else f.free += 3;
    f.days.push(i);
  } else if (name === "learn" && ready(f, i) && points(f) > 0)
    f.learned.push(i);
  else if (name === "refund" && f.learned.length) f.learned = [];
  else if (name === "march" || name === "campaign") {
    if (!complete(f, i, path, name === "campaign" ? now : undefined))
      return false;
    if (
      f.dynasty &&
      name === "campaign" &&
      f.stage === i + 1 &&
      f.towers.filter(Boolean).length >= 3
    ) {
      const week = weekOf(day);
      if (week > f.dispatchWeek) {
        f.dispatchWeek = week;
        f.dispatchGoals = [];
      }
      const nation = side(f.towers.find(Boolean)! - 1, true);
      if (
        week === f.dispatchWeek &&
        f.towers.every((v) => !v || side(v - 1, true) === nation) &&
        !f.dispatchGoals.includes(i)
      )
        f.dispatchGoals.push(i);
    }
    if (f.stage === i + 1) {
      if (!f.campAt && !f.patrolAt) f.campAt = now;
      mission(f, now);
    }
  } else if (
    name === "gear" &&
    i < heroCount &&
    f.owned[i] &&
    f.gear[i] < 5 &&
    f.coins >= gearCost(f, i)
  ) {
    f.coins -= gearCost(f, i);
    f.gear[i]++;
  } else if (name === "stage" && i > 0 && i <= f.cleared + 1 && !f.choice) {
    if (f.stage !== i) f.support = 0;
    f.stage = i;
    f.reinforce = 0;
  } else if (name === "daily" && f.loginDay < day && i === day) {
    f.loginDay = day;
    f.day = day;
    f.free++;
  } else if (
    name === "gift" &&
    f.ticket &&
    f.signup &&
    Number.isInteger(i) &&
    i >= 0 &&
    i < heroCount
  ) {
    f.ticket = false;
    invite(f, i, path);
  } else if (
    name === "legend" &&
    f.peak >= 30 &&
    !f.choiceTicket &&
    tier(i, f.expanded) === 3 &&
    i < heroCount
  ) {
    f.choiceTicket = true;
    invite(f, i, path);
  } else if (
    name === "title" &&
    [true, f.peak >= 3, f.peak >= 30, f.peak >= 100, f.raidMedal, f.warMedal][i]
  )
    f.title = i;
  else if (name === "skin" && f.peak >= 10) f.skin = !f.skin;
  else if (
    name === "trait" &&
    i < 3 &&
    f.tree[i] < 7 &&
    f.gems >= 1 + f.tree[i]
  ) {
    f.gems -= 1 + f.tree[i];
    f.tree[i]++;
  } else if (name === "reincarnate" && f.wave >= 11 && i === f.wave) {
    const keep = {
      dynasty: f.dynasty,
      mythPity: f.mythPity,
      pity: f.pity,
      rareOrders: f.rareOrders,
      campOrders: f.campOrders,
      weaponOrders: f.weaponOrders,
      reserveWishes: f.reserveWishes,
      relayCount: f.relayCount,
      lostTo: f.lostTo,
      historyQuest: f.historyQuest,
      dispatchWeek: f.dispatchWeek,
      dispatchGoals: f.dispatchGoals,
      alternateSeason: f.alternateSeason,
      spotlightOfficer: f.spotlightOfficer,
      spotlightWeek: f.spotlightWeek,
      lastPatron: f.lastPatron,
      horse: f.horse,
      fourCamps: f.fourCamps,
      epic: f.epic,
      asc: f.asc,
      merits: f.merits,
      arts: f.arts,
      decisions: f.decisions,
      wish: f.wish,
      banner: f.banner,
      seals: f.seals,
      seasonGifts: f.seasonGifts,
      days: f.days,
      floor: f.floor,
      claims: f.claims,
      pulls: f.pulls,
      paid: f.paid,
      seasonUntil: f.seasonUntil,
      seasonPaid: f.seasonPaid,
      supplyUntil: f.supplyUntil,
      costume: f.costume,
      formations: f.formations,
      manualRewards: f.manualRewards,
      campAt: f.campAt,
      patrolAt: f.patrolAt,
      sweepDay: f.sweepDay,
      warPaid: f.warPaid,
      ordersDay: f.ordersDay,
      ordersMask: f.ordersMask,
      orderClaims: f.orderClaims,
      dailyCasts: f.dailyCasts,
      missionDay: f.missionDay,
      dailyPaid: f.dailyPaid,
      sorties: f.sorties,
      owned: f.owned,
      levels: f.levels,
      gear: f.gear,
      towers: f.towers,
      army: true,
      expedition: true,
      learned: f.learned,
      lessons: f.lessons,
      cleared: f.cleared,
      stars: f.stars,
      gems: f.gems + Math.floor((f.wave - 1) / 3),
      cycles: f.cycles + 1,
      tree: f.tree,
      peak: f.peak,
      seen: f.seen,
      found: f.found,
      ticket: f.ticket,
      signup: f.signup,
      signupAt: f.signupAt,
      title: f.title,
      skin: f.skin,
      choiceTicket: f.choiceTicket,
      history: f.history,
      expanded: f.expanded,
      origin: f.origin,
      loginDay: f.loginDay,
      day: f.day,
      raidMedal: f.raidMedal,
      warMedal: f.warMedal,
      raids: f.raids,
      warWeek: f.warWeek,
      treasure: f.treasure,
    };
    Object.assign(f, defense(f.seed), keep);
    enlist(f);
  } else if (
    name === "trade" &&
    f.wave % 4 === 0 &&
    f.merchant !== f.wave &&
    i === f.wave &&
    f.coins >= 25
  ) {
    f.coins -= 25;
    f.spent += 25;
    f.merchant = f.wave;
    const pools = recruitment(f.expanded);
    invite(f, pools[2][(f.seed + i) % pools[2].length], path);
  } else return false;
  if (["learn", "gear", "ascend", "train", "level"].includes(name))
    markOrder(f, now, 2);
  f.history.push([name === "march" ? "sortie" : name, i, path, now].join(":"));
  return true;
}
function invite(f: Fort, i: number, path: string) {
  f.last = i;
  f.owned[i]++;
  f.seen[i]++;
  f.draws++;
  if (path === "reserve") return;
  const k = f.towers.indexOf(0);
  if (k >= 0 && !f.towers.includes(i + 1)) f.towers[k] = i + 1;
}
export function restoreFort(input: Fort, now: number) {
  let f = defense(input.origin);
  f.legacy = true;
  f.expanded = false;
  f.fourCamps = false;
  const login = new Set<number>();
  for (const entry of input.history) {
    if (typeof entry !== "string" || entry.length > 360)
      throw Error("Invalid save entry");
    const [name, id, arg, stamp] = entry.split(":");
    if (!Number.isInteger(+id) || +id < 0 || arg === undefined)
      throw Error("Invalid save ID");
    if (name === "choreography" && arg === "1") {
      f.choreography = true;
      continue;
    }
    if (name === "citadel" && arg === "1") {
      f.campRules = true;
      continue;
    }
    if (name === "dynasty" && arg === "1") {
      f.dynasty = true;
      continue;
    }
    if (name === "roster" && arg === "70") {
      f.expanded = true;
      continue;
    }
    if (name === "factions") {
      f.fourCamps = true;
      continue;
    }
    if (name === "awakening") {
      f.epic = true;
      continue;
    }
    if (name === "update" && f.expedition) continue;
    if (name === "update") {
      f.legacy = false;
      f = normalize(f);
      oldEnlist(f);
      continue;
    }
    if (name === "expedition") {
      f.legacy = false;
      if (!f.expedition) {
        f = upgrade(f, arg === "pick");
        f.reform = false;
      }
      continue;
    }
    if (name === "command" && f.expedition) {
      f.reform = true;
      continue;
    }
    if (name === "advance" && f.expedition && !f.reform) {
      complete(f, +id, arg);
      continue;
    }
    if (
      name === "campaign" ||
      name === "spotlight" ||
      name === "weeklyGuest" ||
      name === "seasonChest" ||
      name === "sendScout" ||
      name === "receiveScout"
    ) {
      if (f.reform && +stamp > 0 && +stamp <= now + 60000)
        perkAction(f, name, +id, arg, Math.min(now, +stamp));
      continue;
    }
    if (name === "sortie" && f.reform && +stamp > 0 && +stamp <= now + 60000) {
      perkAction(f, "march", +id, arg, Math.min(now, +stamp));
      continue;
    }
    if (
      [
        "idle",
        "patrol",
        "collect",
        "return",
        "mission",
        "orderBox",
        "formation",
        "deploy",
      ].includes(name)
    ) {
      if (
        f.reform &&
        +arg > 0 &&
        +arg <= now + 60000 &&
        +arg >= Math.max(f.campAt, f.patrolAt)
      )
        logistics(f, name, +id, Math.min(now, +arg));
      continue;
    }
    if (name === "guard" && !f.expedition) {
      oldGuard(f, +id, arg);
      continue;
    }
    if (
      !f.expedition &&
      name === "learn" &&
      +id < 16 &&
      !f.learned.includes(+id) &&
      points(f) > 0
    ) {
      f.learned.push(+id);
      continue;
    }
    if (name === "checkin" && +id > today(now)) continue;
    if (name === "daily") {
      if (+id > today(now) || +id < today(now) - 365 || login.has(+id))
        continue;
      login.add(+id);
    }
    if (name === "supply") {
      if (id === "1") f.free++;
      else if (id === "0" || id === "2") f.coins += id === "0" ? 25 : 50;
      continue;
    }
    if (name === "march" && f.expedition) continue;
    if (name === "march" && !f.expedition) {
      replayV1(f, +id, arg);
      continue;
    }
    if (!defend(f, name, +id, arg))
      perkAction(
        f,
        name,
        +id,
        arg,
        name === "daily" || name === "checkin" ? +id * 86400000 : now,
      );
  }
  f.legacy = false;
  enlist(f);
  f.expanded = true;
  f.history = [];
  f.fourCamps = true;
  return normalize(f);
}
