import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { getDatabase } from "../db/connection";
import { contactCriteriaResults, type NewContactCriteriaResult } from "../db/schema";

export class ContactCriteriaResultController {
  // GET /contact-criteria-results - Get all contact criteria results
  static async getAllContactCriteriaResults(req: Request, res: Response) {
    try {
      const db = getDatabase();
      const allResults = await db.select().from(contactCriteriaResults);
      res.json(allResults);
    } catch (error) {
      console.error("Error fetching contact criteria results:", error);
      res.status(500).json({
        error: "Failed to fetch contact criteria results",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /contact-criteria-results/:id - Get contact criteria result by ID
  static async getContactCriteriaResultById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = getDatabase();

      const result = await db
        .select()
        .from(contactCriteriaResults)
        .where(eq(contactCriteriaResults.id, id))
        .limit(1);

      if (result.length === 0) {
        return res.status(404).json({ error: "Contact criteria result not found" });
      }

      res.json(result[0]);
    } catch (error) {
      console.error("Error fetching contact criteria result:", error);
      res.status(500).json({
        error: "Failed to fetch contact criteria result",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /contact-criteria-results/contact/:contactId - Search by contactId
  static async getContactCriteriaResultsByContactId(req: Request, res: Response) {
    try {
      const { contactId } = req.params;
      const db = getDatabase();

      const results = await db
        .select()
        .from(contactCriteriaResults)
        .where(eq(contactCriteriaResults.contactId, contactId));

      res.json(results);
    } catch (error) {
      console.error("Error fetching contact criteria results by contact ID:", error);
      res.status(500).json({
        error: "Failed to fetch contact criteria results by contact ID",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // POST /contact-criteria-results - Create new contact criteria result
  static async createContactCriteriaResult(req: Request, res: Response) {
    try {
      const { contactId, criteria, reasoning, result } = req.body;

      if (!contactId || !criteria) {
        return res.status(400).json({ error: "ContactId and criteria are required" });
      }

      const db = getDatabase();
      const newResult: NewContactCriteriaResult = { contactId, criteria, reasoning, result };

      const createdResult = await db.insert(contactCriteriaResults).values(newResult).returning();

      res.status(201).json(createdResult[0]);
    } catch (error) {
      console.error("Error creating contact criteria result:", error);
      res.status(500).json({
        error: "Failed to create contact criteria result",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // PUT /contact-criteria-results/:id - Update contact criteria result
  static async updateContactCriteriaResult(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { contactId, criteria, reasoning, result } = req.body;

      const db = getDatabase();
      const updatedResult = await db
        .update(contactCriteriaResults)
        .set({
          contactId,
          criteria,
          reasoning,
          result,
          updatedAt: new Date(),
        })
        .where(eq(contactCriteriaResults.id, id))
        .returning();

      if (updatedResult.length === 0) {
        return res.status(404).json({ error: "Contact criteria result not found" });
      }

      res.json(updatedResult[0]);
    } catch (error) {
      console.error("Error updating contact criteria result:", error);
      res.status(500).json({
        error: "Failed to update contact criteria result",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // DELETE /contact-criteria-results/:id - Delete contact criteria result
  static async deleteContactCriteriaResult(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = getDatabase();

      const deletedResult = await db
        .delete(contactCriteriaResults)
        .where(eq(contactCriteriaResults.id, id))
        .returning();

      if (deletedResult.length === 0) {
        return res.status(404).json({ error: "Contact criteria result not found" });
      }

      res.json({ message: "Contact criteria result deleted successfully", result: deletedResult[0] });
    } catch (error) {
      console.error("Error deleting contact criteria result:", error);
      res.status(500).json({
        error: "Failed to delete contact criteria result",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
} 