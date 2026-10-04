import rateLimit from "express-rate-limit";
import type { AuthRequest } from "../types";

export const aiGenerationLimiter = rateLimit({
  windowMs: 15 * 60 * 1_000,
  limit: 10,
  standardHeaders: "draft-8",
  legacyHeaders: false,
  keyGenerator: (request) => {
    const authRequest = request as AuthRequest;
    return authRequest.user?.id ?? request.ip ?? "anonymous";
  },
  message: {
    success: false,
    message:
      "Trop de demandes de génération. Veuillez réessayer dans quelques minutes.",
    code: "AI_RATE_LIMIT_EXCEEDED",
  },
});