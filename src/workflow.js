import { runDataAnalyst, runStrategist, runDevilsAdvocate, runCommentator } from "./agents.js";

export async function runMatchStrategyWorkflow(matchContext) {
    console.log("=== STARTING AGENTIC WORKFLOW ===");
    
    const results = {};

    // 1. Data Analyst fetches external info (Weather/Dew)
    results.analystReport = await runDataAnalyst(matchContext);
    
    // 2. Strategist proposes initial plan
    results.initialPlan = await runStrategist(matchContext, results.analystReport);
    
    // 3. Devil's Advocate critiques the plan
    results.advocateCritique = await runDevilsAdvocate(matchContext, results.initialPlan);
    
    // 4. Strategist revises or defends the plan based on critique
    results.finalPlan = await runStrategist(matchContext, results.analystReport, results.advocateCritique);
    
    // 5. Commentator format for final output (Captain's Voice)
    results.finalCaptainVoice = await runCommentator(matchContext, results.finalPlan, results.advocateCritique);
    
    console.log("=== WORKFLOW COMPLETE ===");
    return results;
}
