import { TERMS_VERSION } from "@praticy/contracts/terms";
import { useEffect } from "react";

const titles = { termos: "Termos de Uso", privacidade: "Política de Privacidade" };
type DocumentName = keyof typeof titles;
const address = (name: DocumentName) => `/academy/criar-conta?documento=${name}`;
const email = "renatojosesfc@gmail.com";

export function LegalLinks() {
  return (
    <p className="text-secondary">
      Leia os{" "}
      <a href={address("termos")} target="_blank" rel="noopener noreferrer">
        {titles.termos}
      </a>{" "}
      e a{" "}
      <a href={address("privacidade")} target="_blank" rel="noopener noreferrer">
        {titles.privacidade}
      </a>
      . Os links abrem em outra aba.
    </p>
  );
}

const terms = [
  [
    "Quem pode usar",
    "O Praticy é um serviço de estudo de inglês da Mireva Design & Sistemas. Este beta é gratuito e destinado a pessoas com 18 anos ou mais. Ao criar sua conta, você declara ter essa idade e aceita estes termos.",
  ],
  [
    "Como funciona o beta",
    "Você pode praticar com aulas e histórias. O teste de nível é opcional e sugere um ponto de partida. Resultados e correções podem conter erros e não certificam proficiência. Durante o beta, podemos alterar atividades ou interromper o serviço para manutenção.",
  ],
  [
    "Cuide da sua conta",
    "Use um e-mail seu. Guarde a senha e os códigos de acesso em segredo. Se suspeitar de uso indevido, encerre as sessões nos outros aparelhos e avise a equipe. Nunca envie senhas ou códigos ao suporte.",
  ],
  [
    "Uso responsável",
    "Use o material para seu estudo pessoal. Respeite os direitos de quem criou os textos, imagens e sons. Não tente acessar contas alheias, contornar limites ou interferir no serviço. Envie somente textos e imagens que possa compartilhar.",
  ],
  [
    "Bloqueio e encerramento",
    "A administração pode bloquear o acesso para proteger a conta, investigar abuso ou impedir uso indevido. Para contestar o bloqueio, escreva para a equipe. Você pode encerrar sua participação em Conta, na seção Seus dados.",
  ],
  [
    "Mudanças nos termos",
    "A versão exibida no cadastro fica registrada com a declaração de idade. Estes termos não limitam os direitos garantidos por lei.",
  ],
];

const privacy = [
  [
    "Quem é responsável",
    "A Mireva Design & Sistemas é responsável pelo tratamento dos dados pessoais no Praticy. Usamos os dados para manter sua conta, oferecer atividades, acompanhar o aprendizado e proteger o serviço.",
  ],
  [
    "Cadastro e acesso",
    "Registramos nome de exibição, e-mail, declaração de maioridade e versão dos termos. O Supabase gerencia a autenticação e guarda a senha em forma de hash quando você usa senha. Se escolher o Google, usamos seu identificador e e-mail verificado. Cookies de sessão mantêm seu acesso e um cookie temporário protege a entrada pelo Google.",
  ],
  [
    "Seu aprendizado",
    "Guardamos preferências, respostas, textos, resultados do teste de nível, revisões e escolhas nas histórias. Esses dados ajudam a recomendar um ponto de partida e retomar atividades. Você pode pular ou refazer o teste. O Praticy não armazena gravações da sua voz.",
  ],
  [
    "Segurança e suporte",
    "Usamos dados técnicos, como IP e navegador, para limitar tentativas e investigar falhas. Ao avisar um erro, você envia a descrição, a tela em uso, dados do navegador e, se quiser, uma captura. Oculte dados pessoais e evite informações sensíveis em imagens e respostas. Administradores têm acesso técnico aos dados das contas. Registramos ações como bloqueios e desbloqueios.",
  ],
  [
    "Bases legais propostas",
    "Para prestar o serviço, propomos a execução do contrato. Para prevenir abusos e corrigir falhas, propomos o legítimo interesse, sujeito à avaliação dos efeitos sobre seus direitos. Essas bases ainda precisam de revisão jurídica.",
  ],
  [
    "Fornecedores e outros países",
    "A Cloudflare entrega o site e processa o tráfego. O Supabase mantém o banco de dados e a autenticação. O Resend entrega e-mails de acesso. O Google participa se você escolher essa forma de entrada. Quando você escreve em uma aula ou história, o texto pode ir para a OpenAI, que devolve uma correção. Vai só o texto e o enunciado, sem seu nome, e-mail ou identificador. E-mails, telefones e CPFs reconhecidos são removidos antes, mas a remoção pode falhar: evite escrever dados pessoais nas respostas. Alguns fornecedores podem tratar dados fora do Brasil. As garantias para essas transferências ainda estão em revisão.",
  ],
  [
    "Por quanto tempo",
    "A previsão é guardar os dados da conta, respostas e testes até a exclusão. Para os registros detalhados de aprendizagem, prevemos 12 meses e depois resumos. Para registros técnicos, 30 dias. Para avisos de erro e capturas, 90 dias. Para auditoria administrativa, 24 meses. A limpeza automática ainda está em implantação.",
  ],
  [
    "Como baixar ou excluir",
    "Em Conta, abra Seus dados e confirme a senha para baixar uma cópia em JSON ou excluir sua conta. Se entrou apenas com Google, use Esqueci a senha na tela de entrada para definir uma senha. A exclusão interrompe o acesso de imediato. A meta é apagar os dados da conta em até sete dias. Mantemos um registro mínimo da exclusão para evitar que uma restauração recupere a conta.",
  ],
  [
    "Seus direitos",
    "Você pode solicitar confirmação de tratamento, acesso, correção, informações sobre compartilhamento, portabilidade ou exclusão, conforme a lei. Também pode pedir explicações e revisão de decisões automatizadas ou contestar uma recomendação de nível. Use o contato abaixo, inclusive se perdeu o acesso à conta.",
  ],
];

export function LegalPage({ name }: { name: DocumentName }) {
  const other = name === "termos" ? "privacidade" : "termos";
  useEffect(() => {
    document.title = `${titles[name]} · Praticy`;
  }, [name]);
  return (
    <main className="mx-auto max-w-3xl px-5 py-8 sm:py-12">
      <a href="/academy/criar-conta">Voltar ao cadastro</a>
      <article className="mt-6 grid gap-7 rounded-panel bg-surface p-5 sm:p-10">
        <header className="grid gap-3">
          <p className="font-bold text-primary">Praticy · Beta</p>
          <h1 className="text-3xl sm:text-4xl">{titles[name]}</h1>
          <p className="text-secondary">
            Rascunho de{" "}
            <time dateTime={TERMS_VERSION}>{TERMS_VERSION.split("-").reverse().join("/")}</time> ·
            Revisão jurídica pendente
          </p>
        </header>
        {(name === "termos" ? terms : privacy).map(([heading, body]) => (
          <section key={heading}>
            <h2 className="mb-2 text-xl">{heading}</h2>
            <p className="leading-relaxed">{body}</p>
          </section>
        ))}
        <section>
          <h2 className="mb-2 text-xl">Contato</h2>
          <p>Mireva Design &amp; Sistemas</p>
          <a className="wrap-anywhere" href={`mailto:${email}`}>
            {email}
          </a>
        </section>
        <footer className="flex flex-wrap gap-4 border-t border-line pt-5">
          <a href={address(other)}>{titles[other]}</a>
          {name === "privacidade" && (
            <a href="https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709.htm">
              Lei Geral de Proteção de Dados
            </a>
          )}
        </footer>
      </article>
    </main>
  );
}
