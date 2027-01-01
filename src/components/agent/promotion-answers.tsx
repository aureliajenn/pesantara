import { PROMOTION_ANSWERS } from "@/components/promotions/message-preview";
import { Button } from "@/components/ui/button";
import { formatDayAndMonth } from "@/lib/format";
import type { AgentPromotion } from "@/lib/types";

type PromotionAnswersProps = {
  promotion: AgentPromotion | undefined;
  answering: boolean;
  onAnswer: (answer: string, promotionId: string) => void;
};

export function PromotionAnswers({ promotion, answering, onAnswer }: PromotionAnswersProps) {
  if (!promotion || promotion.status === "ANSWERED" || answering) return null;
  if (promotion.status === "ENDED") {
    return (
      <p className="text-small text-muted">
        Promosi ini berakhir pada {formatDayAndMonth(promotion.validUntil)}.
      </p>
    );
  }
  return (
    <div role="group" aria-label="Jawab promosi" className="flex gap-2">
      {PROMOTION_ANSWERS.map((answer) => (
        <Button key={answer} onClick={() => onAnswer(answer, promotion.id)}>
          {answer}
        </Button>
      ))}
    </div>
  );
}
