import NextAuth, { type DefaultSession } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import Google from "next-auth/providers/google";
import bcrypt from "bcryptjs";
import { dbConnect } from "@/lib/mongodb";
import { User } from "@/models/User";

declare module "next-auth" {
  interface User {
    role: string;
    companyId?: string;
  }
  interface Session {
    user: DefaultSession["user"] & {
      id: string;
      role: string;
      companyId?: string;
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: string;
    companyId?: string;
  }
}

const providers = [
  ...(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
    ? [
        Google({
          clientId: process.env.GOOGLE_CLIENT_ID,
          clientSecret: process.env.GOOGLE_CLIENT_SECRET,
        }),
      ]
    : []),
  Credentials({
    credentials: {
      email: { label: "Email", type: "email" },
      password: { label: "Password", type: "password" },
    },
    async authorize(credentials) {
      const email = String(credentials?.email || "")
        .toLowerCase()
        .trim();
      const password = String(credentials?.password || "");
      if (!email || !password) return null;
      await dbConnect();
      const user = await User.findOne({ email });
      if (!user || !user.passwordHash) return null;
      const ok = await bcrypt.compare(password, user.passwordHash);
      if (!ok) return null;
      return {
        id: String(user._id),
        email: user.email,
        name: user.name,
        role: user.role,
        companyId: user.companyId ? String(user.companyId) : undefined,
      };
    },
  }),
];

export const { handlers, auth, signIn, signOut } = NextAuth({
  trustHost: true,
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET || "dev-secret-change-me",
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers,
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider !== "google") return true;
      const email = user.email?.toLowerCase().trim();
      if (!email) return false;

      await dbConnect();
      let dbUser = await User.findOne({ email });
      if (!dbUser) {
        dbUser = await User.create({
          name: user.name || email.split("@")[0],
          email,
          role: "CANDIDATE",
          authProvider: "google",
          avatarUrl: user.image || undefined,
        });
      } else if (!dbUser.avatarUrl && user.image) {
        dbUser.avatarUrl = user.image;
        await dbUser.save();
      }
      return true;
    },
    async jwt({ token, user, account }) {
      if (account?.provider === "google" && token.email) {
        await dbConnect();
        const dbUser = await User.findOne({ email: token.email.toLowerCase().trim() });
        if (dbUser) {
          token.id = String(dbUser._id);
          token.role = dbUser.role;
          token.companyId = dbUser.companyId ? String(dbUser.companyId) : undefined;
        }
      } else if (user) {
        token.id = user.id as string;
        token.role = (user as { role: string }).role;
        token.companyId = (user as { companyId?: string }).companyId;
      }
      return token;
    },
    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.companyId = token.companyId;
      return session;
    },
  },
});
