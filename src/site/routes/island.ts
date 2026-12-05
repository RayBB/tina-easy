/**
 * The endpoint the Tina bridge calls to re-render an island while editing.
 * Must stay on demand (not prerendered).
 */
import type { APIRoute } from "astro";
import { experimental_createIslandRoute } from "@tinacms/astro/experimental";
import { islands } from "../islands";

export const prerender = false;
export const ALL: APIRoute = experimental_createIslandRoute(islands);
