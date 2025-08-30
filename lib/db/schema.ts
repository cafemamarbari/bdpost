import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";


export const divitionTable = sqliteTable("divsion_table", {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
});


export const districtTable = sqliteTable("district_table", {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  divition_id: int().notNull().references(() => divitionTable.id),
}); 

export const thanaTable = sqliteTable("thana_table", {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  district_id: int().notNull().references(() => districtTable.id),
});

export const subofficeTable = sqliteTable("suboffice_table", {
  id: int().primaryKey({ autoIncrement: true }),
  name: text().notNull(),
  code: text().notNull(),
  thana_id: int().notNull().references(() => thanaTable.id),
});
