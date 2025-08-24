import { Request, Response } from "express";
import { eq } from "drizzle-orm";
import { getDatabase } from "../db/connection";
import { users, type NewUser } from "../db/schema";

export class UserController {
  // GET /users - Get all users
  static async getAllUsers(req: Request, res: Response) {
    try {
      const db = getDatabase();
      const allUsers = await db.select().from(users);
      res.json(allUsers);
    } catch (error) {
      console.error("Error fetching users:", error);
      res.status(500).json({
        error: "Failed to fetch users",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // GET /users/:id - Get user by ID
  static async getUserById(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = getDatabase();

      const user = await db
        .select()
        .from(users)
        .where(eq(users.id, id))
        .limit(1);

      if (user.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json(user[0]);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({
        error: "Failed to fetch user",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // POST /users - Create new user
  static async createUser(req: Request, res: Response) {
    try {
      const { name, email, bio } = req.body;

      if (!name || !email) {
        return res.status(400).json({ error: "Name and email are required" });
      }

      const db = getDatabase();
      const newUser: NewUser = { name, email, bio };

      const createdUser = await db.insert(users).values(newUser).returning();

      res.status(201).json(createdUser[0]);
    } catch (error) {
      console.error("Error creating user:", error);
      if (error instanceof Error && error.message.includes("duplicate key")) {
        res.status(409).json({ error: "User with this email already exists" });
      } else {
        res.status(500).json({
          error: "Failed to create user",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
    }
  }

  // PUT /users/:id - Update user
  static async updateUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { name, email, bio, isActive } = req.body;

      const db = getDatabase();
      const updatedUser = await db
        .update(users)
        .set({
          name,
          email,
          bio,
          isActive,
          updatedAt: new Date(),
        })
        .where(eq(users.id, id))
        .returning();

      if (updatedUser.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json(updatedUser[0]);
    } catch (error) {
      console.error("Error updating user:", error);
      res.status(500).json({
        error: "Failed to update user",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }

  // DELETE /users/:id - Delete user
  static async deleteUser(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const db = getDatabase();

      const deletedUser = await db
        .delete(users)
        .where(eq(users.id, id))
        .returning();

      if (deletedUser.length === 0) {
        return res.status(404).json({ error: "User not found" });
      }

      res.json({ message: "User deleted successfully", user: deletedUser[0] });
    } catch (error) {
      console.error("Error deleting user:", error);
      res.status(500).json({
        error: "Failed to delete user",
        message: error instanceof Error ? error.message : "Unknown error",
      });
    }
  }
}
