import { z } from "zod";

import { Embeddings } from "@langchain/core/embeddings";
import { aiConfig } from "./aiConfig";

const embeddingResponseSchema = z.object({
    data: z.array(
        z.object({
            index: z.number().int().nonnegative(),
            embedding: z.array(z.number()),
        })
    )
});

export class OpenRouterEmbeddings extends Embeddings {
  constructor() {
    super({
      maxConcurrency: 2,
      maxRetries: 2,
    });
  }

  async embedDocuments(documents: string[]): Promise<number[][]> {
    if (documents.length === 0) {
      return [];
    }

    return this.generateEmbeddings(documents);
    }

    async embedQuery(query: string): Promise<number[]> {
        const embeddings = await this.generateEmbeddings([query]);
        const embedding = embeddings[0];

        if (!embedding) {
            throw new Error("OpenRouter n’a retourné aucun embedding.");
        }

        return embedding;
    }

    private async generateEmbeddings(input: string[]): Promise<number[][]> {
        return this.caller.call(async () => {
            const response = await fetch(
                "https://openrouter.ai/api/v1/embeddings",
                {
        method: "POST",
        headers: {
            Authorization: `Bearer ${aiConfig.openRouterApiKey}`,
            "Content-Type": "application/json",
            "HTTP-Referer": "http://localhost:3000",
            "X-OpenRouter-Title": "Abricot",
        },
        body: JSON.stringify({
            model: aiConfig.embeddingModel,
            input,
        }),
        signal: AbortSignal.timeout(20_000),
        },
    );

    if (!response.ok) {
        throw new Error(
        `OpenRouter Embeddings a répondu avec le statut ${response.status}.`,
        );
    }

    const rawPayload: unknown = await response.json();
    const payload = embeddingResponseSchema.parse(rawPayload);

    return payload.data
        .sort((a, b) => a.index - b.index)
        .map((item) => item.embedding);
    }) ;
    }
}
