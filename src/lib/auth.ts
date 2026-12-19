import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";
import { jwt } from "better-auth/plugins";
import { MongoClient } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI as string;
const DB_NAME = process.env.DB_NAME || "CATERPRO";

type AuthInstance = ReturnType<typeof createAuth>;

interface AuthMongoState {
  auth?: AuthInstance;
  client?: MongoClient;
  connecting?: Promise<AuthInstance>;
}

// Cache on globalThis so warm serverless invocations (and dev hot-reloads)
// reuse the same connected MongoClient instead of opening a new one per module
// evaluation. The client is intentionally never closed here.
const globalForAuth = globalThis as unknown as {
  __caterproAuthMongo?: AuthMongoState;
};
const state = (globalForAuth.__caterproAuthMongo ??= {});

function createClient(): MongoClient {
  return new MongoClient(MONGODB_URI, {
    maxPoolSize: 10,
    serverSelectionTimeoutMS: 5000,
    connectTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  });
}

function createAuth(client: MongoClient) {
  return betterAuth({
    database: mongodbAdapter(client.db(DB_NAME), { client }),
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
}

/**
 * The driver exposes its topology internally. When it has been torn down
 * (e.g. after a failed connect on a frozen serverless instance) the client
 * cannot be reused: any query or `startSession()` throws
 * `MongoTopologyClosedError`.
 */
function isTopologyOpen(client: MongoClient | undefined): boolean {
  if (!client) return false;
  const topology = (
    client as unknown as { topology?: { isConnected?: () => boolean } }
  ).topology;
  return topology?.isConnected ? topology.isConnected() : true;
}

async function connectAuth(): Promise<AuthInstance> {
  const client = createClient();
  // Connect eagerly so the auth adapter always receives a live client.
  await client.connect();
  const instance = createAuth(client);
  state.client = client;
  state.auth = instance;
  return instance;
}

/**
 * Returns a ready-to-use Better Auth instance backed by a connected client.
 * If the cached topology is closed or the previous connect failed, a fresh
 * client is created; concurrent callers share the same in-flight attempt.
 */
export async function getAuth(): Promise<AuthInstance> {
  if (state.auth && isTopologyOpen(state.client)) return state.auth;

  if (!state.connecting) {
    state.connecting = connectAuth().finally(() => {
      state.connecting = undefined;
    });
  }
  return state.connecting;
}

/**
 * `toNextJsHandler` only reads `.handler` at request time, so this wrapper
 * guarantees a connected client before Better Auth handles the request
 * without touching the route or any auth behaviour.
 */
export const auth = {
  handler: async (request: Request) => {
    const instance = await getAuth();
    return instance.handler(request);
  },
} as unknown as AuthInstance;

export type AuthSession = AuthInstance["$Infer"]["Session"];
