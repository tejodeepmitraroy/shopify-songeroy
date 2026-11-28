import { createContext } from "react-router";

export const cacheContext = createContext<Cache | undefined>();
export const waitUntilContext = createContext<((promise: Promise<unknown>) => void) | undefined>();
