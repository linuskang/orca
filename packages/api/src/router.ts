import { createTRPCRouter } from "./trpc"
import { userRouter } from "./routers/user"
import { cdnRouter } from "./routers/cdn"
import { teamRouter } from "./routers/team"

export const appRouter = createTRPCRouter({
  user: userRouter,
  cdn: cdnRouter,
  team: teamRouter,
})

export type AppRouter = typeof appRouter
