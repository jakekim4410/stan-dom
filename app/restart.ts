import { fresh, type Save } from "./world";
import { modernize, upgrade } from "./progress";

export function restartGame(account?: Save) {
  const next = fresh();
  const old = account?.fort;
  let seed;
  do {
    seed = (crypto.getRandomValues(new Uint32Array(1))[0] % 2147483646) + 1;
  } while (seed === old?.origin);
  next.fort.origin = next.fort.seed = seed;
  next.fort = modernize(upgrade(next.fort, true));
  // Keep entitlements, expirations and one-time redemption records account-bound.
  if (old) {
    const {
      paid,
      supplyUntil,
      seasonUntil,
      seasonPaid,
      costume,
      signup,
      signupAt,
      ticket,
      seasonGifts,
      loginDay,
      warPaid,
    } = old;
    Object.assign(next.fort, {
      paid,
      supplyUntil,
      seasonUntil,
      seasonPaid,
      costume,
      signup,
      signupAt,
      ticket,
      seasonGifts,
      loginDay,
      warPaid,
    });
  }
  return next;
}
