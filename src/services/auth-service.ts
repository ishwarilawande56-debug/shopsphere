import { loginLocalUser } from "@/services/local-auth";
import type { Session, UserRole } from "@/types/auth";

const BASE_URL = "https://dummyjson.com";
const SESSION_MINUTES = 60;

interface LoginResponse {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  accessToken: string;
}

interface MeResponse {
  role?: string;
}

export async function loginRequest(
  username: string,
  password: string
): Promise<Session> {
  // accounts created through the Register page live in this browser
  const local = await loginLocalUser(username, password);
  if (local) return local;

  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ username, password, expiresInMins: SESSION_MINUTES }),
  });

  if (!res.ok) {
    throw new Error("Invalid username or password");
  }

  const data = (await res.json()) as LoginResponse;

  const meRes = await fetch(`${BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${data.accessToken}` },
  });
  const me: MeResponse = meRes.ok ? ((await meRes.json()) as MeResponse) : {};
  const role: UserRole = me.role === "admin" ? "admin" : "customer";

  return {
    token: data.accessToken,
    expiresAt: Date.now() + SESSION_MINUTES * 60 * 1000,
    user: {
      id: String(data.id),
      name: `${data.firstName} ${data.lastName}`,
      email: data.email,
      role,
    },
  };
}
