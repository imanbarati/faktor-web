import { makeHttpApiClientLayer } from 'effect-tanstack-start/client'
import { Layer, Logger, ManagedRuntime } from 'effect'
import { ApiContract } from '@/api/contract'
import { ApiClient } from '@/services/api-client-tag'

const HttpApiClientLive = makeHttpApiClientLayer(ApiContract, ApiClient)

export const clientRuntime = ManagedRuntime.make(
  Layer.mergeAll(HttpApiClientLive, Logger.pretty),
)
