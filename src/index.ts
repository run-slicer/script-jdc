import type { Disassembler, Script, ScriptContext } from "@run-slicer/script";
import { wrap, proxy } from "comlink";
import type { Worker as JDCWorker } from "./worker";

// bypass cross-origin limitation
const loadWorker = async (url: URL): Promise<Worker> => {
    const response = await fetch(url);
    if (!response.ok) {
        console.error(response);
        throw new Error(`Failed to fetch worker`);
    }

    const script = await response.text();

    return new Worker(URL.createObjectURL(new Blob([script], { type: "application/javascript" })), { type: "module" });
};

const worker = wrap<JDCWorker>(await loadWorker(new URL("./worker.js", import.meta.url)));

const jdc: Disassembler = {
    id: "jdc",
    label: "JD-Core",
    async class(name, source, resources) {
        const data = await source(name);
        if (!data) return "";

        return worker.decompile(
            name,
            resources,
            proxy(async (name0) => (name === name0 ? data : source(name))),
        );
    },
};

export default {
    name: "jdc",
    description: "A script binding for the JD-Core decompiler.",
    version: __SCRIPT_VERSION__,
    load(context: ScriptContext): void | Promise<void> {
        context.disasm.add(jdc);
    },
    unload(context: ScriptContext): void | Promise<void> {
        context.disasm.remove(jdc.id);
    },
} satisfies Script;
