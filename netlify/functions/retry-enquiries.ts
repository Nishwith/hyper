import { getLiveConfig } from '../../server/config.ts'
import { createDelivery } from '../../server/delivery.ts'
import { netlifyStore, retryPending } from '../../server/jobs.ts'

export const config = { schedule: '*/5 * * * *' }

export default async function retryEnquiries(_request: Request, context: { deploy: { context: string; published: boolean } }) {
  const live = getLiveConfig(process.env, context.deploy.context === 'production' && context.deploy.published)
  if (live) await retryPending(netlifyStore(), createDelivery(live))
  return new Response(null, { status: 204 })
}
