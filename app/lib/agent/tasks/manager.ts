
import type { Task, TaskStatus } from './models';
import { v4 as uuidv4 } from 'uuid';
import { createNewFeature } from '../actions/createNewFeature';
import { setupPlan } from '../actions/setupPlan';
import { updateAgentContext } from '../actions/updateAgentContext';
import { GlobalToolkit } from '../toolkits/globalToolkit';
import { DatabaseToolkit } from '../toolkits/databaseToolkit';

/**
 * Manages the queue and execution of agent tasks.
 * This is the core of the background processing and multitasking capability.
 */
class TaskManager {
  private taskQueue: Task[] = [];
  private activeTask: Task | null = null;

  constructor() {
    // In the future, we could load pending tasks from persistent storage here.
  }

  /**
   * Adds a new task to the queue.
   * @param prompt The user's prompt for the task.
   * @param type The type of task ('local' or 'global').n   * @returns The newly created task.
   */
  public addTask(prompt: string, type: 'local' | 'global'): Task {
    const newTask: Task = {
      id: uuidv4(),
      type,
      prompt,
      status: 'pending',
      createdAt: Date.now(),
    };
    this.taskQueue.push(newTask);
    console.log(`Task added to queue: ${newTask.id}`);
    this.processQueue(); // Attempt to process the queue immediately
    return newTask;
  }

  /**
   * Processes the next task in the queue if no other task is active.
   */
  private async processQueue(): Promise<void> {
    if (this.activeTask || this.taskQueue.length === 0) {
      return; // A task is already running or queue is empty
    }

    this.activeTask = this.taskQueue.shift()!;
    this.activeTask.status = 'running';
    console.log(`Processing task: ${this.activeTask.id}`);

    try {
      // This is the main execution router.
      this.activeTask.result = await this.executeTask(this.activeTask);
      this.activeTask.status = 'completed';
      console.log(`Task completed: ${this.activeTask.id}`);

    } catch (error: any) {
      this.activeTask.status = 'failed';
      this.activeTask.error = error.message;
      console.error(`Task failed: ${this.activeTask.id}`, error);
    }

    // In a real implementation, we would notify the UI of the status change here.

    this.activeTask = null;
    this.processQueue(); // Process the next item
  }

  /**
   * Executes a task based on its prompt.
   * @param task The task to execute.
   */
  private async executeTask(task: Task): Promise<any> {
    if (task.type === 'local') {
      return this.executeLocalTask(task);
    } else {
      return this.executeGlobalTask(task);
    }
  }

  /**
   * Executes a local, code-related task.
   * @param task The task to execute.
   */
  private async executeLocalTask(task: Task): Promise<any> {
    const [command, ...args] = task.prompt.split(': ');
    const prompt = args.join(': ');

    switch (command) {
      case 'SPECIFY':
        return await createNewFeature(prompt);
      case 'PLAN':
        await setupPlan();
        return await updateAgentContext();
      case 'IMPLEMENT':
        console.log('Implementation logic to be added...');
        await new Promise(resolve => setTimeout(resolve, 1000));
        return 'Implementation complete.';
      case 'DB_QUERY':
        return await DatabaseToolkit.runSqlQuery(prompt);
      case 'DB_SCHEMA':
        return await DatabaseToolkit.getSchema();
      default:
        throw new Error(`Unknown local command: ${command}`);
    }
  }

  /**
   * Executes a global, non-code-related task.
   * @param task The task to execute.
   */
  private async executeGlobalTask(task: Task): Promise<any> {
    // Here we would have a more sophisticated way to parse the prompt
    // and determine which global tool to use.
    if (task.prompt.toLowerCase().startsWith('search for')) {
      const query = task.prompt.substring('search for'.length).trim();
      return await GlobalToolkit.googleSearch(query);
    } else if (task.prompt.toLowerCase().startsWith('create a note')) {
      const content = task.prompt.substring('create a note'.length).trim();
      return await GlobalToolkit.createNote(content);
    } else {
      return await GlobalToolkit.googleSearch(task.prompt); // Default to search
    }
  }

  /**
   * Gets the current list of tasks.
   */
  public getTasks(): Task[] {
    return [this.activeTask, ...this.taskQueue].filter(Boolean) as Task[];
  }
}

// Export a singleton instance of the TaskManager.
export const taskManager = new TaskManager();
