import { generatedTasksSchema } from "./generatedTaskSchema";
import { buildTaskGenerationPrompt } from "./taskGenerationPrompt";
import { openRouterChatModel } from "./openRouterChatModel";
import { retrieveSimilarProjectTasks } from "./projectTaskRetriever";

const structuredTaskModel = openRouterChatModel.withStructuredOutput(
    generatedTasksSchema,
    {
        name: "generated_project_tasks",
        method: "functionCalling",
        strict: true,
    },
);

export async function generateProjectTaskDrafts(
    projectId: string,
    userPrompt: string,
) {
    const similarTasks = await retrieveSimilarProjectTasks(
        projectId,
        userPrompt,
    );

    const prompt = buildTaskGenerationPrompt(userPrompt, similarTasks);

    const generatedResult = await structuredTaskModel.invoke([
        {
        role: "system",
        content:
            "Tu aides à préparer des tâches de gestion de projet. Tu produis uniquement des brouillons destinés à être relus par un humain.",
        },
        {
        role: "user",
        content: prompt,
        },
  ]);

  return generatedTasksSchema.parse(generatedResult).tasks;
}