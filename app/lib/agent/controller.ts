
import { taskManager } from './tasks/manager';

// The AgentController no longer manages state directly. It delegates tasks to the TaskManager.

/**
 * The AgentController is the central orchestration layer.
 * It translates user commands into tasks and adds them to the TaskManager.
 */
export const AgentController = {
  /**
   * Handles the initial feature specification command.
   * @param featureDescription The user's description of the feature.
   */
  handleSpecifyCommand(featureDescription: string): void {
    const prompt = `SPECIFY: ${featureDescription}`;
    taskManager.addTask(prompt, 'local');
  },

  /**
   * Handles the technical planning command.
   */
  handlePlanCommand(): void {
    const prompt = `PLAN: Generate a technical plan for the current feature.`;
    taskManager.addTask(prompt, 'local');
  },

  /**
   * Placeholder for the implementation command.
   */
  handleImplementCommand(): void {
    const prompt = `IMPLEMENT: Execute the current implementation plan.`;
    taskManager.addTask(prompt, 'local');
  },

  /**
   * Handles a global, non-code-related command.
   * @param prompt The user's general query.
   */
  handleGlobalCommand(prompt: string): void {
    taskManager.addTask(prompt, 'global');
  },
};
