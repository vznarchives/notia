import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

// These optional tools use a separate Remake installation, not app dependencies.
export function remakeFile(relativePath) {
  const root = path.resolve(process.env.NOTIA_REMAKE_ROOT || path.join(os.homedir(), ".remake"));
  const file = path.join(root, relativePath);
  if (!fs.existsSync(file)) {
    throw new Error(`Optional Remake file missing: ${file}. Set NOTIA_REMAKE_ROOT to your Remake installation. Notia itself does not require it.`);
  }
  return pathToFileURL(file).href;
}

export function referenceProject() {
  if (!process.env.NOTIA_TEMPLATE_PROJECT) {
    throw new Error("Set NOTIA_TEMPLATE_PROJECT to the transferred Spartan reference project to run template parity. Notia itself does not require it.");
  }
  return path.resolve(process.env.NOTIA_TEMPLATE_PROJECT);
}
