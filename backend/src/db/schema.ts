import {
  pgTable,
  uuid,
  varchar,
  timestamp,
  text,
  boolean,
  pgEnum,
  json,
} from "drizzle-orm/pg-core";
import { sql } from "drizzle-orm";
import { relations } from "drizzle-orm";

// Enums for status fields
export const criteriaCheckStatusEnum = pgEnum("criteria_check_status", [
  "PENDING",
  "FAILURE",
  "SUCCESS",
]);
export const criteriaCheckResultEnum = pgEnum("criteria_check_result", [
  "SUCCESS",
  "FAILURE",
]);

// Users table
export const users = pgTable("users", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  name: varchar("name", { length: 255 }).notNull(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  linkedinConnectionId: varchar("linkedin_connection_id", { length: 255 }),
  bio: text("bio"),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Audience table
export const audiences = pgTable("audiences", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  query: text("query").notNull(),
  criterias: json("criterias").$type<string[]>(),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Documents table
export const documents = pgTable("documents", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  s3Link: varchar("s3_link", { length: 512 }),
  pitch: text("pitch"),
  userId: uuid("user_id")
    .references(() => users.id)
    .notNull(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Audience Search Request table
export const audienceSearchRequests = pgTable("audience_search_requests", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  audienceId: uuid("audience_id")
    .references(() => audiences.id)
    .notNull(),
  successful: boolean("successful"),
  responseBlob: json("response_blob"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Contacts table
export const contacts = pgTable("contacts", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  audienceSearchRequestId: uuid("audience_search_request_id")
    .references(() => audienceSearchRequests.id)
    .notNull(),
  audienceId: uuid("audience_id")
    .references(() => audiences.id)
    .notNull(),
  blob: json("blob"),
  criteriosCheckStatus: criteriaCheckStatusEnum(
    "criterios_check_status"
  ).default("PENDING"),
  agentId: varchar("agent_id", { length: 255 }),
  criterioCheckResult: criteriaCheckResultEnum("criterio_check_result"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Research table
export const research = pgTable("research", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  contactId: uuid("contact_id")
    .references(() => contacts.id)
    .notNull(),
  agentId: varchar("agent_id", { length: 255 }),
  researchStatus: varchar("research_status", { length: 100 }),
  content: text("content"),
  additionalReasoning: text("additional_reasoning"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Contact Criteria Result table
export const contactCriteriaResults = pgTable("contact_criteria_results", {
  id: uuid("id")
    .primaryKey()
    .default(sql`gen_random_uuid()`),
  contactId: uuid("contact_id")
    .references(() => contacts.id)
    .notNull(),
  criteria: text("criteria").notNull(),
  reasoning: text("reasoning"),
  result: criteriaCheckResultEnum("result"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ many }) => ({
  audiences: many(audiences),
  documents: many(documents),
}));

export const audiencesRelations = relations(audiences, ({ one, many }) => ({
  user: one(users, {
    fields: [audiences.userId],
    references: [users.id],
  }),
  searchRequests: many(audienceSearchRequests),
  contacts: many(contacts),
}));

export const documentsRelations = relations(documents, ({ one }) => ({
  user: one(users, {
    fields: [documents.userId],
    references: [users.id],
  }),
}));

export const audienceSearchRequestsRelations = relations(
  audienceSearchRequests,
  ({ one, many }) => ({
    audience: one(audiences, {
      fields: [audienceSearchRequests.audienceId],
      references: [audiences.id],
    }),
    contacts: many(contacts),
  })
);

export const contactsRelations = relations(contacts, ({ one, many }) => ({
  audienceSearchRequest: one(audienceSearchRequests, {
    fields: [contacts.audienceSearchRequestId],
    references: [audienceSearchRequests.id],
  }),
  audience: one(audiences, {
    fields: [contacts.audienceId],
    references: [audiences.id],
  }),
  research: many(research),
  criteriaResults: many(contactCriteriaResults),
}));

export const researchRelations = relations(research, ({ one }) => ({
  contact: one(contacts, {
    fields: [research.contactId],
    references: [contacts.id],
  }),
}));

export const contactCriteriaResultsRelations = relations(
  contactCriteriaResults,
  ({ one }) => ({
    contact: one(contacts, {
      fields: [contactCriteriaResults.contactId],
      references: [contacts.id],
    }),
  })
);

// Export types for TypeScript
export type User = typeof users.$inferSelect;
export type NewUser = typeof users.$inferInsert;

export type Audience = typeof audiences.$inferSelect;
export type NewAudience = typeof audiences.$inferInsert;

export type Document = typeof documents.$inferSelect;
export type NewDocument = typeof documents.$inferInsert;

export type AudienceSearchRequest = typeof audienceSearchRequests.$inferSelect;
export type NewAudienceSearchRequest =
  typeof audienceSearchRequests.$inferInsert;

export type Contact = typeof contacts.$inferSelect;
export type NewContact = typeof contacts.$inferInsert;

export type Research = typeof research.$inferSelect;
export type NewResearch = typeof research.$inferInsert;

export type ContactCriteriaResult = typeof contactCriteriaResults.$inferSelect;
export type NewContactCriteriaResult =
  typeof contactCriteriaResults.$inferInsert;
