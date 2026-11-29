import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { previewAliases, revokeAlias } from "../../modules/identity/service.js";
import { badRequest } from "../../lib/errors.js";
import { header } from "../../lib/walletRequest.js";
import { getOrderWithKey } from "../../modules/orders/service.js";

const body = z.object({
  product_id: z.string().uuid(),
  fields: z.record(z.string().max(500)).default({}),
});

function enabled(): boolean {
  return process.env.FEATURE_GHOST_CHECKOUT === "1";
}

export async function identityRoutes(app: FastifyInstance) {
  app.post("/identity/aliases", async (req) => {
    if (!enabled()) throw badRequest("ghost checkout is not enabled");
    const parsed = body.parse(req.body);
    return previewAliases(parsed.product_id, parsed.fields);
  });

  // Retire an alias: the mapping is marked revoked and the order stays. Authenticated by the
  // order key, so only the buyer who created the order can do this.
  app.post("/identity/aliases/:aliasId/revoke", async (req, reply) => {
    if (!enabled()) throw badRequest("ghost checkout is not enabled");
    const { aliasId } = z.object({ aliasId: z.string().uuid() }).parse(req.params);
    const { order_id } = z.object({ order_id: z.string().uuid() }).parse(req.body);
    const orderKey = header(req, "x-order-key");
    if (!orderKey) throw badRequest("X-Order-Key required");
    await getOrderWithKey(order_id, orderKey);
    await revokeAlias(aliasId, order_id);
    return reply.status(204).send();
  });
}
