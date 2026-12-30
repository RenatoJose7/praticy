# Modelo de ameaças

**Responsabilidade:** ativos, ameaças e controles. IA em [ai-security.md](ai-security.md); abuso em [abuse-prevention.md](abuse-prevention.md).

## 1. Ativos

Contas e sessões; textos e histórico do aluno; segredos narrativos; chaves de serviço; cota e orçamento de IA; integridade do progresso; conteúdo publicado.

## 2. Fronteiras

Navegador (não confiável) → API → banco, R2 e IA. A saída da IA também é **não confiável**.

## 3. STRIDE

| Ameaça | Cenário | Controle | Teste |
|---|---|---|---|
| Falsificar identidade | Roubo de sessão por XSS | Cookie `HttpOnly`, CSP, sem HTML de usuário | Injeção em todos os campos |
| Falsificar identidade | Senhas vazadas em massa | Turnstile, limite por conta e IP | Carga simulada |
| Adulterar | Enviar "acertei" pela API | Servidor corrige e emite eventos | Requisição forjada |
| Adulterar | Alterar o save | Cliente só envia ações; servidor valida | Ação fora da cena |
| Adulterar | Falsificação entre sites (CSRF) | `SameSite`, `Origin`, JSON obrigatório | Página externa |
| Repudiar | Administrador nega publicação | Auditoria só de acréscimo | Revisão |
| Expor | Ler dados de outra pessoa | RLS e verificação de posse | Dois usuários em toda rota |
| Expor | Segredo em rede, log ou arquivo | Execução no servidor, IDs opacos | Busca de marcadores |
| Expor | Chave no pacote do navegador | Segredos só no Worker | Varredura na CI |
| Expor | Gabarito antes da resposta | Rotas de conteúdo sem gabarito | Inspeção do contrato |
| Negar serviço | Esgotar 100 mil requisições por dia | Limites, estáticos fora do Worker, regra de borda | Carga |
| Negar serviço | Texto enorme | Limite de tamanho antes de processar | Entradas-limite |
| Elevar privilégio | Aluno vira admin | Papel só no servidor, verificado por requisição, TOTP | Troca de papel |
| Cadeia de suprimentos | Pacote malicioso | Arquivo de travas, atualizações revisadas, scripts de instalação bloqueados | CI |

## 4. Controles de base

- CSP sem `unsafe-inline` em script; `frame-ancestors 'none'`; HSTS; `nosniff`.
- `Permissions-Policy`: microfone só na própria origem.
- React escapa texto; `dangerouslySetInnerHTML` proibido por lint.
- Credencial privilegiada do banco restrita a um módulo.
- Registros sem corpo de requisição, token ou texto do aluno.

A biblioteca Phaser pode exigir ajuste de CSP para `blob:`; confirmar na Fase 1.

## 5. Incidente

1. Conter: desligar a função, revogar sessões e chaves.
2. Preservar registros.
3. Avaliar dados e pessoas afetadas.
4. Comunicar conforme [privacy-lgpd.md](privacy-lgpd.md).
5. Corrigir, testar e registrar a causa.

## 6. Riscos aceitos

- Um administrador tem acesso técnico a tudo.
- Quem extrair os recursos já liberados pode copiá-los.
- Mesma origem para as aplicações.

Nenhuma dessas medidas foi testada; não há código.
