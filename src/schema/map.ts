import type { Template } from "tinacms";
import { animationField, color, onOff, slider, toggle, visibilityField } from "./fields";

/**
 * 🗺 Map: an interactive map (MapLibre with OpenFreeMap's free tiles) with an
 * optional circle, e.g. the area a business serves, and named places.
 * Markup and script: components/elements/Map.astro; styles: “Map” in easy.css.
 *
 * Field names are shared across all elements (Tina queries them together):
 * these are named so they can't clash with another element's (circleRadius,
 * not radius).
 */
export const mapEl: Template = {
  name: "map",
  label: "🗺 Map",
  ui: {
    itemProps: (item) => ({ label: `🗺 Map${item?.center ? ` (${item.center})` : ""}` }),
    defaultItem: { center: "", zoom: 8, mapStyle: "bright", radiusUnit: "mi", dashed: true, mapHeight: 24, rounded: true, places: [] },
  },
  fields: [
    {
      type: "string",
      name: "center",
      label: "Centre of the map",
      description: "Latitude, longitude, e.g. 29.05, -82.35. In Google Maps, right-click a spot and click the numbers at the top to copy them.",
    },
    slider("zoom", "Zoom", { min: 3, max: 16, step: 0.25, default: 8 }, "3 shows a whole country, 8 a few counties, 13 a town. On small screens the map zooms out further if the circle wouldn't fit."),
    toggle("mapStyle", "Look", [
      { value: "bright", label: "Colourful" },
      { value: "positron", label: "Light" },
      { value: "dark", label: "Dark" },
    ]),
    slider("circleRadius", "Circle around the centre", { min: 1, max: 300, step: 1, default: 25, emptyLabel: "None" }, "E.g. the area you serve. Leave empty for no circle."),
    toggle("radiusUnit", "Circle measured in", [
      { value: "mi", label: "Miles" },
      { value: "km", label: "Kilometres" },
    ]),
    color("circleColor", "Circle colour", "Leave empty for the Theme's accent colour."),
    onOff("dashed", "Dashed circle outline"),
    {
      type: "object",
      name: "places",
      label: "Places",
      list: true,
      description: "Towns or spots to mark with a dot and their name. Where names would overlap, the one higher in the list shows.",
      ui: { itemProps: (item: any) => ({ label: item?.name || "Place" }), defaultItem: { name: "", location: "" } },
      fields: [
        { type: "string", name: "name", label: "Name" },
        { type: "string", name: "location", label: "Where", description: "Latitude, longitude, e.g. 29.03, -82.67." },
      ],
    },
    slider("mapHeight", "Height", { min: 12, max: 40, step: 1, default: 24, unit: "rem" }),
    onOff("rounded", "Rounded corners (Theme → Image frames)"),
    { type: "string", name: "alt", label: "Description for screen readers", description: "What the map shows, e.g. “The area we serve: 50 miles around Ocala”." },
    animationField(),
    visibilityField(),
  ],
};
