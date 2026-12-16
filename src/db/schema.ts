import { sql } from "drizzle-orm";
import {
  type AnyPgColumn,
  boolean,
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

export const roleEnum = pgEnum("role", ["member", "speaker", "admin"]);
/** `pending`: palestra lançada por uma palestrante, esperando a organização aprovar. */
export const eventStatusEnum = pgEnum("event_status", ["pending", "published"]);

export const users = pgTable("users", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  role: roleEnum("role").notNull().default("member"),
  adminParticipant: boolean("admin_participant").notNull().default(false),
  blockedAt: timestamp("blocked_at", { withTimezone: true }),
  sessionVersion: integer("session_version").notNull().default(0),
  course: text("course"),
  /** Frase curta abaixo do nome, ex.: "Estudante de Eng. Elétrica · IA e robótica". */
  headline: text("headline"),
  bio: text("bio"),
  linkedinUrl: text("linkedin_url"),
  lattesUrl: text("lattes_url"),
  githubUrl: text("github_url"),
  websiteUrl: text("website_url"),
  /** Foto de perfil no armazenamento de arquivos. */
  avatarKey: text("avatar_key"),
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
    status: eventStatusEnum("status").notNull().default("published"),
    createdById: uuid("created_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (t) => [index("events_starts_at_idx").on(t.startsAt)],
);

export const materialKindEnum = pgEnum("material_kind", ["file", "link", "recording"]);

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
    /** Preenchido quando os pontos vêm de uma atividade aprovada. */
    activityId: uuid("activity_id").references((): AnyPgColumn => activities.id, {
      onDelete: "cascade",
    }),
    createdById: uuid("created_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [
    index("point_entries_user_id_idx").on(t.userId),
    uniqueIndex("point_entries_attendance_uq")
      .on(t.userId, t.eventId)
      .where(sql`${t.eventId} is not null`),
    uniqueIndex("point_entries_activity_uq")
      .on(t.userId, t.activityId)
      .where(sql`${t.activityId} is not null`),
  ],
);

export const postKindEnum = pgEnum("post_kind", ["insight", "linkedin", "oportunidade", "duvida"]);

export const posts = pgTable(
  "posts",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    kind: postKindEnum("kind").notNull().default("insight"),
    content: text("content").notNull(),
    linkUrl: text("link_url"),
    createdAt: createdAt(),
  },
  (t) => [index("posts_created_at_idx").on(t.createdAt)],
);

export const comments = pgTable(
  "comments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    postId: uuid("post_id")
      .notNull()
      .references(() => posts.id, { onDelete: "cascade" }),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    createdAt: createdAt(),
  },
  (t) => [index("comments_post_id_idx").on(t.postId)],
);

export const raffles = pgTable("raffles", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  prize: text("prize").notNull(),
  description: text("description"),
  /** Pontuação mínima para participar. */
  minPoints: integer("min_points").notNull().default(0),
  /** Se preenchido, só participa quem teve presença neste evento. */
  eventId: uuid("event_id").references(() => events.id, { onDelete: "set null" }),
  winnersCount: integer("winners_count").notNull().default(1),
  drawnAt: timestamp("drawn_at", { withTimezone: true }),
  drawnById: uuid("drawn_by_id").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
});

export const raffleWinners = pgTable(
  "raffle_winners",
  {
    raffleId: uuid("raffle_id")
      .notNull()
      .references(() => raffles.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    position: integer("position").notNull(),
  },
  (t) => [primaryKey({ columns: [t.raffleId, t.userId] })],
);

/** Tarefa que a organização passa, como no Google Classroom. */
export const activities = pgTable(
  "activities",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    instructions: text("instructions"),
    /** Aula a que a atividade pertence (opcional). */
    eventId: uuid("event_id").references(() => events.id, { onDelete: "set null" }),
    /** Sem prazo quando nulo. */
    dueAt: timestamp("due_at", { withTimezone: true }),
    points: integer("points").notNull().default(10),
    acceptsFile: boolean("accepts_file").notNull().default(true),
    acceptsLink: boolean("accepts_link").notNull().default(true),
    acceptsText: boolean("accepts_text").notNull().default(true),
    createdById: uuid("created_by_id").references(() => users.id, { onDelete: "set null" }),
    createdAt: createdAt(),
  },
  (t) => [index("activities_due_at_idx").on(t.dueAt)],
);

export const submissionStatusEnum = pgEnum("submission_status", [
  "submitted",
  "approved",
  "changes_requested",
]);

/** Entrega de uma participante. Uma por atividade; reenviar substitui a anterior. */
export const submissions = pgTable(
  "submissions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    activityId: uuid("activity_id")
      .notNull()
      .references(() => activities.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    text: text("text"),
    linkUrl: text("link_url"),
    fileKey: text("file_key"),
    fileName: text("file_name"),
    mimeType: text("mime_type"),
    sizeBytes: integer("size_bytes"),
    status: submissionStatusEnum("status").notNull().default("submitted"),
    feedback: text("feedback"),
    reviewedById: uuid("reviewed_by_id").references(() => users.id, { onDelete: "set null" }),
    reviewedAt: timestamp("reviewed_at", { withTimezone: true }),
    submittedAt: timestamp("submitted_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [
    uniqueIndex("submissions_activity_user_uq").on(t.activityId, t.userId),
    index("submissions_status_idx").on(t.status),
  ],
);

/** Quem palestra em cada evento. */
export const eventSpeakers = pgTable(
  "event_speakers",
  {
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
  },
  (t) => [
    primaryKey({ columns: [t.eventId, t.userId] }),
    index("event_speakers_user_idx").on(t.userId),
  ],
);

/** Perguntas das participantes para a palestra, respondidas pela palestrante ou pela organização. */
export const questions = pgTable(
  "questions",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
    authorId: uuid("author_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    content: text("content").notNull(),
    answer: text("answer"),
    answeredById: uuid("answered_by_id").references(() => users.id, { onDelete: "set null" }),
    answeredAt: timestamp("answered_at", { withTimezone: true }),
    createdAt: createdAt(),
  },
  (t) => [index("questions_event_idx").on(t.eventId)],
);

/** Modelo de certificado: quais aulas contam, quantas presenças são exigidas e quando foi liberado. */
export const certificates = pgTable("certificates", {
  id: uuid("id").primaryKey().defaultRandom(),
  title: text("title").notNull(),
  /** Texto do corpo, ex.: "participou do treinamento prático em Visão Computacional e PDI". */
  description: text("description").notNull(),
  workloadHours: integer("workload_hours").notNull(),
  minAttendances: integer("min_attendances").notNull(),
  signerName: text("signer_name").notNull(),
  signerRole: text("signer_role").notNull(),
  /** Nulo enquanto não foi liberado para as participantes. */
  releasedAt: timestamp("released_at", { withTimezone: true }),
  createdAt: createdAt(),
});

export const certificateEvents = pgTable(
  "certificate_events",
  {
    certificateId: uuid("certificate_id")
      .notNull()
      .references(() => certificates.id, { onDelete: "cascade" }),
    eventId: uuid("event_id")
      .notNull()
      .references(() => events.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.certificateId, t.eventId] })],
);

/** Certificado emitido para uma pessoa. O código é público e serve para verificar a autenticidade. */
export const issuedCertificates = pgTable(
  "issued_certificates",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    certificateId: uuid("certificate_id")
      .notNull()
      .references(() => certificates.id, { onDelete: "cascade" }),
    userId: uuid("user_id")
      .notNull()
      .references(() => users.id, { onDelete: "cascade" }),
    code: text("code").notNull().unique(),
    /** Nome como saiu no certificado, para a verificação não mudar se a pessoa editar o perfil. */
    holderName: text("holder_name").notNull(),
    /** Concedido manualmente pela organização, sem cumprir o mínimo de presenças. */
    manual: boolean("manual").notNull().default(false),
    issuedAt: timestamp("issued_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [uniqueIndex("issued_certificates_cert_user_uq").on(t.certificateId, t.userId)],
);

export type User = typeof users.$inferSelect;
export type Role = User["role"];
export type Event = typeof events.$inferSelect;
export type Material = typeof materials.$inferSelect;
export type PostKind = (typeof postKindEnum.enumValues)[number];
export type Activity = typeof activities.$inferSelect;
export type Submission = typeof submissions.$inferSelect;
export type SubmissionStatus = Submission["status"];
export type Certificate = typeof certificates.$inferSelect;
