import { makeSsrApiClientLayer, mountApi } from 'effect-tanstack-start/server'
import { Layer, Logger, ManagedRuntime } from 'effect'
import { ApiContract } from '@/api/contract'
import { ApiImplLive } from '@/api/api-impl'
import { DbLive } from '@/services/db.server'
import { ApiClient } from '@/services/api-client-tag'

const SsrApiClientLive = makeSsrApiClientLayer(ApiContract, ApiImplLive, ApiClient)

export const serverRuntime = ManagedRuntime.make(
  SsrApiClientLive.pipe(
    Layer.provideMerge(DbLive),
    Layer.provideMerge(Logger.pretty),
  ),
)

export const apiHandler = mountApi(ApiContract, {
  serverRuntime,
  apiLayer: ApiImplLive,
})
