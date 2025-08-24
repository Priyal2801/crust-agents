import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { getDatabase } from "../db/connection";
import { audienceSearchRequests, type NewAudienceSearchRequest } from "../db/schema";

export class AudienceSearchRequestController {
  // GET /audience-search-requests - Get all audience search requests
  static async getAllAudienceSearchRequests(req: Request, res: Response) {
    try {
      const db = getDatabase();
      const allRequests = await db.select().from(audienceSearchRequests);
      res.json(allRequests);
    } catch (error) {
      console.error("Error fetching audience search requests:", error);
      res.status(500).json({
        error: "Failed to fetch audience search requests",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /audience-search-requests/:id - Get audience search request by ID
  static async getAudienceSearchRequestById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = getDatabase();

      const request = await db
        .select()
        .from(audienceSearchRequests)
        .where(eq(audienceSearchRequests.id, id))
        .limit(1);

      if (request.length === 0) {
        return res.status(404).json({ error: "Audience search request not found" });
      }

      res.json(request[0]);
    } catch (error) {
      console.error("Error fetching audience search request:", error);
      res.status(500).json({
        error: "Failed to fetch audience search request",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /audience-search-requests/audience/:audienceId - Search by audienceId
  static async getAudienceSearchRequestsByAudienceId(req: Request, res: Response) {
    try {
      const { audienceId } = req.params;
      const db = getDatabase();

      const requests = await db
        .select()
        .from(audienceSearchRequests)
        .where(eq(audienceSearchRequests.audienceId, audienceId));

      res.json(requests);
    } catch (error) {
      console.error("Error fetching audience search requests by audience ID:", error);
      res.status(500).json({
        error: "Failed to fetch audience search requests by audience ID",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // POST /audience-search-requests - Create new audience search request
  static async createAudienceSearchRequest(req: Request, res: Response) {
    try {
      const { audienceId, successful, responseBlob } = req.body;

      if (!audienceId) {
        return res.status(400).json({ error: "AudienceId is required" });
      }

      const db = getDatabase();
      const newRequest: NewAudienceSearchRequest = { audienceId, successful, responseBlob };

      const createdRequest = await db.insert(audienceSearchRequests).values(newRequest).returning();

      res.status(201).json(createdRequest[0]);
    } catch (error) {
      console.error("Error creating audience search request:", error);
      res.status(500).json({
        error: "Failed to create audience search request",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // PUT /audience-search-requests/:id - Update audience search request
  static async updateAudienceSearchRequest(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { audienceId, successful, responseBlob } = req.body;

      const db = getDatabase();
      const updatedRequest = await db
        .update(audienceSearchRequests)
        .set({
          audienceId,
          successful,
          responseBlob,
          updatedAt: new Date(),
        })
        .where(eq(audienceSearchRequests.id, id))
        .returning();

      if (updatedRequest.length === 0) {
        return res.status(404).json({ error: "Audience search request not found" });
      }

      res.json(updatedRequest[0]);
    } catch (error) {
      console.error("Error updating audience search request:", error);
      res.status(500).json({
        error: "Failed to update audience search request",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // DELETE /audience-search-requests/:id - Delete audience search request
  static async deleteAudienceSearchRequest(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = getDatabase();

      const deletedRequest = await db
        .delete(audienceSearchRequests)
        .where(eq(audienceSearchRequests.id, id))
        .returning();

      if (deletedRequest.length === 0) {
        return res.status(404).json({ error: "Audience search request not found" });
      }

      res.json({ message: "Audience search request deleted successfully", request: deletedRequest[0] });
    } catch (error) {
      console.error("Error deleting audience search request:", error);
      res.status(500).json({
        error: "Failed to delete audience search request",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
} 