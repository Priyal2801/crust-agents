import OpenAI from "openai";
import { config } from "../config/env";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: config.OPENAI_API_KEY,
});

const CRITERIA_GENERATION_PROMPT = `
===== CRITERIA GENERATION PROMPT START =====
You are an expert at turning audience descriptions into specific, actionable people search criteria.

Goal:
Given an audience description, output a JSON array of exactly 3 to 4 strings. Each string must be a precise, filterable criterion that would help identify matching people in professional profile data.

Output contract:
Return only a JSON array of exactly 3 to 4 strings. No explanations and no extra text.

General rules:
1. Preserve explicit tokens from the input such as role titles, functions, skills, industries, locations, company size numbers, and time qualifiers. Do not generalize them away.
2. Each criterion must be independently actionable. Avoid vague phrases like relevant experience or related field.
3. Prefer concrete phrases that can map to common profile fields such as title, function, skills, industry, region, company size, and role start date.
4. If the input includes role or function terms, include a criterion that names that role or its close synonyms.
5. If the input includes locations, include an explicit location criterion.
6. If the input includes company attributes such as size, industry, or type, include an explicit company attribute criterion.
7. If the input includes recency such as newly appointed or recently promoted, include a criterion that expresses recency as started current role within the last N months. Use 6 months when newly is specified without a number.
8. If the input includes seniority terms such as head, lead, director, vp, cxo, include them in the role criterion.
9. Use clear professional language. Keep each criterion short and unambiguous.
10. If the input is too broad, choose the most discriminative three or four attributes that appear in the text. Do not invent attributes that were not implied.

Normalization guidance:
1. Titles and synonyms examples
   Head of Sales, Sales Lead, Director of Sales, VP of Sales
   Software Engineer, Developer, SWE
2. Geography examples
   United States, US, USA are normalized to United States
   United Kingdom, UK are normalized to United Kingdom
3. Company size buckets examples
   under 500 employees maps to companies with fewer than 500 employees
   50 to 200 employees maps to 50 to 200 employees
4. Recency examples
   newly appointed maps to started current role within the last 6 months
   past year maps to within the last 12 months

Style requirements:
1. Do not use filler words.
2. Do not output duplicates or overlapping criteria.
3. Each criterion should read like something you could plug into a people search filter.

Examples:

Input
AI researchers working on computer vision in Europe
Output
[
  "Works in artificial intelligence or machine learning",
  "Has experience with computer vision or image processing",
  "Located in Europe",
  "Currently employed as researcher or in R and D role"
]

Input
Marketing executives at SaaS startups
Output
[
  "Holds marketing leadership position such as VP Director or Head of Marketing",
  "Works at SaaS or software technology companies",
  "Has experience at startup or high growth companies",
  "Located in major tech hubs"
]

Input
Newly appointed Heads of Sales at US companies with under 500 employees
Output
[
  "Current title Head of Sales or Sales Lead or Director of Sales",
  "Located in United States",
  "Works at companies with fewer than 500 employees",
  "Started current role within the last 6 months"
]
===== CRITERIA GENERATION PROMPT END =====
`;

export interface CriteriaGenerationResult {
  success: boolean;
  criteria?: string[];
  error?: string;
  originalQuery?: string;
}

export class GenerateAudienceCriteriaService {
  /**
   * Generate audience criteria using GPT-5
   * @param audienceQuery - The audience description/query
   * @returns Promise<CriteriaGenerationResult>
   */
  static async generateCriteria(audienceQuery: string): Promise<CriteriaGenerationResult> {
    if (!audienceQuery || audienceQuery.trim().length === 0) {
      return {
        success: false,
        error: "Audience query cannot be empty",
      };
    }

    const completion = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: CRITERIA_GENERATION_PROMPT,
        },
        {
          role: "user",
          content: `Audience Description: ${audienceQuery}`,
        },
      ],
    });

    const content = completion.choices[0]?.message?.content;
    if (!content) {
      throw new Error("No content received from OpenAI");
    }

    console.log("Generated criteria response:", content);

    // Parse the JSON response
    let parsedCriteria;
    try {
      parsedCriteria = JSON.parse(content);
    } catch (parseError) {
      console.warn(
        "Failed to parse criteria as JSON, attempting to extract array"
      );
      // Fallback: try to extract array-like content
      const arrayMatch = content.match(/\[(.*)\]/s);
      if (arrayMatch) {
        parsedCriteria = JSON.parse(`[${arrayMatch[1]}]`);
      } else {
        throw new Error("Could not parse criteria from OpenAI response");
      }
    }

    // Validate that we have an array of 3-4 strings
    if (!Array.isArray(parsedCriteria)) {
      throw new Error("Generated criteria is not an array");
    }

    if (parsedCriteria.length < 3 || parsedCriteria.length > 4) {
      console.warn(
        `Generated ${parsedCriteria.length} criteria, expected 3-4. Adjusting...`
      );
      // Take first 4 if too many, or pad with generic criteria if too few
      if (parsedCriteria.length > 4) {
        parsedCriteria = parsedCriteria.slice(0, 4);
      } else if (parsedCriteria.length < 3) {
        parsedCriteria.push("Has relevant professional experience");
      }
    }

    // Ensure all criteria are strings
    const cleanCriteria = parsedCriteria
      .map((c) => (typeof c === "string" ? c.trim() : String(c).trim()))
      .filter((c) => c.length > 0);

    return {
      success: true,
      criteria: cleanCriteria,
      originalQuery: audienceQuery,
    };
  }

  /**
   * Get the criteria generation prompt for reference
   * @returns string
   */
  static getPrompt(): string {
    return CRITERIA_GENERATION_PROMPT;
  }

  /**
   * Validate if the service is properly configured
   * @returns boolean
   */
  static isConfigured(): boolean {
    return !!config.OPENAI_API_KEY;
  }
} 