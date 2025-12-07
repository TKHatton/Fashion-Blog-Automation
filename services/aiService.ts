import Anthropic from "@anthropic-ai/sdk";
import OpenAI from "openai";
import {
    PLANNER_SYSTEM_PROMPT,
    EVALUATOR_SYSTEM_PROMPT,
    PLAN_CREATOR_SYSTEM_PROMPT,
    BUILDER_SYSTEM_PROMPT
} from "../constants";

// Claude client for planning and reasoning
const getClaudeClient = () => {
    const apiKey = process.env.CLAUDE_API_KEY;
    if (!apiKey) {
        throw new Error("Claude API Key not found");
    }
    return new Anthropic({
        apiKey,
        dangerouslyAllowBrowser: true
    });
};

// OpenAI client for automation execution
const getOpenAIClient = () => {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
        throw new Error("OpenAI API Key not found");
    }
    return new OpenAI({
        apiKey,
        dangerouslyAllowBrowser: true
    });
};

export const exploreApproaches = async (description: string) => {
    const openai = getOpenAIClient();
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            messages: [
                {
                    role: "system",
                    content: PLANNER_SYSTEM_PROMPT
                },
                {
                    role: "user",
                    content: `Generate 2-3 different approaches to build this Make.com automation:\n\n${description}\n\nProvide your analysis in JSON format.`
                }
            ],
            response_format: { type: "json_object" }
        });

        const content = response.choices[0]?.message?.content;
        if (!content) {
            throw new Error("No content in OpenAI response");
        }

        return JSON.parse(content);
    } catch (error) {
        console.error("Error exploring approaches:", error);
        throw error;
    }
};

export const evaluateApproaches = async (approaches: any, description: string) => {
    const openai = getOpenAIClient();
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            messages: [
                {
                    role: "system",
                    content: EVALUATOR_SYSTEM_PROMPT
                },
                {
                    role: "user",
                    content: `Original automation goal:\n${description}\n\nHere are the different approaches:\n${JSON.stringify(approaches, null, 2)}\n\nEvaluate each approach and recommend the best one.`
                }
            ],
            response_format: { type: "json_object" }
        });

        const content = response.choices[0]?.message?.content;
        if (!content) {
            throw new Error("No content in OpenAI response");
        }

        return JSON.parse(content);
    } catch (error) {
        console.error("Error evaluating approaches:", error);
        throw error;
    }
};

export const createPlan = async (description: string, selectedApproach: any) => {
    const openai = getOpenAIClient();
    try {
        const approachContext = selectedApproach ? `Using this selected approach: ${JSON.stringify(selectedApproach)}` : "";
        const response = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            messages: [
                {
                    role: "system",
                    content: PLAN_CREATOR_SYSTEM_PROMPT
                },
                {
                    role: "user",
                    content: `Analyze this automation request and create a plan:\n\n${description}\n\n${approachContext}\n\nDetermine if this can be built as one simple Make scenario, or if it needs to be broken into multiple simpler automations.`
                }
            ],
            response_format: { type: "json_object" }
        });

        const content = response.choices[0]?.message?.content;
        if (!content) {
            throw new Error("No content in OpenAI response");
        }

        return JSON.parse(content);
    } catch (error) {
        console.error("Error creating plan:", error);
        throw error;
    }
};

export const generateBlueprint = async (description: string) => {
    const openai = getOpenAIClient();
    try {
        const response = await openai.chat.completions.create({
            model: "gpt-4-turbo-preview",
            messages: [
                {
                    role: "system",
                    content: BUILDER_SYSTEM_PROMPT
                },
                {
                    role: "user",
                    content: `User's requirement: ${description}`
                }
            ],
            response_format: { type: "json_object" }
        });

        const content = response.choices[0]?.message?.content;
        if (!content) {
            throw new Error("No content in OpenAI response");
        }

        let text = content;
        // Extract JSON if wrapped in markdown
        if (text.includes("```json")) {
            const start = text.indexOf("```json") + 7;
            const end = text.indexOf("```", start);
            text = text.substring(start, end);
        } else if (text.includes("```")) {
            const start = text.indexOf("```") + 3;
            const end = text.indexOf("```", start);
            text = text.substring(start, end);
        }

        return JSON.parse(text.trim());
    } catch (error) {
        console.error("Error generating blueprint:", error);
        throw error;
    }
};
