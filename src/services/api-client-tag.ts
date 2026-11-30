import { makeApiClientTag } from 'effect-tanstack-start/client'
import { ApiContract } from '@/api/contract'

export const ApiClient = makeApiClientTag(ApiContract)
