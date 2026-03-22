import OpenAI from "openai";
import { NextRequest, NextResponse } from "next/server";
const client = new OpenAI({ baseURL: "https://api.deepseek.com/v1", apiKey: process.env.DEEPSEEK_API_KEY || "" });

export async function POST(req: NextRequest) {
  try {
    const { productType, cohortData, retentionPeriods, revenuePerCohort, segments } = await req.json();
    if (!cohortData?.trim()) {
      return NextResponse.json({ error: "Cohort data is required." }, { status: 400 });
    }
    const completion = await client.chat.completions.create({
      model: "deepseek-chat",
      messages: [
        { role: "system", content: `You are a product analytics expert specializing in cohort analysis, retention modeling, and behavioral segmentation. Generate detailed cohort analysis reports with retention curves and comparative insights.` },
        {
          role: "user",
          content: `Generate a comprehensive cohort analysis report for:

**Product Type:** ${productType || "SaaS / Subscription"}
**Cohort Data:** ${cohortData}
**Retention Periods:** ${retentionPeriods || "Month 0-12"}
**Revenue per Cohort:** ${revenuePerCohort || "Not specified"}
**Segments:** ${segments || "All users, new vs. returning"}

Generate a detailed cohort analysis report including:

## Executive Summary
- Overall retention health
- Best and worst performing cohorts
- Key trend: improving or declining retention

## Retention Cohort Table
Create an ASCII retention table:
| Cohort | Month 0 | Month 1 | Month 2 | Month 3 | Month 6 | Month 12 |
Show percentage retained at each period for 3-4 cohort groups.

## Retention Curve Analysis
For each cohort:
- Describe the typical retention curve shape
- Identify the "cliff" point (where most churn happens)
- Compare early vs. late cohorts (are newer cohorts retaining better?)

## Revenue Retention by Cohort
Analysis of:
- Net Revenue Retention (NRR) per cohort
- Expansion within cohorts
- Contraction and churn revenue

## Segment Comparison
Retention comparison across:
- Acquisition channel (organic vs. paid)
- Geography
- Plan/tier
- Onboarding completion

## Cohort Comparison Analysis
What is driving differences between best and worst cohorts?
- Timing of acquisition (seasonal?)
- Onboarding improvements
- Feature changes
- Pricing changes

## Actionable Insights
Top 5 data-backed recommendations to improve cohort retention.

Format everything clearly with ### headers and ASCII tables.`,
        },
      ],
      max_tokens: 1400,
      temperature: 0.7,
    });
    const result = completion.choices[0]?.message?.content || "";
    return NextResponse.json({ result });
  } catch (error: unknown) {
    return NextResponse.json({ error: error instanceof Error ? error.message : "Generation failed." }, { status: 500 });
  }
}
