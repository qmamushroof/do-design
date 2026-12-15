// Load and flatten do-design tokens.json (DTCG-style: leaves have "$value").
// Generated from src/skill/scripts/lib/tokens.mts in the do-design repo. Do not edit the .mjs.
import { readFileSync } from 'node:fs';
export const THEMES = ['light', 'dark'];
const isTheme = (p) => THEMES.includes(p);
const isTree = (v) => typeof v === 'object' && v !== null;
export function loadTokens(path) {
    const parsed = JSON.parse(readFileSync(path, 'utf8'));
    if (!isTree(parsed))
        throw new Error(`${path}: tokens file must contain a JSON object`);
    return parsed;
}
/**
 * Flatten to entries: { path: ['color','light','bg'], name: '--bg', theme: 'light'|'dark'|null, value, type }
 * Naming:
 *  color.primitive.<ramp>.<step> → --<ramp>-<step>
 *  color.<theme>.<role>          → --<role>
 *  <group>[.<theme>].<k...>      → --<group>-<k...>   (theme keys removed)
 */
export function flatten(tokens) {
    const out = [];
    const walk = (node, path, inheritedType) => {
        if (!isTree(node))
            return;
        if ('$value' in node && node.$value !== undefined) {
            const theme = path.find(isTheme) ?? null;
            const rest = path.filter((p) => !isTheme(p) && p !== 'primitive');
            const name = rest[0] === 'color' ? '--' + rest.slice(1).join('-') : '--' + rest.join('-');
            out.push({ path, name, theme, value: node.$value, type: node.$type ?? inheritedType, description: node.$description });
            return;
        }
        for (const [k, v] of Object.entries(node)) {
            if (k.startsWith('$'))
                continue;
            walk(v, [...path, k], node.$type ?? inheritedType);
        }
    };
    walk(tokens, [], undefined);
    return out;
}
const REF = /^\{([^}]+)\}$/;
/** Resolve "{a.b.c}" references. mode 'var' → var(--name), 'literal' → final value. */
export function resolver(entries) {
    const byPath = new Map(entries.map((e) => [e.path.join('.'), e]));
    const find = (ref, theme) => byPath.get(ref) ??
        (theme && byPath.get(ref.replace(/^(\w+)\./, `$1.${theme}.`))) ??
        null;
    const isList = (v) => Array.isArray(v);
    const literal = (value, theme, depth = 0) => {
        if (isList(value))
            return value.map((v) => (/\s/.test(v) && !/^["']/.test(v) ? `"${v}"` : v)).join(', ');
        const m = typeof value === 'string' ? value.match(REF) : null;
        if (!m)
            return value;
        const target = find(m[1] ?? '', theme);
        if (!target || depth > 10)
            throw new Error(`Unresolved token reference ${value}`);
        return literal(target.value, theme, depth + 1);
    };
    const asVar = (value, theme) => {
        if (isList(value))
            return literal(value, theme);
        const m = typeof value === 'string' ? value.match(REF) : null;
        if (!m)
            return value;
        const target = find(m[1] ?? '', theme);
        if (!target)
            throw new Error(`Unresolved token reference ${value}`);
        return `var(${target.name})`;
    };
    return { literal, asVar };
}
