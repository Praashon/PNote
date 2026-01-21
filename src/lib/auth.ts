import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { db } from "./db";
import { authConfig } from "./auth.config";

const { handlers, auth, signIn, signOut } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(db),
  session: { strategy: "jwt" },
  providers: [
    Credentials({
      name: "Email",
      credentials: {
        email: { label: "Email", type: "email" },
      },
      authorize: async (credentials) => {
        const email = credentials.email as string;
        if (!email) return null;

        // Development Logic: Auto-provision user on first login
        const user = await db.user.findUnique({
          where: { email },
        });

        if (user) {
          return user;
        } else {
          return await db.user.create({
            data: { email },
          });
        }
      },
    }),
  ],
});

export { handlers, auth, signIn, signOut };
