import { GoogleGenAI, Type } from "@google/genai";
import { getWeatherForVenue } from "./tools.js";
import dotenv from 'dotenv';
dotenv.config();

// Initialize Gemini Client
// Requires GEMINI_API_KEY in the environment
const ai = new GoogleGenAI({}); 

const modelName = "gemini-2.5-flash";

// 1. Stats Analyst (Equipped with weather tool)
export async function runDataAnalyst(matchContext) {
    console.log("-> Running Data Analyst...");
    
    // We will use function calling here
    const toolWeather = {
        name: "getWeatherForVenue",
        description: "Fetch real-time weather and pitch/dew condition analysis for a specific stadium venue.",
        parameters: {
            type: Type.OBJECT,
            properties: {
                venue: {
                    type: Type.STRING,
                    description: "The name of the cricket stadium/venue."
                }
            },
            required: ["venue"]
        }
    };

    const prompt = `You are a Cricket Data Analyst. Based on the given match context, fetch the weather and dew factor for the venue using your tool. Then, output a concise 2-sentence summary of how the conditions will affect the pitch and bowlers.
Match Context: ${JSON.stringify(matchContext)}`;

    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
                tools: [{ functionDeclarations: [toolWeather] }],
                temperature: 0.2
            }
        });

        // Handle tool call
        if (response.functionCalls && response.functionCalls.length > 0) {
            const call = response.functionCalls[0];
            if (call.name === 'getWeatherForVenue') {
                const venue = call.args.venue;
                const weatherData = await getWeatherForVenue(venue);
                
                // Send tool result back to Gemini
                const finalResponse = await ai.models.generateContent({
                    model: modelName,
                    contents: [
                        { role: 'user', parts: [{ text: prompt }] },
                        { role: 'model', parts: [{ functionCall: { name: call.name, args: call.args } }] },
                        { role: 'function', parts: [{ functionResponse: { name: call.name, response: { data: weatherData } } }] }
                    ]
                });
                return finalResponse.text;
            }
        }
        
        return response.text;
    } catch (error) {
        console.error("Analyst Error:", error);
        return "Analyst failed to fetch data.";
    }
}

// 2. Strategist
export async function runStrategist(matchContext, analystReport, previousCritique = null) {
    console.log("-> Running Strategist...");
    
    let prompt = `You are a brilliant IPL Tactical Strategist (like Ricky Ponting or Stephen Fleming).
Given the current match state and the Analyst's report, propose the BEST tactical decision for the NEXT over/move. 
Include: who should bowl/bat, field placement, and reasoning.

Match Context: ${JSON.stringify(matchContext)}
Analyst Report: ${analystReport}
`;

    if (previousCritique) {
        prompt += `\n\nWait! The Devil's Advocate has critiqued your previous plan:\n${previousCritique}\n\nRevise your plan addressing these concerns, or defend your original choice fiercely.`;
    }

    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
                systemInstruction: "You are the head Strategist. Be decisive, highly tactical, and focus on matchups, run rate, and wickets.",
                temperature: 0.7
            }
        });
        return response.text;
    } catch (e) {
        console.error("Strategist Error:", e);
        return "Strategist failed to propose a plan.";
    }
}

// 3. Devil's Advocate
export async function runDevilsAdvocate(matchContext, strategistPlan) {
    console.log("-> Running Devil's Advocate...");
    
    const prompt = `You are the Devil's Advocate (a skeptical assistant coach). Your job is to find the flaw in the Strategist's plan.
Consider the worst-case scenario. What if the proposed bowler gets hit? What if the field placement leaks boundaries? What about the dew?
Provide a concise, sharp critique of this plan.

Match Context: ${JSON.stringify(matchContext)}
Strategist Plan: ${strategistPlan}
`;

    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
                systemInstruction: "You are a critical thinker who never agrees with the first idea. Find the weakness in the matchup or plan.",
                temperature: 0.8
            }
        });
        return response.text;
    } catch (e) {
        console.error("Advocate Error:", e);
        return "Advocate failed to critique.";
    }
}

// 4. Match Commentator (Captain's Voice)
export async function runCommentator(matchContext, finalPlan, advocateCritique) {
    console.log("-> Running Commentator (Captain's Voice)...");
    
    const prompt = `You are an elite IPL Captain (like MS Dhoni or Rohit Sharma) explaining your decision in the post-match presentation or mic'd up during the game.
Translate the final strategic plan into natural, authentic "cricket talk".
You must include:
1. The final decision (who bowls, field, etc.)
2. The reasoning in simple, insightful cricket language.
3. A mention of the internal debate (e.g., "The coach warned me about X, but I backed my instinct because Y...").

Match Context: ${JSON.stringify(matchContext)}
Final Plan: ${finalPlan}
Dissenting View: ${advocateCritique}
`;

    try {
        const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
                systemInstruction: "Speak like a seasoned cricket captain. Use terms like 'turning track', 'death bowling', 'matchups', 'dew factor', 'pinch hitter'. Keep it realistic and engaging.",
                temperature: 0.8
            }
        });
        return response.text;
    } catch (e) {
        console.error("Commentator Error:", e);
        return "Commentator failed.";
    }
}
