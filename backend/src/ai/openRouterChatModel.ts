import { ChatOpenRouter } from "@langchain/openrouter";
import { aiConfig } from "./aiConfig";

export const openRouterChatModel = new ChatOpenRouter({
  apiKey: aiConfig.openRouterApiKey,
  model: aiConfig.chatModel,
  temperature: 0.1,
  maxTokens: 1800,
  maxRetries: 2,
  siteName: "Abricot",
  provider: {
    data_collection: "deny",
  },
});