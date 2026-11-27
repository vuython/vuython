// vuejs.org's examples and tutorial steps as SFCs of `<script setup>`, by the
// site's own rule (src/examples/utils.ts): node extract.mjs <src> <out>
import { cpSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const [src, out] = process.argv.slice(2);

const indent = (str) => str.split("\n").map((l) => (l.trim() ? `  ${l}` : l)).join("\n");
const deindent = (str, tabsize = 2) => str.split("\n").map((l) => l.replace(tabsize === 1 ? /^\s{2}/ : /^\s{4}/, "")).join("\n");

function toScriptSetup(source, template) {
    const exportDefaultIndex = source.indexOf("export default");
    const lastReturnIndex = source.lastIndexOf("return {");
    let setupCode = lastReturnIndex > -1 ? deindent(source.slice(exportDefaultIndex, lastReturnIndex).replace(/export default[^]+?setup\([^)]*\)\s*{/, "").trim()) : "";
    const propsStartIndex = source.indexOf("\n  props:");

    if (propsStartIndex > -1) {
        const propsEndIndex = source.indexOf("\n  }", propsStartIndex) + 4;
        const propsVar = /\bprops\b/.test(template) || /\bprops\b/.test(source) ? "const props = " : "";
        const propsDef = deindent(source.slice(propsStartIndex, propsEndIndex).trim().replace(/,$/, "").replace(/^props: /, `${propsVar}defineProps(`) + ")", 1);
        setupCode = (propsDef + "\n\n" + setupCode).trim();
    }
    const emitsStartIndex = source.indexOf("\n  emits:");
    if (emitsStartIndex > -1) {
        const emitsEndIndex = source.indexOf("]", emitsStartIndex) + 1;
        const emitsDef = source.slice(emitsStartIndex, emitsEndIndex).trim().replace(/,$/, "").replace(/^emits: /, "const emit = defineEmits(") + ")";
        setupCode = (emitsDef + "\n\n" + setupCode).trim();
    }
    const res = source.slice(0, exportDefaultIndex) + setupCode;
    return (setupCode ? res : res.trim()) + "\n";
}

// One example's folder: each component's folder an SFC, each other file as it
// is. A hint's is the step's, the files it holds put in their place.
function example(from, to, base = null) {
    mkdirSync(to, { recursive: true });
    const names = new Set([...readdirSync(from), ...(base ? readdirSync(base) : [])]);
    for (const name of names) {
        const path = join(from, name);
        const fallback = base && join(base, name);
        if (["description.txt", "description.md", "_hint"].includes(name)) continue;
        const own = (() => {
            try {
                return statSync(path);
            } catch {
                return null;
            }
        })();
        if (!(own ?? statSync(fallback)).isDirectory()) {
            cpSync(own ? path : fallback, join(to, name));
            continue;
        }
        const read = (file) => {
            for (const folder of [path, fallback]) {
                try {
                    return readFileSync(join(folder, file), "utf8");
                } catch {}
            }
            return null;
        };
        const template = read("template.html") ?? "";
        const composition = read("composition.js");
        const style = read("style.css");
        let sfc = composition ? `<script setup>\n${toScriptSetup(composition, template)}</script>\n\n` : "";
        sfc += `<template>\n${indent(template)}</template>`;
        if (style) sfc += `\n\n<style>\n${style}</style>`;
        writeFileSync(join(to, `${name}.vue`), sfc + "\n");
    }
}

let count = 0;
for (const group of ["examples", "tutorial"]) {
    for (const name of readdirSync(join(src, group, "src"))) {
        const from = join(src, group, "src", name);
        example(from, join(out, `${group}-${name}`));
        count += 1;
        try {
            statSync(join(from, "_hint"));
            example(join(from, "_hint"), join(out, `${group}-${name}-hint`), from);
            count += 1;
        } catch {}
    }
}
console.log(`${count} examples`);
