import * as path from "path";
import inquirer from "inquirer";
import { execa } from "execa";
import { Logger } from "../core/logger";
import { FileSystem } from "../core/filesystem";
import { fileURLToPath } from "url";

const TEMPLATES = [
  { name: "Express API", value: "ExpressAPI" },
  { name: "Express View (EJS/Pug)", value: "ExpressView" },
  { name: "File Manager", value: "FileManager" },
  { name: "Telegram Bot", value: "TelegramBot" },
  { name: "GraphQL API", value: "GraphQLApi" },
  { name: "CLI Tool", value: "CLITool" },
  { name: "Full App (React + Express)", value: "FullApp" },
  { name: "MicroService", value: "MicroService" },
  { name: "WebSocket Server", value: "WebsocketServer" },
  { name: "Data Scraper", value: "DataScraper" },
];

export async function createProject(projectName: string) {
  try {
    Logger.info(`Creating project: ${projectName}`);

    const answers = await inquirer.prompt([
      {
        type: "list",
        name: "template",
        message: "Select a project template:",
        choices: TEMPLATES.map((t) => ({ name: t.name, value: t.value })),
      },
      {
        type: "input",
        name: "author",
        message: "Author name:",
        default: "Your Name",
      },
      {
        type: "input",
        name: "description",
        message: "Project description:",
        default: `A ${projectName} project created with my-cli`,
      },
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
      {
        type: "confirm",
        name: "overwrite",
        message: "Overwrite if folder exists?",
        default: false,
      },
    ]);

    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);

    const templatePath = path.join(__dirname, "../templates", answers.template);
    const projectPath = path.join(process.cwd(), projectName);

    if (!answers.overwrite) {
      const exists = await FileSystem.pathExists(projectPath);
      if (exists) {
        Logger.error(`Folder "${projectName}" already exists!`);
        return;
      }
    }

    const spinner = Logger.startSpinner(
      `Creating project from template: ${answers.template}...`,
    );
    try {
      await FileSystem.copyTemplate(templatePath, projectPath);
      Logger.stopSpinner(spinner, true, "Project structure created!");
    } catch (error: any) {
      Logger.stopSpinner(spinner, false, error.message);
      return;
    }

    const replacements = {
      projectName,
      author: answers.author,
      description: answers.description,
      year: new Date().getFullYear().toString(),
    };

    await FileSystem.replaceInFiles(projectPath, replacements);

    if (answers.install) {
      const installSpinner = Logger.startSpinner(
        "Installing dependencies...",
      );
      try {
        await execa("npm", ["install"], {
          cwd: projectPath,
          stdio: "pipe",
        });
        Logger.stopSpinner(installSpinner, true, "Dependencies installed!");
      } catch (error) {
        Logger.stopSpinner(
          installSpinner,
          false,
          "Failed to install dependencies",
        );
        Logger.warn("You can install later with: npm install");
      }
    }

    if (answers.git) {
      const gitSpinner = Logger.startSpinner("Initializing Git...");
      try {
        await execa("git", ["init"], { cwd: projectPath });
        await execa("git", ["add", "."], { cwd: projectPath });
        await execa("git", ["commit", "-m", "Initial commit"], {
          cwd: projectPath,
        });
        Logger.stopSpinner(gitSpinner, true, "Git initialized!");
      } catch (error) {
        Logger.stopSpinner(gitSpinner, false, "Failed to initialize Git");
        Logger.warn("You can initialize later with: git init");
      }
    }

    console.log(`
${Logger.success(`Project ${projectName} created successfully!`)}

${Logger.info("Next steps:")}
  cd ${projectName}
  npm run dev

${Logger.info("Template:")} ${answers.template}
${Logger.info("Author:")} ${answers.author}
`);
  } catch (error: any) {
    Logger.error(`Failed to create project: ${error.message}`);
  }
}
