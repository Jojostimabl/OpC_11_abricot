function getRequiredEnv(name: string): string {
    const value = process.env[name]?.trim();

    if (!value) {
        throw new Error(`La variable ${name} est obligatoire.`);
    }
    return value;
}

function getPositiveInteger(
    name: string,
    fallback: number,
    maximum: number,
): number {
    const rawValue = process.env[name];

    if (!rawValue) {
        return fallback;
    }

    const parsedValue = Number.parseInt(rawValue, 10);

    if (
        !Number.isInteger(parsedValue) ||
        parsedValue <= 0 ||
        parsedValue > maximum
    ) {
        throw new Error(
      `${name} doit être un entier compris entre 1 et ${maximum}.`,
        );
    }
    return parsedValue;
}

export const aiConfig = {
  openRouterApiKey: getRequiredEnv("OPENROUTER_API_KEY"),
  chatModel: getRequiredEnv("OPENROUTER_CHAT_MODEL"),
  embeddingModel: getRequiredEnv("OPENROUTER_EMBEDDING_MODEL"),
  retrievalTopK: getPositiveInteger("AI_RETRIEVAL_TOP_K", 5, 10),
  maxGeneratedTasks: getPositiveInteger(
    "AI_MAX_GENERATED_TASKS",
    8,
    20,
  ),
};
