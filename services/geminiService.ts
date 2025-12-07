import { GoogleGenAI, Type } from "@google/genai";
import { 
    PLANNER_SYSTEM_PROMPT, 
    EVALUATOR_SYSTEM_PROMPT, 
    PLAN_CREATOR_SYSTEM_PROMPT,
    BUILDER_SYSTEM_PROMPT 
} from "../constants";

const getClient = () => {
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
        throw new Error("API Key not found");
    }
    return new GoogleGenAI({ apiKey });
};

export const exploreApproaches = async (description: string) => {
    const ai = getClient();
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Generate 2-3 different approaches to build this Make.com automation:\n\n${description}\n\nProvide your analysis in JSON format.`,
            config: {
                systemInstruction: PLANNER_SYSTEM_PROMPT,
                responseMimeType: "application/json",
            }
        });
        return JSON.parse(response.text || "{}");
    } catch (error) {
        console.error("Error exploring approaches:", error);
        throw error;
    }
};

export const evaluateApproaches = async (approaches: any, description: string) => {
    const ai = getClient();
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Original automation goal:\n${description}\n\nHere are the different approaches:\n${JSON.stringify(approaches, null, 2)}\n\nEvaluate each approach and recommend the best one.`,
            config: {
                systemInstruction: EVALUATOR_SYSTEM_PROMPT,
                responseMimeType: "application/json",
            }
        });
        return JSON.parse(response.text || "{}");
    } catch (error) {
        console.error("Error evaluating approaches:", error);
        throw error;
    }
};

export const createPlan = async (description: string, selectedApproach: any) => {
    const ai = getClient();
    try {
        const approachContext = selectedApproach ? `Using this selected approach: ${JSON.stringify(selectedApproach)}` : "";
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Analyze this automation request and create a plan:\n\n${description}\n\n${approachContext}\n\nDetermine if this can be built as one simple Make scenario, or if it needs to be broken into multiple simpler automations.`,
            config: {
                systemInstruction: PLAN_CREATOR_SYSTEM_PROMPT,
                responseMimeType: "application/json",
            }
        });
        return JSON.parse(response.text || "{}");
    } catch (error) {
        console.error("Error creating plan:", error);
        throw error;
    }
};

export const generateBlueprint = async (description: string) => {
    const ai = getClient();
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `User's requirement: ${description}`,
            config: {
                systemInstruction: BUILDER_SYSTEM_PROMPT,
            }
        });
        
        let text = response.text || "";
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
