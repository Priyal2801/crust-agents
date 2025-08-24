import { Request, Response } from "express";
import { getDatabase } from "../db/connection";
import { audiences, documents, type NewAudience, type NewDocument } from "../db/schema";
import { inngest } from "../inngest";

export class SearchController {
  // POST /search/launch - Create audience and document, then trigger criteria generation
  static async launch(req: Request, res: Response) {
    try {
      const { query, pitch, userId } = req.body;

      // Validate required fields
      if (!query || !pitch) {
        return res.status(400).json({ 
          error: "Both query and pitch are required" 
        });
      }

      // For now, we'll use a default userId if not provided
      // TODO: In production, get this from authenticated user session
      const effectiveUserId = userId || "c8eca700-2100-4322-b21d-b588c4712efc";

      const db = getDatabase();

      // Execute transaction to create both audience and document
      const result = await db.transaction(async (tx) => {
        // Create audience record
        const newAudience: NewAudience = {
          query,
          userId: effectiveUserId,
          criterias: null, // Will be populated by the Inngest function
        };

        const createdAudience = await tx
          .insert(audiences)
          .values(newAudience)
          .returning();

        const audienceId = createdAudience[0].id;

        // Create document record
        const newDocument: NewDocument = {
          pitch,
          userId: effectiveUserId,
          s3Link: null, // Will be populated later if needed
        };

        const createdDocument = await tx
          .insert(documents)
          .values(newDocument)
          .returning();

        const documentId = createdDocument[0].id;

        return { audienceId, documentId };
      });

      // Trigger the Inngest function to check and generate criteria
      await inngest.send({
        name: "audience/check-criteria",
        data: { audienceId: result.audienceId },
      });

      res.status(201).json({
        success: true,
        message: "Search launched successfully",
        data: {
          audienceId: result.audienceId,
          documentId: result.documentId,
          query,
          pitch,
        },
      });

    } catch (error) {
      console.error("Error launching search:", error);
      res.status(500).json({
        error: "Failed to launch search",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
}
