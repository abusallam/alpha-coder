
/**
 * Defines the possible states a task can be in.
 */
export type TaskStatus = 'pending' | 'running' | 'completed' | 'failed';

/**
 * Defines the type of task, which determines which toolkit the agent will use.
 */
export type TaskType = 'local' | 'global';

/**
 * Represents a single task for the agent to execute.
 */
export interface Task {
  id: string;
  type: TaskType;
  status: TaskStatus;
  prompt: string;
  result?: any; // The output or result of the task
  error?: string; // Any error message if the task failed
  createdAt: number;
}
