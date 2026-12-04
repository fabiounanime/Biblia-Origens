/**
 * Vínculo entre o login com Google e uma conta que já tem o mesmo e-mail.
 *
 * `requireLocalEmailVerified` fica ligado: o app não confirma e-mail no cadastro com
 * senha, então vincular sozinho deixaria quem cadastrou o e-mail de outra pessoa
 * entrar na conta dela depois.
 */
export const accountLinking = {
  enabled: true,
  requireLocalEmailVerified: true,
};
