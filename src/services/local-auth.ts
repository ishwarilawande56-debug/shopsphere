import { hashPassword, randomSalt } from "@/lib/password";
import { useUserStore } from "@/store/user-store";
import type { LocalUser } from "@/store/user-store";
import type { Session } from "@/types/auth";

const SESSION_MINUTES = 60;

function buildSession(user: LocalUser): Session {
  return {
    token: `local.${user.id}.${Date.now().toString(36)}`,
    expiresAt: Date.now() + SESSION_MINUTES * 60 * 1000,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: "customer",
    },
  };
}

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
}

// Mock registration: creates a local user record in the browser.
export async function registerLocalUser(input: RegisterInput): Promise<Session> {
  const email = input.email.trim().toLowerCase();
  const { users, addUser } = useUserStore.getState();

  if (users.some((user) => user.email === email)) {
    throw new Error("An account with this email already exists. Log in instead.");
  }

  const salt = randomSalt();
  const user: LocalUser = {
    id: `local-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`,
    name: input.name.trim(),
    email,
    salt,
    passwordHash: await hashPassword(input.password, salt),
    createdAt: new Date().toISOString(),
  };

  addUser(user);
  return buildSession(user);
}

// Returns null when no local account uses this email, so the caller can fall
// back to the DummyJSON test users.
export async function loginLocalUser(
  identifier: string,
  password: string
): Promise<Session | null> {
  const email = identifier.trim().toLowerCase();
  const user = useUserStore.getState().users.find((u) => u.email === email);
  if (!user) return null;

  const hash = await hashPassword(password, user.salt);
  if (hash !== user.passwordHash) {
    throw new Error("Invalid username or password");
  }

  return buildSession(user);
}
