import { createContext } from "react-router";
import type { ServerEnv } from "./env.server";

export const envContext = createContext<ServerEnv | Record<string, unknown>>();
export { getServerEnv, type ServerEnv } from "./env.server";
