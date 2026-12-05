import { cache } from "react";
import { cookies, headers } from "next/headers";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { users } from "@/db/schema";
import { SESSION_COOKIE_NAME, verifyToken } from "@/lib/auth";

export const SESSION_USER_HEADER = "x-algo-user";

const FRESH_MS = 60_000;

export type SessionUser = {
  id: string;
  email: string;
  name: string;
  role: "admin" | "user";
  mustChangePassword: boolean;
};

const freshUsers = new Map<string, { at: number; user: SessionUser | null }>();

export function displayName(name: string | null | undefined, email: string | null | undefined) {
  const trimmed = name?.trim();
  if (trimmed) return trimmed;
  if (email) return email.split("@")[0];
  return "Unknown";
}

export function forgetSessionUser(email: string) {
  freshUsers.delete(email);
  freshUsers.delete(email.trim().toLowerCase());
}

function parseHeaderUser(raw: string | null): SessionUser | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(decodeURIComponent(raw)) as Partial<SessionUser>;
    if (!parsed || typeof parsed.id !== "string" || typeof parsed.email !== "string") return null;
    if (parsed.role !== "admin" && parsed.role !== "user") return null;
    return {
      id: parsed.id,
      email: parsed.email,
      name: typeof parsed.name === "string" ? parsed.name : displayName(null, parsed.email),
      role: parsed.role,
      mustChangePassword: parsed.mustChangePassword === true,
    };
  } catch {
    return null;
  }
}

async function userFromDatabase(email: string): Promise<SessionUser | null> {
  const hit = freshUsers.get(email);
  if (hit && Date.now() - hit.at < FRESH_MS) return hit.user;

  const found = await db
    .select({
      id: users.id,
      email: users.email,
      name: users.name,
      role: users.role,
      mustChangePassword: users.mustChangePassword,
    })
    .from(users)
    .where(eq(users.email, email))
    .limit(1);

  const row = found[0];
  const user: SessionUser | null = row
    ? {
        id: row.id,
        email: row.email,
        name: displayName(row.name, row.email),
        role: row.role === "admin" ? "admin" : "user",
        mustChangePassword: Boolean(row.mustChangePassword),
      }
    : null;
  freshUsers.set(email, { at: Date.now(), user });
  freshUsers.set(email.trim().toLowerCase(), { at: Date.now(), user });
  return user;
}

async function resolveSessionUser(token?: string | null): Promise<SessionUser | null> {
  try {
    if (token === undefined) {
      const headerUser = parseHeaderUser((await headers()).get(SESSION_USER_HEADER));
      if (headerUser) return headerUser;
      token = (await cookies()).get(SESSION_COOKIE_NAME)?.value ?? null;
    }

    const session = verifyToken(token ?? undefined);
    if (!session) return null;

    const user = await userFromDatabase(session.username);
    if (!user) return null;
    return {
      ...user,
      mustChangePassword: user.mustChangePassword || session.mustChangePassword,
    };
  } catch {
    return null;
  }
}

export const getSessionUser = cache(resolveSessionUser);
