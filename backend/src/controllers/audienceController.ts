import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { getDatabase } from "../db/connection";
import { audiences, type NewAudience } from "../db/schema";

export class AudienceController {
  // GET /audiences - Get all audiences
  static async getAllAudiences(req: Request, res: Response) {
    try {
      const db = getDatabase();
      const allAudiences = await db.select().from(audiences);
      res.json(allAudiences);
    } catch (error) {
      console.error("Error fetching audiences:", error);
      res.status(500).json({
        error: "Failed to fetch audiences",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /audiences/:id - Get audience by ID
  static async getAudienceById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = getDatabase();

      const audience = await db
        .select()
        .from(audiences)
        .where(eq(audiences.id, id))
        .limit(1);

      if (audience.length === 0) {
        return res.status(404).json({ error: "Audience not found" });
      }

      res.json(audience[0]);
    } catch (error) {
      console.error("Error fetching audience:", error);
      res.status(500).json({
        error: "Failed to fetch audience",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // POST /audiences - Create new audience
  static async createAudience(req: Request, res: Response) {
    try {
      const { query, criterias, userId } = req.body;

      if (!query || !userId) {
        return res.status(400).json({ error: "Query and userId are required" });
      }

      const db = getDatabase();
      const newAudience: NewAudience = { query, criterias, userId };

      const createdAudience = await db.insert(audiences).values(newAudience).returning();

      res.status(201).json(createdAudience[0]);
    } catch (error) {
      console.error("Error creating audience:", error);
      res.status(500).json({
        error: "Failed to create audience",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // PUT /audiences/:id - Update audience
  static async updateAudience(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { query, criterias, userId } = req.body;

      const db = getDatabase();
      const updatedAudience = await db
        .update(audiences)
        .set({
          query,
          criterias,
          userId,
          updatedAt: new Date(),
        })
        .where(eq(audiences.id, id))
        .returning();

      if (updatedAudience.length === 0) {
        return res.status(404).json({ error: "Audience not found" });
      }

      res.json(updatedAudience[0]);
    } catch (error) {
      console.error("Error updating audience:", error);
      res.status(500).json({
        error: "Failed to update audience",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // DELETE /audiences/:id - Delete audience
  static async deleteAudience(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = getDatabase();

      const deletedAudience = await db
        .delete(audiences)
        .where(eq(audiences.id, id))
        .returning();

      if (deletedAudience.length === 0) {
        return res.status(404).json({ error: "Audience not found" });
      }

      res.json({ message: "Audience deleted successfully", audience: deletedAudience[0] });
    } catch (error) {
      console.error("Error deleting audience:", error);
      res.status(500).json({
        error: "Failed to delete audience",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
} 