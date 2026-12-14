import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const rides = sqliteTable("rides", {
  id: text("id").primaryKey().notNull(),
  started: integer("started").notNull(),
  name: text("name"),
  score: integer("score"),
  finished: integer("finished"),
  rider: integer("rider"),
});

