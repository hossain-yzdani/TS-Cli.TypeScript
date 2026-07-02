import fs from "fs-extra";
import * as path from "path";
import { Logger } from "./logger";

export class FileSystem {
  static async pathExists(filePath: string): Promise<boolean> {
    return fs.pathExists(filePath);
  }

  static async copyTemplate(
    templatePath: string,
    projectPath: string,
  ): Promise<void> {
    if (!(await fs.pathExists(templatePath))) {
      throw new Error(`Template not found: ${templatePath}`);
    }

    await fs.copy(templatePath, projectPath);
  }

  static async replaceInFiles(
    projectPath: string,
    replacements: Record<string, string>,
  ): Promise<void> {
    const files = await this.getAllFiles(projectPath);

    for (const file of files) {
      if (this.isTextFile(file)) {
        let content = await fs.readFile(file, "utf-8");

        for (const [key, value] of Object.entries(replacements)) {
          content = content.replace(new RegExp(`{{${key}}}`, "g"), value);
        }

        await fs.writeFile(file, content, "utf-8");
      }
    }

    Logger.success(`Replaced variables in ${files.length} files`);
  }

  static async getAllFiles(dir: string): Promise<string[]> {
    const files: string[] = [];
    const items = await fs.readdir(dir);

    for (const item of items) {
      if (["node_modules", ".git", "dist", "build"].includes(item)) {
        continue;
      }

      const fullPath = path.join(dir, item);
      const stat = await fs.stat(fullPath);

      if (stat.isDirectory()) {
        const subFiles = await this.getAllFiles(fullPath);
        files.push(...subFiles);
      } else {
        files.push(fullPath);
      }
    }

    return files;
  }

  static isTextFile(filePath: string): boolean {
    const textExtensions = [
      ".js",
      ".ts",
      ".json",
      ".html",
      ".css",
      ".md",
      ".txt",
      ".ejs",
      ".pug",
      ".yaml",
      ".yml",
      ".env",
    ];
    const ext = path.extname(filePath);
    return textExtensions.includes(ext);
  }
}
