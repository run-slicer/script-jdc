import { expose } from "comlink";
import { decompile } from "@run-slicer/jdc";

type DataSource = (name: string) => Promise<Uint8Array>;

export interface Worker {
    decompile(name: string, resources: string[], source: DataSource): Promise<string>;
}

expose({
    async decompile(name: string, resources: string[], source: DataSource): Promise<string> {
        return decompile(name, { source, resources });
    },
} satisfies Worker);
