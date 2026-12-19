import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

// Reuse the client across Next.js dev hot-reloads.
const globalForAuth = globalThis as unknown as { mongoClient?: MongoClient };
const client =
  globalForAuth.mongoClient ?? new MongoClient(process.env.MONGODB_URI as string);
if (process.env.NODE_ENV !== "production") {
  globalForAuth.mongoClient = client;
}

const db = client.db(process.env.DB_NAME || "CATERPRO");

export const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
  onAPIError: {
    errorURL: "/login",
  },
  emailAndPassword: {
    enabled: true,
  },
  // plugins: [jwt()],
  plugins: [
    jwt({
      jwt: {
        definePayload: ({ user }) => ({
          id: user.id,
          email: user.email,
          name: user.name,
          role: (user as { role?: string }).role ?? "CUSTOMER",
        }),
      },
    }),
  ],
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID as string,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
    },
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "CUSTOMER",
        input: false,
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
      phone: {
        type: "string",
        required: false,
        input: true,
      },
      businessInfo: {
        type: "json",
        required: false,
        input: false,
      },
    },
  },
});

export type AuthSession = typeof auth.$Infer.Session;
