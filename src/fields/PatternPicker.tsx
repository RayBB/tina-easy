/**
 * Pattern picker for the Tina sidebar: a grid of live thumbnails, like
 * Carrd's pattern menu. Stores the pattern's name (or "none").
 */
import React from "react";
import { wrapFieldsWithMeta } from "tinacms";
import { patternCssUrl, patternTileHeight, patterns } from "../patterns";

const tiles = [["none", "None"], ...Object.entries(patterns).map(([k, d]) => [k, d.label])] as const;

export const PatternPicker = wrapFieldsWithMeta(({ input }: any) => {
  const selected = input.value || "none";
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 8 }}>
      {tiles.map(([name, label]) => {
        const active = selected === name;
        const def = patterns[name];
        const w = def ? Math.max(14, Math.min(36, def.size / 3)) : 0;
        return (
          <button
            key={name}
            type="button"
            title={label}
            onClick={() => input.onChange(name)}
            style={{
              padding: 0,
              border: active ? "2px solid #ec4815" : "1px solid #e5e7eb",
              borderRadius: 8,
              overflow: "hidden",
              cursor: "pointer",
              background: "#fff",
              textAlign: "center",
            }}
          >
            <div
              style={{
                height: 48,
                backgroundColor: "#1f2328",
                backgroundImage: def ? patternCssUrl(name, { color: "#ffffff", opacity: 70, thickness: 1 }) : "none",
                backgroundSize: def ? `${w}px ${patternTileHeight(name, w)}px` : undefined,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                color: "#9ca3af",
                fontSize: 18,
              }}
            >
              {def ? null : "∅"}
            </div>
            <div
              style={{
                fontSize: 10,
                lineHeight: "14px",
                padding: "3px 2px",
                color: active ? "#ec4815" : "#4b5563",
                whiteSpace: "nowrap",
                overflow: "hidden",
                textOverflow: "ellipsis",
              }}
            >
              {label}
            </div>
          </button>
        );
      })}
    </div>
  );
});
