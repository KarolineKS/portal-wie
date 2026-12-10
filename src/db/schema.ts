import { sql } from "drizzle-orm";
import {
  index,
  integer,
  pgEnum,
  pgTable,
  primaryKey,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

const createdAt = () => timestamp("created_at", { withTimezone: true }).notNull().defaultNow();

export const roleEnum = pgEnum("role", ["member", "admin"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("member"),
  course: text("course"),
  linkedinUrl: text("linkedin_url"),
  bio: text("bio"),
  createdAt: createdAt(),
});

export const events = pgTable(
  "events",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    description: text("description"),
    location: text("location"),
    meetingUrl: text("meeting_url"),
    startsAt: timestamp("starts_at", { withTimezone: true }).notNull(),
    endsAt: timestamp("ends_at", { withTimezone: true }).notNull(),
    points: integer("points").notNull().default(10),
    /** Código que a organização mostra na aula para as participantes fazerem check-in. */
    checkinCode: text("checkin_code"),
    createdById: uuid("created_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("events_starts_at_idx").on(t.startsAt)],
);

export const materialKindEnum = pgEnum("material_kind", ["file", "link"]);

/** Material de aula ou documento geral (quando `eventId` é nulo). */
export const materials = pgTable(
  "materials",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventId: uuid("event_id").references(() => events.id, { onDelete: "cascade" }),
    title: text("title").notNull(),
    kind: materialKindEnum("kind").notNull(),
    url: text("url"),
    fileKey: text("file_key"),
    fileName: text("file_name"),
    mimeType: text("mime_type"),
    sizeBytes: integer("size_bytes"),
    createdAt: createdAt(),
  },
  (t) => [index("materials_event_id_idx").on(t.eventId)],
);

export const attendanceMethodEnum = pgEnum("attendance_method", ["code", "admin"]);

export const attendances = pgTable(
  "attendances",
  {
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    method: attendanceMethodEnum("method").notNull(),
    createdAt: createdAt(),
  },
  (t) => [primaryKey({ columns: [t.userId, t.eventId] })],
);

/** Extrato de pontos. O total de cada participante é a soma de `amount`. */
export const pointEntries = pgTable(
  "point_entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    amount: integer("amount").notNull(),
    reason: text("reason").notNull(),
    /** Preenchido quando os pontos vêm da presença num evento. */
    eventId: uuid("event_id").references(() => events.id, { onDelete: "cascade" }),
    createdById: uuid("created_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    index("point_entries_user_id_idx").on(t.userId),
    uniqueIndex("point_entries_attendance_uq")
      .on(t.userId, t.eventId)
      .where(sql`${t.eventId} is not null`),
  ],
);

export type User = typeof users.$inferSelect;
export type Role = User["role"];
export type Event = typeof events.$inferSelect;
export type Material = typeof materials.$inferSelect;
