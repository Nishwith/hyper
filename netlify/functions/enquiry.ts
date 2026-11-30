import { createEnquiryHandler } from '../../server/handler.ts'

export default function enquiry(request: Request, context: { deploy: { context: string; published: boolean } }) {
  return createEnquiryHandler(process.env, { production: context.deploy.context === 'production' && context.deploy.published })(request)
}
