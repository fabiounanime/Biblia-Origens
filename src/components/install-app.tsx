import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";
import { cx } from "@/components/ui";

/** Evento do Chrome, Edge e Samsung Internet; não faz parte dos tipos do DOM. */
type InstallPromptEvent = Event & {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
};

declare global {
  interface Window {
    /** Guardado pelo script do <head> (__root.tsx), antes de o React carregar. */
    boInstallPrompt?: InstallPromptEvent | null;
    boInstalled?: boolean;
  }
}

const DISMISS_KEY = "bo:instalar-fechado";

function isStandalone(): boolean {
  return (
    window.matchMedia("(display-mode: standalone)").matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  );
}

/** Passo a passo para quando o navegador não oferece a janela de instalação. */
function manualSteps(ua: string): string {
  if (/SamsungBrowser/i.test(ua)) return "Toque no menu ☰, depois em “Adicionar página a” e “Tela inicial”.";
  // O iPad se apresenta como Mac no Safari; a tela de toque o distingue.
  const ios = /iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && navigator.maxTouchPoints > 1);
  if (ios) return "No Safari, toque em Compartilhar e depois em “Adicionar à Tela de Início”.";
  return "Abra o menu ⋮ do navegador e toque em “Instalar app” ou “Adicionar à tela inicial”.";
}

export function InstallApp({ dismissible = false, className }: { dismissible?: boolean; className?: string }) {
  // Começa escondido: no servidor não há como saber se o app já está instalado.
  const [visible, setVisible] = useState(false);
  const [steps, setSteps] = useState<string | null>(null);

  useEffect(() => {
    let dismissed = false;
    try {
      dismissed = dismissible && localStorage.getItem(DISMISS_KEY) === "1";
    } catch {
      /* armazenamento bloqueado: mostra o cartão */
    }
    const refresh = () => setVisible(!dismissed && !isStandalone() && !window.boInstalled);
    refresh();
    window.addEventListener("bo:install-change", refresh);
    return () => window.removeEventListener("bo:install-change", refresh);
  }, [dismissible]);

  if (!visible) return null;

  const install = async () => {
    const event = window.boInstallPrompt;
    if (!event) {
      setSteps(manualSteps(navigator.userAgent));
      return;
    }
    window.boInstallPrompt = null; // o navegador só aceita usar o evento uma vez
    await event.prompt();
    const { outcome } = await event.userChoice;
    if (outcome === "accepted") setVisible(false);
  };

  const dismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {
      /* sem armazenamento: fecha só nesta visita */
    }
    setVisible(false);
  };

  return (
    <section
      aria-label="Instalar o app"
      className={cx("rounded-3xl border border-line bg-surface p-4 shadow-edge sm:p-5", className)}
    >
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3">
        <div className="min-w-0 flex-1">
          <p className="font-semibold">Bíblia Origens no seu aparelho</p>
          <p className="text-sm text-muted">Abra pela tela inicial, em tela cheia.</p>
        </div>
        <button
          type="button"
          onClick={() => void install()}
          className="order-last inline-flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-full bg-tekhelet px-4 sm:order-none sm:w-auto text-sm font-semibold text-on-accent"
        >
          <Download className="size-4" aria-hidden />
          Instalar app
        </button>
        {dismissible ? (
          <button
            type="button"
            onClick={dismiss}
            aria-label="Fechar aviso de instalação"
            className="-mr-2 grid size-11 shrink-0 place-items-center rounded-full text-muted hover:text-fg"
          >
            <X className="size-4" aria-hidden />
          </button>
        ) : null}
      </div>
      {steps ? (
        <p role="status" className="mt-3 text-sm text-soft">
          {steps}
        </p>
      ) : null}
    </section>
  );
}
