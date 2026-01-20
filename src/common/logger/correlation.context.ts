import { AsyncLocalStorage } from "async_hooks"

type Store = { correlationId?: string }

const als = new AsyncLocalStorage<Store>()

export class CorrelationContext {
  static runWithCorrelationId<T>(correlationId: string, fn: () => T): T {
    return als.run({ correlationId }, fn)
  }

  static setCorrelationId(correlationId: string) {
    const store = als.getStore()
    if (store) store.correlationId = correlationId
  }

  static getCorrelationId(): string | undefined {
    return als.getStore()?.correlationId
  }
}


