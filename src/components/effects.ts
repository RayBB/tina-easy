/**
 * Animation and visibility for any element (see animationField and
 * visibilityField in schema/fields.ts). Returns classes and CSS variables;
 * the motion itself is in easy.css and the small observer in ThemeStyle.
 */
const has = (v: unknown) => v !== null && v !== undefined && v !== "";

export function effects(el: any): { classes: string[]; style: string[] } {
  const classes: string[] = [];
  const style: string[] = [];
  const a = el?.animation ?? {};
  if (a.onVisible && a.onVisible !== "none") {
    classes.push("easy-anim", `easy-anim--${a.onVisible}`);
    if (has(a.duration)) style.push(`--anim-dur: ${Number(a.duration)}s`);
    if (has(a.delay)) style.push(`--anim-delay: ${Number(a.delay)}s`);
  }
  if (a.onHover && a.onHover !== "none") classes.push(`easy-hover--${a.onHover}`);
  if (el?.visibility && el.visibility !== "all") classes.push(`easy-show--${el.visibility}`);
  return { classes, style };
}
