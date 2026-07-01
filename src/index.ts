import { program } from 'commander';
import chalk from 'chalk';
import { Logger } from './core/logger';
import { createProject } from './commands/create';
// import { version } from "../package.json" with { type: "json" };


program
  .version('1.0.0')
  .name("NodeCLI")
  .description("My CLI Tool - Scaffold projects with one command");


program
  .command("test")
  .description("Testing project")
  .action(() => {
    Logger.success("Hello from NodeCLI! 🚀");
  });

program
  .command('create <project-name>')
  .description('Create a new project')
  .action((projectName) => {
    createProject(projectName);
  });

program.parse(process.argv);