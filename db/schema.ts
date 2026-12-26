import {sqliteTable,text,integer} from 'drizzle-orm/sqlite-core'
export const attempts=sqliteTable('attempts',{
 id:text().primaryKey(),name:text().notNull(),phone:text().notNull(),started:text().notNull(),finished:text(),answers:text(),score:integer()
})
