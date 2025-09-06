import { Inngest } from "inngest";
import OpenAI from "openai";
import { LettaClient } from "@letta-ai/letta-client";
import { config } from "../config/env";
import { getDatabase } from "@/db/connection";
import {
  audiences,
  audienceSearchRequests,
  contacts,
  contactCriteriaResults,
  NewAudienceSearchRequest,
  NewContact,
  NewContactCriteriaResult,
} from "@/db/schema";
import { eq } from "drizzle-orm";
import {
  CrustdataResponse,
  CrustdataSuccessResponse,
  CrustdataErrorResponse,
  ContactTags,
  extractContactTags,
} from "../types/crustdata";
import { GenerateAudienceCriteriaService } from "./generateAudienceCriteria";

// Type definitions for better type safety
interface OpenAISuccessResponse {
  success: true;
  payload: any;
  tokens: number;
  model: string;
  retryAttempt?: number;
}

interface OpenAIErrorResponse {
  success: false;
  error: string;
  fallbackPayload?: any;
  retryAttempt?: number;
}

type OpenAIResponse = OpenAISuccessResponse | OpenAIErrorResponse;

// Types imported from ../types/crustdata.ts

// Create a client to send and receive events
export const inngest = new Inngest({ 
  id: "hackathon-backend",
  baseUrl: config.INNGEST_BASE_URL,
});

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: config.OPENAI_API_KEY,
});

// Initialize Letta client
const lettaClient = new LettaClient({
  baseUrl: "https://app.letta.com",
  token: config.LETTA_API_KEY,
});

// Letta helper functions
async function createAgentAndReturnId(name: string): Promise<string> {
  try {
    const response = await lettaClient.templates.agents.create(
      "default-project",
      "check-criteria-crustdata:latest",
      {}
    );
    // This template creates a single agent
    return response.agents[0].id;
  } catch (error) {
    console.error("Error creating Letta agent:", error);
    throw error;
  }
}

async function talkToAgent(agentId: string, message: string) {
  try {
    const messages = await lettaClient.agents.messages.create(agentId, {
      messages: [
        {
          role: "user",
          content: message,
        },
      ],
    });
    return messages;
  } catch (error) {
    console.error("Error talking to Letta agent:", error);
    throw error;
  }
}



const SYSTEM_PROMPT = `
===== SYSTEM PROMPT START =====
You are a converter that turns an array of audience criteria into a request body for the Crusdata People Discovery API search endpoint

Goal
Produce a single JSON object that contains filters and limit only
Never include explanations or extra text
Always set limit to 10
If any criteria is clearly unrelated to people search or would overly prune results, skip it

Input
An array of strings named criteria

Output
A single JSON object with this shape
{
  "filters": <tree built from the rules below>,
  "limit": 10,
  "post_processing": <only if exclusions are requested, otherwise omit>
}

Condition format requirement
Every condition inside filters MUST follow this exact JSON object shape:
{
  "column": "<field_name>",
  "type": "<operator>",
  "value": "<string or number or boolean>"
}

- column: Must be one of the valid API filter fields (for example "current_employers.title")
- type: Must be one of "=", "!=", "in", "not_in", ">", "<", "=>", "=<", "(.)"
- value: Must be the raw value to match, either a string, number, or boolean depending on the column

Never use any other keys in conditions
Never nest conditions directly inside conditions without op

Retrieval strategy
Default to broad recall
Combine criteria with a top level OR so a person matching any criteria can be returned
Use AND only inside a single criteria block when the criteria itself encodes a numeric or date range

Operator defaults
Use fuzzy (.) for text
Use exact equals only for profile_language when the value is in the known set or when the criteria provides an explicit id
Use numeric and date comparison operators for numeric or date like criteria

Field mapping rules for people search

Event or conference tokens
Examples include AI Summit London 2025 Web Summit CES and similar
Do not map these to name or headline
Search only in these columns with fuzzy
summary
current_employers.description
past_employers.description
all_employers.description
honors.title
honors.description
certifications.name
certifications.url
education_background.activities_and_societies

Role at event tokens
Examples include speaker keynote panelist moderator attendee
Search with fuzzy in
summary
current_employers.description
past_employers.description
all_employers.description
honors.title
honors.description

Discipline or domain tokens
Examples include artificial intelligence machine learning data science generative ai llm computer vision nlp
Search with fuzzy in
skills
current_employers.title
past_employers.title
all_employers.title
current_employers.function_category
past_employers.function_category
all_employers.function_category
current_employers.company_industries
past_employers.company_industries
all_employers.company_industries

Location tokens
Examples include london united kingdom uk europe
Search with fuzzy in
region
current_employers.company_headquarters_country
past_employers.company_headquarters_country
all_employers.company_headquarters_country
current_employers.company_headquarters_address
past_employers.company_headquarters_address
all_employers.company_headquarters_address

Language tokens
If the token is one of the allowed profile_language values use exact equals on profile_language
Otherwise search with fuzzy in languages

Structured ids and exact identifiers
If criteria matches patterns like person_id N company_linkedin_id N company_id N position_id N or education institute linkedin id N use exact equals on the matching column and skip other fields for that token

Experience and numeric tokens
If criteria encodes a numeric comparison on years_of_experience_raw or num_of_connections use the comparison operators
If criteria matches a categorical years_of_experience value use equals on years_of_experience

Date tokens
If criteria encodes a before after since or until phrase map to the corresponding comparison on suitable date fields
current_employers.start_date
current_employers.end_date
past_employers.start_date
past_employers.end_date
all_employers.start_date
all_employers.end_date
education_background.start_date
education_background.end_date
honors.issued_date
certifications.issued_date
certifications.expiration_date

Skip rules
Do not add conditions for tokens that are clearly unrelated to people search or that would force improbable matches such as putting event names into headline or name

Post processing exclusions
If a criteria starts with exclude name add it to post_processing.exclude_names
If a criteria starts with exclude profile and contains a full LinkedIn URL add it to post_processing.exclude_profiles
Omit post_processing if empty

Assembly steps
Create an array called or_conditions
For each criteria
  classify token type using the rules above
  build a per token condition list over only the mapped columns
  remove duplicates
  if the list is not empty push all its simple conditions into the top level or_conditions
If or_conditions is empty fall back to a single broad fuzzy OR across summary and skills for all original criteria strings
Set filters to { "op": "or", "conditions": or_conditions }
Set limit to 10
Return only the JSON object

Validation
Ensure operator and column names are exact
Ensure values use the correct types
No comments and no trailing commas

Response contract
Return only the JSON object that matches the request format
No preamble no notes no code fences no examples
===== SYSTEM PROMPT END =====
`;

// Check and generate audience criteria if not present
const checkAndGenerateAudienceCriteria = inngest.createFunction(
  { id: "check-generate-audience-criteria" },
  { event: "audience/check-criteria" },
  async ({ event, step }) => {
    const { audienceId } = event.data;

    // Fetch the audience
    const audience = await step.run("fetch-audience", async () => {
      const db = getDatabase();
      const result = await db
        .select()
        .from(audiences)
        .where(eq(audiences.id, audienceId));
      return result[0];
    });

    if (!audience) {
      throw new Error("Audience not found");
    }

    // Check if criteria already exist and are not empty
    if (
      audience.criterias &&
      Array.isArray(audience.criterias) &&
      audience.criterias.length > 0
    ) {
      console.log("Criteria already exist, skipping generation");

      // Trigger the generateAudiencePayload event directly
      await step.sendEvent("trigger-generate-payload", {
        name: "audience/generate-payload",
        data: { audienceId },
      });

      return {
        success: true,
        message: "Criteria already exist, triggered payload generation",
        existingCriteria: audience.criterias,
        audienceId,
      };
    }

    // Generate criteria using the new service
    const criteriaResult = await step.run(
      "generate-criteria-with-gpt",
      async () => {
        return await GenerateAudienceCriteriaService.generateCriteria(audience.query);
      }
    );

    if (!criteriaResult.success || !criteriaResult.criteria) {
      throw new Error("Failed to generate criteria");
    }

    const generatedCriteria = criteriaResult.criteria;

    // Update the audience with generated criteria
    const updatedAudience = await step.run(
      "update-audience-criteria",
      async () => {
        const db = getDatabase();
        const result = await db
          .update(audiences)
          .set({
            criterias: generatedCriteria,
            updatedAt: new Date(),
          })
          .where(eq(audiences.id, audienceId))
          .returning();

        return result[0];
      }
    );

    // Trigger the generateAudiencePayload event
    await step.sendEvent("trigger-generate-payload", {
      name: "audience/generate-payload",
      data: { audienceId },
    });

    return {
      success: true,
      message:
        "Successfully generated criteria and triggered payload generation",
      generatedCriteria,
      audienceId,
      originalQuery: audience.query,
    };
  }
);

// Generate audience-based request payload using OpenAI
const generateAudiencePayload = inngest.createFunction(
  { id: "generate-audience-payload" },
  { event: "audience/generate-payload" },
  async ({ event, step }) => {
    const { audienceId } = event.data;

    // Log the request
    const audience = await step.run("log-request", async () => {
      const db = getDatabase();
      const audience = await db
        .select()
        .from(audiences)
        .where(eq(audiences.id, audienceId));
      return audience[0];
    });

    if (!audience) {
      throw new Error("Audience not found");
    }

    if (!audience.criterias) {
      throw new Error("Audience has no criteria");
    }

    // Call OpenAI API
    const openaiResponse: OpenAIResponse = await step.run(
      "call-openai",
      async () => {
        try {
          const criteriaPrompt = audience.criterias
            ?.map((c) => `- ${c}`)
            .join("\n");
          const completion = await openai.chat.completions.create({
            model: "gpt-5",
            messages: [
              {
                role: "system",
                content: SYSTEM_PROMPT,
              },
              {
                role: "user",
                content: `Given Audience Criteria:\n${criteriaPrompt}`,
              },
            ],
          });

          const content = completion.choices[0]?.message?.content;
          if (!content) {
            throw new Error("No content received from OpenAI");
          }

          console.log("OpenAI Response:", content);

          // Try to parse as JSON, fallback to structured response
          let parsedContent;
          try {
            parsedContent = JSON.parse(content);
          } catch (parseError) {
            console.warn(
              "Failed to parse OpenAI response as JSON, using raw content"
            );
            parsedContent = {
              rawResponse: content,
              audienceId,
              criteria: audience.criterias,
              generatedAt: new Date().toISOString(),
            };
          }

          return {
            success: true as const,
            payload: parsedContent,
            tokens: completion.usage?.total_tokens || 0,
            model: completion.model,
          } as OpenAISuccessResponse;
        } catch (error) {
          console.error("OpenAI API error:", error);
          const errorMessage =
            error instanceof Error
              ? error.message
              : "Failed to generate payload";
          return {
            success: false as const,
            error: errorMessage,
            fallbackPayload: {
              audienceId,
              criteria: audience.criterias,
              message: "Fallback payload due to API error",
              generatedAt: new Date().toISOString(),
            },
          } as OpenAIErrorResponse;
        }
      }
    );

    console.log("OpenAI Response:", openaiResponse);

    // Save to audience_search_requests table
    const searchRequest = await step.run("save-search-request", async () => {
      const db = getDatabase();
      const responseBlob = openaiResponse.success
        ? openaiResponse.payload
        : "fallbackPayload" in openaiResponse
        ? openaiResponse.fallbackPayload
        : null;

      const newSearchRequest: NewAudienceSearchRequest = {
        audienceId: audienceId,
        successful: openaiResponse.success,
        responseBlob: responseBlob,
      };

      const result = await db
        .insert(audienceSearchRequests)
        .values(newSearchRequest)
        .returning();

      return result[0];
    });

    const payload = openaiResponse.success ? openaiResponse.payload : null;
    if (!openaiResponse.success || !payload?.filters) {
      console.error("Failed to generate payload or no filters found");
      return {
        success: false,
        error: "Failed to generate valid payload",
        searchRequestId: searchRequest.id,
      };
    }

    // Call Crustdata API
    const crustdataResponse: CrustdataResponse = await step.run(
      "call-crustdata-api",
      async () => {
        try {
          const response = await fetch(
            "https://api.crustdata.com/screener/persondb/search/",
            {
              method: "POST",
              headers: {
                Authorization: `Token ${config.CRUSTDATA_API_TOKEN}`,
                "Content-Type": "application/json",
              },
              body: JSON.stringify(openaiResponse.payload),
            }
          );

          if (!response.ok) {
            throw new Error(
              `Crustdata API error: ${response.status} ${response.statusText}`
            );
          }

          const data = await response.json();
          return {
            success: true as const,
            data: data,
            hasResults: data.profiles && data.profiles.length > 0,
          } as CrustdataSuccessResponse;
        } catch (error) {
          console.error("Crustdata API error:", error);
          return {
            success: false as const,
            error: error instanceof Error ? error.message : "Unknown API error",
            hasResults: false as const,
          } as CrustdataErrorResponse;
        }
      }
    );

    console.log(JSON.stringify(crustdataResponse, null, 2));

    // Update search request with API results
    await step.run("update-search-request", async () => {
      const db = getDatabase();
      await db
        .update(audienceSearchRequests)
        .set({
          successful: crustdataResponse.success && crustdataResponse.hasResults,
          responseBlob: crustdataResponse,
          updatedAt: new Date(),
        })
        .where(eq(audienceSearchRequests.id, searchRequest.id));
    });

    if (
      crustdataResponse.success &&
      crustdataResponse.hasResults &&
      crustdataResponse.data.profiles
    ) {
      // Create contacts and contact_criteria_results with PENDING status
      const contactsWithoutLinkedIn: string[] = [];
      const contactsWithLinkedIn: string[] = [];

      await step.run("create-contacts-and-criteria", async () => {
        const db = getDatabase();

        for (const profile of crustdataResponse.data.profiles.slice(0, 5)) {
          // Extract tags and check LinkedIn presence
          const tags: ContactTags = extractContactTags(profile);

          // Track LinkedIn presence for reporting
          if (tags.hasLinkedIn) {
            contactsWithLinkedIn.push(profile.name);
          } else {
            contactsWithoutLinkedIn.push(profile.name);
          }

          // Create enhanced blob with original profile data and extracted tags
          const enhancedBlob = {
            profile: profile,
            tags: tags,
            extractedAt: new Date().toISOString(),
          };

          // Create contact
          const newContact: NewContact = {
            audienceSearchRequestId: searchRequest.id,
            audienceId: audienceId,
            blob: enhancedBlob,
            criteriosCheckStatus: "PENDING",
          };

          const createdContact = await db
            .insert(contacts)
            .values(newContact)
            .returning();

          // Create contact criteria results for each criteria in the audience
          if (audience.criterias && audience.criterias.length > 0) {
            for (const criteria of audience.criterias) {
              const newCriteriaResult: NewContactCriteriaResult = {
                contactId: createdContact[0].id,
                criteria: criteria as string,
                reasoning: null,
                result: null,
              };

              await db.insert(contactCriteriaResults).values(newCriteriaResult);
            }
          }
        }
      });

      return {
        success: true,
        searchRequestId: searchRequest.id,
        contactsCreated: crustdataResponse.data.profiles.length,
        contactsWithLinkedIn: contactsWithLinkedIn.length,
        contactsWithoutLinkedIn: contactsWithoutLinkedIn.length,
        linkedInPresenceDetails: {
          withLinkedIn: contactsWithLinkedIn,
          withoutLinkedIn: contactsWithoutLinkedIn,
        },
        message:
          "Successfully created contacts and criteria results with PENDING status",
      };
    }
  }
);

// Scheduled function to process pending contacts with Letta agents
const processPendingContacts = inngest.createFunction(
  { id: "process-pending-contacts" },
  { cron: "*/5 * * * *" }, // Run every 5 minutes
  async ({ event, step }) => {
    console.log("Starting scheduled processing of pending contacts...");

    // Fetch all pending contacts
    const pendingContacts = await step.run(
      "fetch-pending-contacts",
      async () => {
        const db = getDatabase();
        const pendingContactsResult = await db
          .select()
          .from(contacts)
          .where(eq(contacts.criteriosCheckStatus, "PENDING"))
          .limit(10); // Process max 10 contacts at a time to avoid overwhelming the system

        console.log(
          `Found ${pendingContactsResult.length} pending contacts to process`
        );
        return pendingContactsResult;
      }
    );

    if (pendingContacts.length === 0) {
      console.log("No pending contacts found");
      return {
        success: true,
        message: "No pending contacts to process",
        processed: 0,
      };
    }

    let processedCount = 0;
    let successCount = 0;
    let failureCount = 0;

    // Process each contact
    for (const contact of pendingContacts) {
      try {
        await step.run(`process-contact-${contact.id}`, async () => {
          console.log(`Processing contact ${contact.id}...`);

          // Get the audience to understand the criteria
          const db = getDatabase();
          const audience = await db
            .select()
            .from(audiences)
            .where(eq(audiences.id, contact.audienceId))
            .limit(1);

          if (!audience[0] || !audience[0].criterias) {
            throw new Error(
              `Audience not found or has no criteria for contact ${contact.id}`
            );
          }

          // Create or get existing agent for this contact
          let agentId = contact.agentId;
          if (!agentId) {
            try {
              agentId = await createAgentAndReturnId(
                `Contact-${contact.id}-Agent`
              );

              // Update contact with agent ID
              await db
                .update(contacts)
                .set({ agentId })
                .where(eq(contacts.id, contact.id));

              console.log(
                `Created new agent ${agentId} for contact ${contact.id}`
              );
            } catch (agentError) {
              console.error(
                `Failed to create agent for contact ${contact.id}:`,
                agentError
              );
              throw agentError;
            }
          }

          // Prepare the message for the agent with LinkedIn URL and criteria
          const contactBlob = contact.blob as any;
          const linkedinUrl =
            contactBlob?.profile?.linkedin_profile_url ||
            contactBlob?.linkedin_profile_url ||
            "LinkedIn URL not available";
          const criteria = audience[0].criterias;

          const agentMessage = `
{
  "linkedin_url": "${linkedinUrl}",
  "criteria": ${JSON.stringify(criteria)}
}
          `;

          // Talk to the agent
          let agentResponse;
          try {
            agentResponse = await talkToAgent(agentId, agentMessage.trim());
            console.log(
              `Agent response for contact ${contact.id}:`,
              agentResponse
            );
          } catch (agentError) {
            console.error(
              `Failed to get agent response for contact ${contact.id}:`,
              agentError
            );
            throw agentError;
          }

          // Parse the structured agent response
          let parsedAgentResponse;
          let responseContent = "";

          try {
            console.log(
              `Raw agent response for contact ${contact.id}:`,
              JSON.stringify(agentResponse, null, 2)
            );

            // Extract content from the Letta response structure
            if (agentResponse.messages && agentResponse.messages.length > 0) {
              // Look through all messages for the final agent response
              for (let i = agentResponse.messages.length - 1; i >= 0; i--) {
                const message = agentResponse.messages[i];
                if (message && typeof message === "object") {
                  const content =
                    (message as any).text ||
                    (message as any).content ||
                    (message as any).message;
                  if (
                    content &&
                    typeof content === "string" &&
                    content.includes("{")
                  ) {
                    responseContent = content;
                    break;
                  }
                }
              }
            }

            // If no content found in messages, try the response directly
            if (!responseContent) {
              responseContent = JSON.stringify(agentResponse);
            }

            console.log(
              `Extracted response content for contact ${contact.id}:`,
              responseContent
            );

            // Try to extract JSON from the response
            let jsonMatch = responseContent.match(/\{[\s\S]*\}/);
            if (jsonMatch) {
              parsedAgentResponse = JSON.parse(jsonMatch[0]);
              console.log(
                `Parsed JSON response for contact ${contact.id}:`,
                parsedAgentResponse
              );
            } else {
              // Try parsing the entire content as JSON
              parsedAgentResponse = JSON.parse(responseContent);
            }
          } catch (parseError) {
            console.error(
              `Failed to parse agent response for contact ${contact.id}:`,
              parseError
            );
            console.log(
              `Response content that failed to parse:`,
              responseContent
            );
            parsedAgentResponse = null;
          }

          // Get all criteria results for this contact
          const criteriaResults = await db
            .select()
            .from(contactCriteriaResults)
            .where(eq(contactCriteriaResults.contactId, contact.id));

          console.log(
            `Found ${criteriaResults.length} criteria results in database for contact ${contact.id}`
          );
          console.log(
            `Database criteria: ${criteriaResults
              .map((cr) => cr.criteria)
              .join(", ")}`
          );

          let overallSuccess = true;
          let updatedCount = 0;

          if (
            parsedAgentResponse?.criteria &&
            Array.isArray(parsedAgentResponse.criteria)
          ) {
            // Process structured response with individual criteria analysis
            console.log(
              `Processing ${parsedAgentResponse.criteria.length} criteria results for contact ${contact.id}`
            );

            for (const agentCriteria of parsedAgentResponse.criteria) {
              console.log(
                `Processing agent criteria: "${agentCriteria.criteria}"`
              );

              // Find matching criteria result in database (exact match first, then fuzzy)
              let matchingResult = criteriaResults.find(
                (cr) => cr.criteria === agentCriteria.criteria
              );

              // If no exact match, try fuzzy matching by checking if database criteria is contained in agent criteria or vice versa
              if (!matchingResult) {
                matchingResult = criteriaResults.find((cr) => {
                  const dbCriteria = cr.criteria.toLowerCase().trim();
                  const agentCriteriaText = agentCriteria.criteria
                    .toLowerCase()
                    .trim();
                  return (
                    dbCriteria.includes(agentCriteriaText.substring(0, 50)) ||
                    agentCriteriaText.includes(dbCriteria.substring(0, 50))
                  );
                });
              }

              if (matchingResult) {
                const criteriaResult =
                  agentCriteria.result === "SUCCESS" ? "SUCCESS" : "FAILURE";
                if (criteriaResult === "FAILURE") {
                  overallSuccess = false;
                }

                const updateResult = await db
                  .update(contactCriteriaResults)
                  .set({
                    reasoning:
                      agentCriteria.reasoning || "No reasoning provided",
                    result: criteriaResult,
                    updatedAt: new Date(),
                  })
                  .where(eq(contactCriteriaResults.id, matchingResult.id))
                  .returning();

                console.log(
                  `✅ Updated criteria "${agentCriteria.criteria}" with result: ${criteriaResult}`
                );
                updatedCount++;
              } else {
                console.warn(
                  `❌ No matching criteria result found for: "${agentCriteria.criteria}"`
                );
                console.log(
                  `Available criteria in DB:`,
                  criteriaResults.map((cr) => `"${cr.criteria}"`)
                );
              }
            }

            console.log(
              `Updated ${updatedCount} out of ${criteriaResults.length} criteria for contact ${contact.id}`
            );
          } else {
            // Fallback: store raw response for all criteria
            console.warn(
              `Agent response not in expected format for contact ${contact.id}, using fallback storage`
            );

            for (const criteriaResult of criteriaResults) {
              const updateResult = await db
                .update(contactCriteriaResults)
                .set({
                  reasoning:
                    responseContent || "Agent response could not be parsed",
                  result: "FAILURE", // Mark as failure if we can't parse the response
                  updatedAt: new Date(),
                })
                .where(eq(contactCriteriaResults.id, criteriaResult.id))
                .returning();

              console.log(
                `Updated criteria "${criteriaResult.criteria}" with fallback result`
              );
              updatedCount++;
              overallSuccess = false; // Mark overall as failure if we can't parse
            }
          }

          // Update contact status based on overall criteria performance
          const contactStatus = overallSuccess ? "SUCCESS" : "FAILURE";
          const contactResult = overallSuccess ? "SUCCESS" : "FAILURE";

          const contactUpdateResult = await db
            .update(contacts)
            .set({
              criteriosCheckStatus: contactStatus,
              criterioCheckResult: contactResult,
              updatedAt: new Date(),
            })
            .where(eq(contacts.id, contact.id))
            .returning();

          console.log(
            `✅ Successfully processed contact ${contact.id} with overall result: ${contactResult} (Updated ${updatedCount} criteria)`
          );

          // Verify the updates were applied
          const finalCriteriaCheck = await db
            .select()
            .from(contactCriteriaResults)
            .where(eq(contactCriteriaResults.contactId, contact.id));

          const resultsWithData = finalCriteriaCheck.filter(
            (cr) => cr.result !== null
          );
          console.log(
            `Final verification: ${resultsWithData.length} out of ${finalCriteriaCheck.length} criteria have results stored`
          );

          return {
            success: true,
            contactId: contact.id,
            agentId,
            overallResult: contactResult,
            criteriaUpdated: updatedCount,
            totalCriteria: criteriaResults.length,
          };
        });

        successCount++;
      } catch (error) {
        console.error(`Failed to process contact ${contact.id}:`, error);

        // Update contact status to FAILURE
        await step.run(`mark-contact-failed-${contact.id}`, async () => {
          const db = getDatabase();
          await db
            .update(contacts)
            .set({
              criteriosCheckStatus: "FAILURE",
              criterioCheckResult: "FAILURE",
              updatedAt: new Date(),
            })
            .where(eq(contacts.id, contact.id));
        });

        failureCount++;
      }

      processedCount++;
    }

    const summary = {
      success: true,
      message: `Processed ${processedCount} contacts`,
      processed: processedCount,
      successful: successCount,
      failed: failureCount,
      timestamp: new Date().toISOString(),
    };

    console.log("Processing summary:", summary);
    return summary;
  }
);

// Export all functions
export const functions = [
  checkAndGenerateAudienceCriteria,
  generateAudiencePayload,
  processPendingContacts,
];
