import { createTRPCRouter, publicProcedure } from "../trpc"

import { orcaVersion } from "../utilities/variables"

export const userRouter = createTRPCRouter({
  version: publicProcedure.query(() => {
    return {
      orcaVersion,
    }
  }),
})
