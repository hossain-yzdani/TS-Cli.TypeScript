import fs from 'fs-extra';
import * as path from 'path';
import { Logger } from './logger';

export class FileSystem {
  static async createProject(projectPath: string, projectName: string) {
    try {
      await fs.ensureDir(projectPath);

      const packageJson = {
        name: projectName,
        version: '1.0.0',
        description: `Project created with NodeCLI`,
        main: 'index.js',
        scripts: {
          dev: 'node index.js',
          start: 'node index.js'
        },
        dependencies: {},
        devDependencies: {}
      };

      await fs.writeFile(
        path.join(projectPath, 'package.json'),
        JSON.stringify(packageJson, null, 2)
      );

      await fs.writeFile(
        path.join(projectPath, 'index.js'),
        `console.log('Hello from ${projectName}! 🚀');\n`
      );

      await fs.writeFile(
        path.join(projectPath, 'README.md'),
        `# ${projectName}\n\nCreated with my-cli\n`
      );

      await fs.writeFile(
        path.join(projectPath, '.gitignore'),
        `/node_modules\n/dist\n.env\n.DS_Store\n`
      );

      Logger.success(`Project structure created!`);
    } catch (error: any) {
      Logger.error(`Failed to create project: ${error.message}`);
      throw error;
    }
  }
}