import { createAuthClient } from "better-auth/react";

/** Cliente do Better Auth no navegador; fala com `/api/auth/*` do próprio app. */
export const authClient = createAuthClient();

/** Falso só quando `VITE_AUTH_ENABLED=false` (usuário de desenvolvimento). */
export const authEnabled = import.meta.env.VITE_AUTH_ENABLED !== "false";

/** Encerra a sessão e redireciona. Rejeita se o servidor não confirmar a saída. */
export async function signOut(redirectTo = "/"): Promise<void> {
  const { error } = await authClient.signOut();
  if (error) throw new Error(error.message ?? "Sign-out failed");
  window.location.href = redirectTo;
}
