import type { ComponentProps } from "astro/types";
import type { Code } from "astro:components";
import theme from "./moelog-dark.json";

// The JSON is a VS Code color theme (the base for the editor themes). JSON
// imports widen "type": "dark" to string, so it is typed here for <Code>.
export const moelogDark = theme as unknown as ComponentProps<typeof Code>["theme"];
