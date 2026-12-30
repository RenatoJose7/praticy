import type { Mail } from "./auth/provider.ts";

/** O token vai depois do `#`, que o navegador não envia ao servidor. */
export function linkOf(mail: Mail, origin: string): string {
  const page = mail.kind === "signup" ? "confirmar" : "nova-senha";
  const hash = new URLSearchParams({ token: mail.token });
  const name = safeName(mail.name);
  if (name) hash.set("nome", name);
  return `${origin}/academy/${page}#${hash}`;
}

/**
 * Qualquer um pode cadastrar o e-mail de outra pessoa e escolher o "nome". Só entra texto
 * curto, sem endereço nem marcação: o resto sairia com a nossa assinatura.
 */
function safeName(name: string | undefined): string | null {
  const clean = name?.trim() ?? "";
  return /^[\p{L}\p{M}'’ -]{1,30}$/u.test(clean) ? clean : null;
}

const TEXTS = {
  signup: {
    title: (name: string | null) => (name ? `Boas-vindas, ${name}!` : "Boas-vindas!"),
    lead: "Falta pouco para começar a estudar. Digite este código na tela em que você criou a conta:",
    button: "Ativar pelo link",
    ignore: "Se você não criou uma conta no Praticy, ignore este e-mail. Nada será ativado.",
    subject: "é o seu código do Praticy",
  },
  recovery: {
    title: () => "Vamos trocar sua senha",
    lead: "Digite este código na tela em que você pediu a troca:",
    button: "Trocar pelo link",
    ignore: "Se você não pediu a troca, ignore este e-mail. Sua senha continua a mesma.",
    subject: "é o código para trocar sua senha",
  },
};

/** Leitores de e-mail ignoram folhas de estilo: por isso tabela e estilo em cada elemento. */
export function renderMail(mail: Mail, link: string, image: string) {
  const text = TEXTS[mail.kind];
  const title = text.title(safeName(mail.name));
  const href = link.replaceAll("&", "&amp;").replaceAll('"', "&quot;");
  const p = "margin:0 0 20px;font-size:17px;line-height:1.5;color:#22303c";
  const html = `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width">
<meta name="color-scheme" content="light">
<title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#e8f1ff">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#e8f1ff">
<tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border-radius:24px;font-family:Nunito,'Trebuchet MS',Verdana,sans-serif">
<tr><td style="padding:12px 12px 0"><img src="${image}" width="496" alt="" style="display:block;width:100%;height:auto;border-radius:16px"></td></tr>
<tr><td style="padding:28px 28px 32px">
<h1 style="margin:0 0 12px;font-size:28px;line-height:1.2;color:#22303c">${title}</h1>
<p style="${p}">${text.lead}</p>
<p style="margin:0 0 24px;padding:18px 8px;background:#e8f1ff;border-radius:14px;text-align:center;font-size:36px;font-weight:bold;letter-spacing:8px;color:#1148a8">${mail.code}</p>
<p style="${p}">Está em outro aparelho? Use o botão:</p>
<p style="margin:0 0 28px"><a href="${href}" style="display:inline-block;padding:14px 24px;background:#1a63e0;border-bottom:4px solid #1148a8;border-radius:14px;font-size:17px;font-weight:bold;color:#ffffff;text-decoration:none">${text.button}</a></p>
<p style="margin:0;font-size:14px;line-height:1.5;color:#566573">${text.ignore} Nunca pedimos este código por mensagem ou telefone.</p>
</td></tr>
</table>
</td></tr>
</table>
</body>
</html>`;
  const plain = [title, text.lead, mail.code, `${text.button}: ${link}`, text.ignore].join("\n\n");
  return { subject: `${mail.code} ${text.subject}`, html, text: plain };
}

/** Publicado, a imagem tem endereço; no computador, ela vai anexada. */
export type MailImage = { src: string } | { base64: string };

/** Envio pelo Resend, por HTTP. Lança se o serviço recusar; a mensagem não traz dado da pessoa. */
export function createResendMailer(
  { apiKey, from }: { apiKey: string; from: string },
  fetcher: typeof fetch = fetch,
) {
  return async (mail: Mail, link: string, image: MailImage): Promise<void> => {
    const attached = "base64" in image;
    const content = renderMail(mail, link, attached ? "cid:capa" : image.src);
    let status: number;
    try {
      const res = await fetcher("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          authorization: `Bearer ${apiKey}`,
          "content-type": "application/json",
          // Sem este cabeçalho o Resend recusa o pedido.
          "user-agent": "praticy/1.0",
        },
        body: JSON.stringify({
          from,
          to: [mail.to],
          ...content,
          ...(attached
            ? {
                attachments: [{ filename: "capa.jpg", content: image.base64, content_id: "capa" }],
              }
            : {}),
        }),
        signal: AbortSignal.timeout(8000),
      });
      status = res.status;
    } catch {
      throw new Error("resend unreachable");
    }
    if (status >= 400) throw new Error(`resend ${status}`);
  };
}
