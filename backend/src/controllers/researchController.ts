import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { getDatabase } from "../db/connection";
import { research, type NewResearch } from "../db/schema";

export class ResearchController {
  // GET /research - Get all research entries
  static async getAllResearch(req: Request, res: Response) {
    try {
      const db = getDatabase();
      const allResearch = await db.select().from(research);
      res.json(allResearch);
    } catch (error) {
      console.error("Error fetching research:", error);
      res.status(500).json({
        error: "Failed to fetch research",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /research/:id - Get research by ID
  static async getResearchById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = getDatabase();

      const researchEntry = await db
        .select()
        .from(research)
        .where(eq(research.id, id))
        .limit(1);

      if (researchEntry.length === 0) {
        return res.status(404).json({ error: "Research not found" });
      }

      res.json(researchEntry[0]);
    } catch (error) {
      console.error("Error fetching research:", error);
      res.status(500).json({
        error: "Failed to fetch research",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /research/contact/:contactId - Search by contactId
  static async getResearchByContactId(req: Request, res: Response) {
    try {
      const { contactId } = req.params;
      const db = getDatabase();

      const researchEntries = await db
        .select()
        .from(research)
        .where(eq(research.contactId, contactId));

      res.json(researchEntries);
    } catch (error) {
      console.error("Error fetching research by contact ID:", error);
      res.status(500).json({
        error: "Failed to fetch research by contact ID",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // POST /research - Create new research entry
  static async createResearch(req: Request, res: Response) {
    try {
      const { contactId, agentId, researchStatus, content, additionalReasoning } = req.body;

      if (!contactId) {
        return res.status(400).json({ error: "ContactId is required" });
      }

      const db = getDatabase();
      const newResearch: NewResearch = { 
        contactId, 
        agentId, 
        researchStatus, 
        content, 
        additionalReasoning 
      };

      const createdResearch = await db.insert(research).values(newResearch).returning();

      res.status(201).json(createdResearch[0]);
    } catch (error) {
      console.error("Error creating research:", error);
      res.status(500).json({
        error: "Failed to create research",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // PUT /research/:id - Update research entry
  static async updateResearch(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { contactId, agentId, researchStatus, content, additionalReasoning } = req.body;

      const db = getDatabase();
      const updatedResearch = await db
        .update(research)
        .set({
          contactId,
          agentId,
          researchStatus,
          content,
          additionalReasoning,
          updatedAt: new Date(),
        })
        .where(eq(research.id, id))
        .returning();

      if (updatedResearch.length === 0) {
        return res.status(404).json({ error: "Research not found" });
      }

      res.json(updatedResearch[0]);
    } catch (error) {
      console.error("Error updating research:", error);
      res.status(500).json({
        error: "Failed to update research",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // DELETE /research/:id - Delete research entry
  static async deleteResearch(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = getDatabase();

      const deletedResearch = await db
        .delete(research)
        .where(eq(research.id, id))
        .returning();

      if (deletedResearch.length === 0) {
        return res.status(404).json({ error: "Research not found" });
      }

      res.json({ message: "Research deleted successfully", research: deletedResearch[0] });
    } catch (error) {
      console.error("Error deleting research:", error);
      res.status(500).json({
        error: "Failed to delete research",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
} 