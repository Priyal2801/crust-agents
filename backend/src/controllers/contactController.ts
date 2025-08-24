import { Request, Response } from "express";
import { eq, and } from "drizzle-orm";
import { getDatabase } from "../db/connection";
import { contacts, type NewContact } from "../db/schema";

export class ContactController {
  // GET /contacts - Get all contacts
  static async getAllContacts(req: Request, res: Response) {
    try {
      const db = getDatabase();
      const allContacts = await db.select().from(contacts);
      res.json(allContacts);
    } catch (error) {
      console.error("Error fetching contacts:", error);
      res.status(500).json({
        error: "Failed to fetch contacts",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /contacts/:id - Get contact by ID
  static async getContactById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = getDatabase();

      const contact = await db
        .select()
        .from(contacts)
        .where(eq(contacts.id, id))
        .limit(1);

      if (contact.length === 0) {
        return res.status(404).json({ error: "Contact not found" });
      }

      res.json(contact[0]);
    } catch (error) {
      console.error("Error fetching contact:", error);
      res.status(500).json({
        error: "Failed to fetch contact",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /contacts/audience/:audienceId - Search by audienceId
  static async getContactsByAudienceId(req: Request, res: Response) {
    try {
      const { audienceId } = req.params;
      const db = getDatabase();

      const contactsList = await db
        .select()
        .from(contacts)
        .where(eq(contacts.audienceId, audienceId));

      res.json(contactsList);
    } catch (error) {
      console.error("Error fetching contacts by audience ID:", error);
      res.status(500).json({
        error: "Failed to fetch contacts by audience ID",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /contacts/search-request/:audienceSearchRequestId - Search by audienceSearchRequestId
  static async getContactsByAudienceSearchRequestId(req: Request, res: Response) {
    try {
      const { audienceSearchRequestId } = req.params;
      const db = getDatabase();

      const contactsList = await db
        .select()
        .from(contacts)
        .where(eq(contacts.audienceSearchRequestId, audienceSearchRequestId));

      res.json(contactsList);
    } catch (error) {
      console.error("Error fetching contacts by audience search request ID:", error);
      res.status(500).json({
        error: "Failed to fetch contacts by audience search request ID",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /contacts/search - Search by both audienceId and audienceSearchRequestId
  static async searchContacts(req: Request, res: Response) {
    try {
      const { audienceId, audienceSearchRequestId } = req.query;
      const db = getDatabase();

      let whereConditions = [];

      if (audienceId) {
        whereConditions.push(eq(contacts.audienceId, audienceId as string));
      }

      if (audienceSearchRequestId) {
        whereConditions.push(eq(contacts.audienceSearchRequestId, audienceSearchRequestId as string));
      }

      if (whereConditions.length === 0) {
        return res.status(400).json({ error: "At least one search parameter is required" });
      }

      const contactsList = await db
        .select()
        .from(contacts)
        .where(and(...whereConditions));

      res.json(contactsList);
    } catch (error) {
      console.error("Error searching contacts:", error);
      res.status(500).json({
        error: "Failed to search contacts",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // POST /contacts - Create new contact
  static async createContact(req: Request, res: Response) {
    try {
      const { audienceSearchRequestId, audienceId, blob, criteriosCheckStatus, agentId, criterioCheckResult } = req.body;

      if (!audienceSearchRequestId || !audienceId) {
        return res.status(400).json({ error: "AudienceSearchRequestId and audienceId are required" });
      }

      const db = getDatabase();
      const newContact: NewContact = { 
        audienceSearchRequestId, 
        audienceId, 
        blob, 
        criteriosCheckStatus, 
        agentId, 
        criterioCheckResult 
      };

      const createdContact = await db.insert(contacts).values(newContact).returning();

      res.status(201).json(createdContact[0]);
    } catch (error) {
      console.error("Error creating contact:", error);
      res.status(500).json({
        error: "Failed to create contact",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // PUT /contacts/:id - Update contact
  static async updateContact(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { audienceSearchRequestId, audienceId, blob, criteriosCheckStatus, agentId, criterioCheckResult } = req.body;

      const db = getDatabase();
      const updatedContact = await db
        .update(contacts)
        .set({
          audienceSearchRequestId,
          audienceId,
          blob,
          criteriosCheckStatus,
          agentId,
          criterioCheckResult,
          updatedAt: new Date(),
        })
        .where(eq(contacts.id, id))
        .returning();

      if (updatedContact.length === 0) {
        return res.status(404).json({ error: "Contact not found" });
      }

      res.json(updatedContact[0]);
    } catch (error) {
      console.error("Error updating contact:", error);
      res.status(500).json({
        error: "Failed to update contact",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // DELETE /contacts/:id - Delete contact
  static async deleteContact(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = getDatabase();

      const deletedContact = await db
        .delete(contacts)
        .where(eq(contacts.id, id))
        .returning();

      if (deletedContact.length === 0) {
        return res.status(404).json({ error: "Contact not found" });
      }

      res.json({ message: "Contact deleted successfully", contact: deletedContact[0] });
    } catch (error) {
      console.error("Error deleting contact:", error);
      res.status(500).json({
        error: "Failed to delete contact",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
} 