import type { Board, Entry } from "./contest";
export type Dispatch = {
  sender: string;
  at: number;
  text: string;
  scope: "nation" | "clan";
};
export const allies = (a: Entry, b: Entry) =>
  a.nation === b.nation && !!a.clan && a.clan === b.clan;
export function audience(board: Board, id = "") {
  const me = board.players.find((p) => p.id === id);
  return {
    ...board,
    players: board.players.map((p) => ({
      ...p,
      request:
        me &&
        (me.id === p.id || (me.clan === p.request && me.nation === p.nation))
          ? p.request
          : undefined,
      notice: me && allies(me, p) ? p.notice : undefined,
    })),
    messages: (board.messages || []).filter((m) => {
      const from = board.players.find((p) => p.id === m.sender);
      return (
        me &&
        from &&
        (m.scope === "nation" ? me.nation === from.nation : allies(me, from))
      );
    }),
  };
}
export function company(board: Board, me: Entry) {
  const members = board.players.filter((p) => allies(me, p));
  const points = members.reduce((sum, p) => sum + (p.stamps?.length || 0), 0);
  const raiders = board.records.filter(
    (r) =>
      (r.mode === 11 || r.mode === 1) && members.some((p) => p.id === r.id),
  );
  const damage = raiders.reduce((s, r) => s + r.score, 0);
  const level = Math.min(5, Math.floor(points / 3));
  return { members, level, damage, hp: 30000, points };
}
export function joinClan(
  b: Board,
  nation: number,
  name: string,
  create: boolean,
) {
  if (!/^[가-힣a-zA-Z0-9一-龥ぁ-ヿ]{1,8}$/.test(name)) return false;
  const members = b.players.filter(
    (p) => p.nation === nation && p.clan.toLowerCase() === name.toLowerCase(),
  );
  return create
    ? members.length === 0
    : members.length > 0 && members.length < 30 && members[0].clan === name;
}
export function captain(b: Board, p: Entry) {
  const group = b.players.filter((x) => allies(x, p));
  return group.find((x) => x.captain) || group[0];
}
export function post(
  board: Board,
  p: Entry,
  body: { action: string; scope?: string; text?: string; hero?: number },
  day: number,
  now: number,
  owned: number[],
) {
  if (body.action === "withdraw" && !p.clan && p.request) {
    delete p.request;
    return true;
  }
  if (p.clan && captain(board, p)?.id === p.id) {
    if (body.action === "policy") {
      p.approval = !p.approval;
      return true;
    }
    if (
      body.action === "notice" &&
      typeof body.text === "string" &&
      body.text.length <= 90 &&
      !/[<>]/.test(body.text)
    ) {
      p.notice = body.text.trim();
      return true;
    }
    if (body.action === "approve" || body.action === "decline") {
      const other = board.players.find(
        (x) =>
          !x.clan &&
          x.nation === p.nation &&
          x.request === p.clan &&
          x.id === body.text,
      );
      if (!other) return false;
      if (body.action === "approve") {
        if (!joinClan(board, p.nation, p.clan, false)) return false;
        other.clan = p.clan;
      }
      delete other.request;
      return true;
    }
  }
  if (body.action === "muster" && p.clan) {
    if (p.stamps?.includes(day)) return false;
    p.stamps = [...(p.stamps || []), day];
    return true;
  }
  if (
    body.action === "lend" &&
    p.clan &&
    typeof body.hero === "number" &&
    Number.isInteger(body.hero) &&
    owned[body.hero] > 0
  ) {
    p.support = body.hero;
    return true;
  }
  if (
    body.action === "chat" &&
    typeof body.text === "string" &&
    ["clan", "nation"].includes(body.scope || "")
  ) {
    const text = body.text.trim();
    if (
      !text ||
      text.length > 90 ||
      /[\u0000-\u001F<>]/u.test(text) ||
      (body.scope === "clan" && !p.clan)
    )
      return false;
    const messages = board.messages || [];
    if (messages.some((m) => m.sender === p.id && now - m.at < 5000))
      return false;
    board.messages = [
      ...messages.slice(-179),
      {
        sender: p.id,
        at: now,
        text,
        scope: body.scope === "clan" ? "clan" : "nation",
      },
    ];
    return true;
  }
  return false;
}
