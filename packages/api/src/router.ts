import { createTRPCRouter } from "./trpc"
import { userRouter } from "./routers/user"
import { cdnRouter } from "./routers/cdn";

export const appRouter = createTRPCRouter({
  user: userRouter,
  cdn: cdnRouter,
})

export type AppRouter = typeof appRouter
