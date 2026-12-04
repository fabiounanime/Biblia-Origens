import { createMiddleware } from "@tanstack/react-start";

/**
 * Middleware das funções de servidor: entrega o id do usuário verificado em
 * `context.userId` (sessão por cookie). Sem sessão, lança `UnauthorizedError`.
 * Toda consulta de dados do usuário deve filtrar por esse id.
 */
export const authMiddleware = createMiddleware({ type: "function" }).server(async ({ next }) => {
  // Só módulos `*.server` aqui: este arquivo também entra no bundle do navegador.
  const { assertSameSiteRequest } = await import("./isolation.server");
  const { requireUserId } = await import("./verify.server");
  assertSameSiteRequest();
  const userId = await requireUserId();
  return next({ context: { userId } });
});
