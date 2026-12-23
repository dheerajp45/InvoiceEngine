import { createAuthClient } from "better-auth/react"
import { oauthProviderClient } from "@better-auth/oauth-provider/client"

 export const authClient = createAuthClient({
    /** The base URL of the server (optional if you're using the same domain) */
    baseURL: process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000",
    // On /signin, /signup and /consent opened by an AI tool (ChatGPT, Claude),
    // carries that tool's sign-in request along so it resumes afterwards.
    plugins: [oauthProviderClient()],
})
 export const { signIn, signUp,signOut, useSession } = authClient
