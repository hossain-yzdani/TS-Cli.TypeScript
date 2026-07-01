import * as path from "path";
import inquirer from "inquirer";
import { execa } from "execa";
import { Logger } from "../core/logger";
import { FileSystem } from "../core/filesystem";

export async function createProject(projectName: string) {
  try {
    Logger.info(`Creating project: ${projectName}`);

    const answers = await inquirer.prompt([
      {
        type: "confirm",
        name: "install",
        message: "Install dependencies?",
        default: true,
      },
      {
        type: "confirm",
        name: "git",
        message: "Initialize Git repository?",
        default: true,
      },
    ]);

    const projectPath = path.join(process.cwd(), projectName);
    await FileSystem.createProject(projectPath, projectName);

    if (answers.install) {
      const spinner = Logger.startSpinner("Installing dependencies...");
      try {
        await execa("npm", ["install"], {
          cwd: projectPath,
          stdio: "pipe",
        });
        Logger.stopSpinner(spinner, true, "Dependencies installed!");
      } catch (error) {
        Logger.stopSpinner(spinner, false, "Failed to install dependencies");
      }
    }

    if (answers.git) {
      const spinner = Logger.startSpinner("🔧 Initializing Git...");
      try {
        await execa("git", ["init"], { cwd: projectPath });
        await execa("git", ["add", "."], { cwd: projectPath });
        await execa("git", ["commit", "-m", "Initial commit"], {
          cwd: projectPath,
        });
        Logger.stopSpinner(spinner, true, "Git initialized!");
      } catch (error) {
        Logger.stopSpinner(spinner, false, "Failed to initialize Git");
      }
    }

    console.log(`
${Logger.success(`✅ Project ${projectName} created successfully!`)}

${Logger.info("Next steps:")}
  cd ${projectName}
  npm run dev
`);
  } catch (error: any) {
    Logger.error(`Failed to create project: ${error.message}`);
  }
}
