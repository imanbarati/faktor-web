import { env } from 'cloudflare:workers'
import { Context, Data, Effect, Layer } from 'effect'

export class DbError extends Data.TaggedError('DbError')<{ message: string }> {}

export interface DbService {
  readonly all: (sql: string, params?: readonly unknown[]) => Effect.Effect<Array<Record<string, unknown>>, DbError>
  readonly run: (sql: string, params?: readonly unknown[]) => Effect.Effect<number, DbError>
}

export class Db extends Context.Tag('FaktorDb')<Db, DbService>() {}

const getDb = (): D1Database => (env as unknown as { DB: D1Database }).DB

export const DbLive = Layer.succeed(Db, {
  all: (sql, params = []) =>
    Effect.tryPromise({
      try: async () => {
        const result = await getDb().prepare(sql).bind(...params).all()
        return result.results as Array<Record<string, unknown>>
      },
      catch: (cause) => new DbError({ message: String(cause) }),
    }),
  run: (sql, params = []) =>
    Effect.tryPromise({
      try: async () => {
        const result = await getDb().prepare(sql).bind(...params).run()
        return result.success ? 1 : 0
      },
      catch: (cause) => new DbError({ message: String(cause) }),
    }),
})
