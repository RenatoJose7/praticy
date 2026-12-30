import { expect, it } from "vitest";
import type { Mail } from "../src/auth/provider.ts";
import { createResendMailer, linkOf, renderMail } from "../src/mail.ts";

const mail: Mail = { to: "ana@example.test", kind: "signup", token: "t", code: "123456" };
const render = (name: string) => {
  const named = { ...mail, name };
  return renderMail(named, linkOf(named, "https://app.test"), "cid:capa");
};

it("o e-mail traz nome, código e link, também em texto puro", () => {
  const { subject, html, text } = render("Ana Júlia");
  expect(subject).toContain("123456");
  for (const body of [html, text]) {
    expect(body).toContain("Boas-vindas, Ana Júlia!");
    expect(body).toContain("123456");
    expect(body).toContain("https://app.test/academy/confirmar#token=t");
  }
});

it("nome com endereço ou marcação fica de fora", () => {
  for (const name of ["<img src=x>", "Acesse golpe.example", "https://golpe", "a".repeat(31)]) {
    const { html, text } = render(name);
    expect(html).toContain("Boas-vindas!");
    expect(html + text).not.toContain(name);
  }
});

it("a troca de senha tem texto e página próprios", () => {
  const recovery: Mail = { ...mail, kind: "recovery" };
  const { html } = renderMail(recovery, linkOf(recovery, "https://app.test"), "cid:capa");
  expect(html).toContain("trocar sua senha");
  expect(html).toContain("/academy/nova-senha#token=t");
});

it("envia pelo Resend e, se ele recusar, não põe dado da pessoa no erro", async () => {
  const sent: RequestInit[] = [];
  const replies = [200, 403];
  const send = createResendMailer({ apiKey: "chave", from: "P <p@app.test>" }, (async (
    _url: string,
    init: RequestInit,
  ) => {
    sent.push(init);
    return new Response("{}", { status: replies.shift() as number });
  }) as unknown as typeof fetch);
  await send(mail, "https://app.test/x", { base64: "AA==" });
  const headers = new Headers(sent[0]?.headers);
  expect([headers.get("authorization"), headers.has("user-agent")]).toEqual(["Bearer chave", true]);
  expect(JSON.parse(sent[0]?.body as string)).toMatchObject({
    from: "P <p@app.test>",
    to: [mail.to],
    attachments: [{ filename: "capa.jpg", content: "AA==", content_id: "capa" }],
  });
  await expect(send(mail, "https://app.test/x", { src: "https://app.test/i.jpg" })).rejects.toThrow(
    /^resend 403$/,
  );
});
