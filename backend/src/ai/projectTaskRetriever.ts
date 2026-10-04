import { MemoryVectorStore } from "@langchain/classic/vectorstores/memory";
import prisma from "../lib/prisma";
import { aiConfig } from "./aiConfig";
import { OpenRouterEmbeddings } from "./openRouterEmbeddings";
import { taskToDocument } from "./taskDocumentMapper";

const embeddings = new OpenRouterEmbeddings();
const cachedStores = new Map<string, { version: string; store: Promise<MemoryVectorStore> }>();
const MAX_CACHED_PROJECTS = 5;

export async function retrieveSimilarProjectTasks(
    projectId: string,
    query: string,
) {
    const tasks = await prisma.task.findMany({
        where: {projectId},
        orderBy: { id: "asc" },
        select: {
            id: true,
            projectId: true,
            title: true,
            description: true,
            status: true,
            priority: true,
            updatedAt: true,
        },
    });

    if (tasks.length === 0) {
        cachedStores.delete(projectId);
        return [];
    }

    const version = tasks.map((task) => `${task.id}:${task.updatedAt.toISOString()}`).join("|");
    let cached = cachedStores.get(projectId);
    if (!cached || cached.version !== version) {
        cached = {
            version,
            store: MemoryVectorStore.fromDocuments(tasks.map(taskToDocument), embeddings),
        };
        cachedStores.set(projectId, cached);
        if (cachedStores.size > MAX_CACHED_PROJECTS) {
            cachedStores.delete(cachedStores.keys().next().value!);
        }
    }

    let vectorStore: MemoryVectorStore;
    try {
        vectorStore = await cached.store;
    } catch (error) {
        if (cachedStores.get(projectId) === cached) cachedStores.delete(projectId);
        throw error;
    }

    return vectorStore.similaritySearch(
        query,
        Math.min(aiConfig.retrievalTopK, tasks.length)
    )
}
