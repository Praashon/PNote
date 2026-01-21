import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/auth/signin",
  },
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.sub = user.id;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user && token.sub) {
        session.user.id = token.sub;
      }
      return session;
    },
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isPublicRoute =
        nextUrl.pathname === "/" || nextUrl.pathname.startsWith("/api/auth");

      if (isPublicRoute) {
        return true;
      }

      return isLoggedIn;
    },
  },
  providers: [], // Providers added in auth.ts
} satisfies NextAuthConfig;
