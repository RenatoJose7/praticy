import type { Placement } from "@praticy/content";
import {
  type PlacementAnswers,
  type PlacementBlock,
  type PlacementLevel,
  PlacementRequest,
  type PlacementState,
  type PlacementStep,
} from "@praticy/contracts";
import {
  gradePlacement,
  nextPlacementLevel,
  PLACEMENT,
  placementResult,
} from "@praticy/learning-engine";
import type { Hono, MiddlewareHandler } from "hono";
import type { AppDeps } from "./deps.ts";
import { ApiError } from "./errors.ts";
import { makeEvent } from "./events.ts";
import { idempotencyKey, readBody } from "./http.ts";
import type { SessionEnv } from "./session.ts";

const CONTENT_VERSION = "1";

/** Sem a resposta: nada do gabarito sai do servidor. */
const toPublic = (block: Placement): PlacementBlock => ({
  level: block.level,
  passage: { titlePt: block.passage.title_pt, textEn: block.passage.text_en },
  items: block.items.map((item) => ({
    id: item.id,
    skill: item.skill,
    promptEn: item.prompt_en,
    options: item.options,
  })),
});

/** Teste de nível em dois blocos. O servidor não guarda nada até o fim. */
export function placementRoutes(
  api: Hono<SessionEnv>,
  { store, content }: AppDeps,
  account: MiddlewareHandler<SessionEnv>,
): void {
  const blockOf = (level: PlacementLevel): Placement => {
    const block = content.placement.find((b) => b.level === level);
    if (!block) throw new ApiError("NOT_FOUND");
    return block;
  };
  const gradeOf = ({ level, answers }: PlacementAnswers) => {
    const { items } = blockOf(level);
    // Toda pergunta tem resposta, mesmo que seja "Não sei", e nenhuma vem de fora do bloco.
    const complete =
      Object.keys(answers).length === items.length &&
      items.every(({ id, options }) => {
        const answer = answers[id];
        return answer === null || options.some((o) => o.id === answer);
      });
    if (!complete) throw new ApiError("VALIDATION_FAILED");
    return gradePlacement(level, items, answers);
  };

  api.get("/placement", account, async (c) => {
    if (!content.placement.length)
      return c.json({ first: null, result: null } satisfies PlacementState);
    const { placement } = await store.readOnboarding(c.get("account").id);
    return c.json({
      first: toPublic(blockOf(PLACEMENT.first)),
      result: placement,
    } satisfies PlacementState);
  });

  api.post("/placement", account, async (c) => {
    const key = idempotencyKey(c);
    const { blocks } = await readBody(c, PlacementRequest);
    const [one, two] = blocks as [PlacementAnswers, PlacementAnswers?];
    if (one.level !== PLACEMENT.first) throw new ApiError("VALIDATION_FAILED");
    const first = gradeOf(one);
    const level = nextPlacementLevel(first);
    if (!two) return c.json({ block: toPublic(blockOf(level)) } satisfies PlacementStep);
    if (two.level !== level) throw new ApiError("VALIDATION_FAILED");

    const result = await store.recordPlacement(
      c.get("account").id,
      key,
      {
        contentVersion: CONTENT_VERSION,
        answers: blocks,
        result: placementResult(first, gradeOf(two)),
      },
      [
        // Sem alvo: o teste escolhe o começo, mas não prova domínio de nenhum objetivo.
        makeEvent({
          type: "assessment.completed",
          source: {
            app: "academy",
            feature: "placement",
            refId: "placement",
            contentVersion: CONTENT_VERSION,
          },
          idempotencyKey: key,
          targets: [],
          evidence: {
            strength: "recognition",
            helpUsed: [],
            classifier: "rule",
            confidence: 1,
          },
          contextKey: "placement",
        }),
      ],
    );
    return c.json({ result } satisfies PlacementStep);
  });

  api.post("/placement/skip", account, async (c) => {
    await store.markOnboarding(c.get("account").id, "placement_skipped");
    return c.body(null, 204);
  });
}
