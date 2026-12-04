import assert from "node:assert/strict";
import { test } from "node:test";
import { betterAuth } from "better-auth";
import { memoryAdapter } from "better-auth/adapters/memory";
import { handleOAuthUserInfo } from "better-auth/oauth2";
import { accountLinking } from "./account-linking.ts";

async function entrarComGoogle(emailVerificado: boolean) {
  const db: Record<string, Record<string, unknown>[]> = { user: [], session: [], account: [], verification: [] };
  const auth = betterAuth({
    baseURL: "http://localhost:8080",
    secret: "segredo-apenas-de-teste-0123456789abcdef",
    database: memoryAdapter(db),
    emailAndPassword: { enabled: true },
    account: { accountLinking },
  });
  const email = "leitor@example.test";
  await auth.api.signUpEmail({ body: { name: "Leitor", email, password: "senha-de-teste-123" } });
  db.user[0].emailVerified = emailVerificado;
  const context = await auth.$context;
  const result = await handleOAuthUserInfo({ context } as never, {
    userInfo: { id: "google-1", email, name: "Leitor", emailVerified: true },
    account: { providerId: "google", accountId: "google-1" },
  } as never);
  return { result, contas: db.account.map((conta) => conta.providerId) };
}

test("Google não se vincula a uma conta com e-mail não confirmado", async () => {
  const { result, contas } = await entrarComGoogle(false);
  assert.equal(result.error, "account not linked");
  assert.deepEqual(contas, ["credential"]);
});

test("Google se vincula quando o e-mail local está confirmado", async () => {
  const { result, contas } = await entrarComGoogle(true);
  assert.equal(result.error, null);
  assert.deepEqual(contas, ["credential", "google"]);
});
