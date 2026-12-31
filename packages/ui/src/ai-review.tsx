import type { ReviewReply, ReviewRequest, WritingReview } from "@praticy/contracts";
import { useEffect, useRef, useState } from "react";
import { api } from "./api.ts";
import { playSound } from "./sound.ts";

const VERDICT: Record<WritingReview["verdict"], string> = {
  correct: "Está certo.",
  small_fixes: "Dá para entender. Só pequenos ajustes.",
  incorrect: "Ainda precisa de correção.",
  off_task: "O texto não responde ao que foi pedido.",
};

/** Correção da IA para um texto. Opinião à parte: não muda acerto, progresso nem história. */
export function AiReview({ request }: { request: ReviewRequest }) {
  const [reply, setReply] = useState<ReviewReply | null>(null);
  // Cada montagem corrige um texto só, e uma vez só: cada pedido custa.
  const asked = useRef(false);
  useEffect(() => {
    if (asked.current) return;
    asked.current = true;
    api<ReviewReply>("POST", "/writing/feedback", request)
      .then((next) => {
        setReply(next);
        if (next.review) playSound("corrected");
      })
      .catch(() => setReply({ review: null }));
  }, [request]);

  const review = reply?.review;
  return (
    <section
      aria-label="Correção da IA"
      aria-live="polite"
      className="grid gap-3 rounded-control border-2 border-line bg-surface px-4 py-3"
    >
      <h2 className="text-base text-primary">Correção da IA</h2>
      {!reply && <p>Lendo seu texto</p>}
      {reply && !review && (
        <p className="text-secondary">
          {reply.reason === "quota_exhausted"
            ? "As correções por IA de hoje acabaram. Voltam em até 24 horas."
            : "A IA não conseguiu corrigir agora. O resto continua funcionando."}
        </p>
      )}
      {review && (
        <>
          <p>
            <strong>{VERDICT[review.verdict]}</strong> {review.commentPt}
          </p>
          {review.verdict !== "correct" && (
            <p lang="en" className="rounded-control bg-tint px-4 py-3 text-lg font-extrabold">
              {review.corrected}
            </p>
          )}
          {review.notes.map((n) => (
            <p key={n.excerpt + n.suggestion}>
              <q lang="en">{n.excerpt}</q> fica melhor como{" "}
              <strong lang="en" className="text-success">
                {n.suggestion}
              </strong>
              . <span className="text-secondary">{n.explanationPt}</span>
            </p>
          ))}
          <p className="text-sm text-secondary">
            Feita pela OpenAI, que recebe só o texto. A IA pode errar e não muda seu progresso.
          </p>
        </>
      )}
    </section>
  );
}
