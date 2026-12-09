import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const mode = process.argv[2] ?? "dev";
const extraArgs = process.argv.slice(3);

const env = { ...process.env };
const wasmDir = path.resolve(process.cwd(), "node_modules", "@next", "swc-wasm-nodejs");

if (process.platform === "win32" && !env.NEXT_TEST_WASM_DIR && fs.existsSync(wasmDir)) {
  env.NEXT_TEST_WASM_DIR = wasmDir;
}

const nextBin = path.resolve(process.cwd(), "node_modules", "next", "dist", "bin", "next");
const useWebpack =
  process.platform === "win32" && (mode === "dev" || mode === "build") && !extraArgs.includes("--webpack");

const args = [nextBin, mode, ...(useWebpack ? ["--webpack"] : []), ...extraArgs];

const child = spawn(process.execPath, args, {
  stdio: "inherit",
  env,
});

child.on("exit", (code) => {
  process.exit(code ?? 0);
});
