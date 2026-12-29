/**
 * Règles de propriété des données, sur un vrai Postgres : chacun ne voit que
 * ses cartes, et un invité qui crée un compte ne perd rien.
 * Seule la session est simulée ; l'API, le scope et la base sont les vrais.
 */

import { randomUUID } from "node:crypto";
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { authDb } from "../../../../packages/auth/src/prisma";
import { GET, PUT } from "@/app/api/cards/route";
import { CARDS } from "@/data/catalog";
import { prisma } from "@/lib/prisma";

const session = vi.hoisted(() => ({
  user: null as null | { id: string; isAnonymous: boolean },
}));

vi.mock("next/headers", () => ({ headers: async () => new Headers() }));
vi.mock("next/cache", () => ({ revalidatePath: () => {} }));
vi.mock("../../../../packages/auth/src/server", () => ({
  auth: { api: { getSession: async () => (session.user ? { user: session.user } : null) } },
}));

const [cardA, cardB] = CARDS.filter((c) => c.finishes.includes("nonfoil"));

let alice: string;
let bob: string;
let guest: string;

beforeEach(() => {
  [alice, bob, guest] = ["alice", "bob", "guest"].map((n) => `test-${n}-${randomUUID()}`);
});

afterEach(async () => {
  await prisma.ownedCard.deleteMany({ where: { userId: { in: [alice, bob, guest] } } });
  await authDb.userMerge.deleteMany({ where: { newId: { in: [alice, bob] } } });
});

const signIn = (id: string | null, isAnonymous = false) => {
  session.user = id ? { id, isAnonymous } : null;
};

const put = (scryfallId: string, quantity: number) =>
  PUT(
    new NextRequest("http://test/api/cards", {
      method: "PUT",
      body: JSON.stringify({ scryfallId, finish: "nonfoil", lang: "fr", quantity }),
    }),
  );

/** Collection vue par l'utilisateur connecté : { idCarte: quantité }. */
async function collection() {
  const rows = (await (await GET()).json()) as { scryfallId: string; quantity: number }[];
  return Object.fromEntries(rows.map((r) => [r.scryfallId, r.quantity]));
}

describe("isolation entre utilisateurs", () => {
  it("chacun ne voit et ne modifie que ses cartes", async () => {
    signIn(alice);
    await put(cardA.id, 3);

    signIn(bob);
    expect(await collection()).toEqual({});
    await put(cardA.id, 1);
    await put(cardA.id, 0); // supprime la ligne de Bob, pas celle d'Alice

    signIn(alice);
    expect(await collection()).toEqual({ [cardA.id]: 3 });
  });

  it("sans session : collection vide et écriture refusée", async () => {
    signIn(null);
    expect(await collection()).toEqual({});
    const res = await put(cardA.id, 1);
    expect(res.status).toBe(401);
    expect(await res.json()).toMatchObject({ code: "NO_SESSION" });
  });
});

describe("rattachement d'un invité à son compte", () => {
  /** Ce que fait `onLinkAccount` de Better Auth à la connexion d'un invité. */
  const link = () => authDb.userMerge.create({ data: { anonId: guest, newId: alice } });

  it("transfère tout vers un compte neuf", async () => {
    signIn(guest, true);
    await put(cardA.id, 2);
    await link();

    signIn(alice);
    expect(await collection()).toEqual({ [cardA.id]: 2 });
  });

  it("en cas de doublon, la ligne du compte l'emporte", async () => {
    signIn(alice);
    await put(cardA.id, 5);
    signIn(guest, true);
    await put(cardA.id, 1);
    await put(cardB.id, 2);
    await link();

    signIn(alice);
    expect(await collection()).toEqual({ [cardA.id]: 5, [cardB.id]: 2 });
    expect(await prisma.ownedCard.count({ where: { userId: guest } })).toBe(0);
  });
});
