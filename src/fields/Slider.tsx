/**
 * Slider field for the Tina sidebar: a range input with a readable value and
 * a reset-to-default button. Values are always kept inside [min, max].
 */
import React from "react";
import { wrapFieldsWithMeta } from "tinacms";

export interface SliderOptions {
  min: number;
  max: number;
  step: number;
  /** Used when the field is empty, and by the reset button. */
  default: number;
  /** Shown after the value, e.g. "px", "%", "°". */
  unit?: string;
  /** Optional custom display, e.g. (v) => (v === 0 ? "Off" : `${v}px`). */
  format?: (value: number) => string;
  /**
   * Makes the field optional: while empty it shows this text (e.g. "Theme")
   * and ↺ clears it again, so the value keeps following the theme or preset.
   */
  emptyLabel?: string;
}

export function sliderComponent(opts: SliderOptions) {
  return wrapFieldsWithMeta(({ input }: any) => {
    const raw = input.value;
    const empty = raw === "" || raw === null || raw === undefined;
    const value = empty ? opts.default : Number(raw);
    const clamped = Math.min(opts.max, Math.max(opts.min, value));
    const optional = opts.emptyLabel !== undefined;
    const shown = optional && empty ? opts.emptyLabel : opts.format ? opts.format(clamped) : `${+clamped.toFixed(3)}${opts.unit ?? ""}`;
    const isDefault = optional ? empty : clamped === opts.default;
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <input
          type="range"
          min={opts.min}
          max={opts.max}
          step={opts.step}
          value={clamped}
          onChange={(e) => input.onChange(Number(e.target.value))}
          style={{ flex: 1, accentColor: "#ec4815", cursor: "pointer", opacity: optional && empty ? 0.45 : 1 }}
        />
        <span
          style={{
            minWidth: 56,
            textAlign: "right",
            fontSize: 13,
            fontVariantNumeric: "tabular-nums",
            color: "#374151",
          }}
        >
          {shown}
        </span>
        <button
          type="button"
          title={optional ? `Back to ${opts.emptyLabel}` : "Reset to default"}
          onClick={() => input.onChange(optional ? null : opts.default)}
          disabled={isDefault}
          style={{
            border: "none",
            background: "none",
            cursor: isDefault ? "default" : "pointer",
            color: isDefault ? "#d1d5db" : "#6b7280",
            fontSize: 15,
            padding: 0,
            lineHeight: 1,
          }}
        >
          ↺
        </button>
      </div>
    );
  });
}
