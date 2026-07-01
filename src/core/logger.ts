import chalk from "chalk";
import ora from "ora";

export class Logger {
  static info(message: string) {
    console.log(chalk.blue(`ℹ️  ${message}`));
  }

  static success(message: string) {
    console.log(chalk.green(`✅ ${message}`));
  }

  static warn(message: string) {
    console.log(chalk.yellow(`⚠️  ${message}`));
  }

  static error(message: string) {
    console.log(chalk.red(`❌ ${message}`));
  }

  static startSpinner(text: string) {
    const spinner = ora(text).start();
    return spinner;
  }

  static stopSpinner(spinner: any, success: boolean = true, message?: string) {
    if (success) {
      spinner.succeed(message || "Done!");
    } else {
      spinner.fail(message || "Failed!");
    }
  }
}
