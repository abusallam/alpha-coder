
import { runCommand } from '../../webcontainer/helpers';

/**
 * Gets the current git branch name.
 */
export async function getCurrentBranch(): Promise<string> {
  return await runCommand('git', ['rev-parse', '--abbrev-ref', 'HEAD']);
}

/**
 * Checks if the current branch is a valid feature branch (e.g., starts with 001-).
 * @param branchName The name of the branch to check.
 */
export function isFeatureBranch(branchName: string): boolean {
  return /^\d{3}-/.test(branchName);
}

/**
 * Defines the standard paths for all artifacts related to a feature.
 */
export interface FeaturePaths {
  repoRoot: string;
  currentBranch: string;
  featureDir: string;
  featureSpec: string;
  implPlan: string;
  tasks: string;
  research: string;
  dataModel: string;
  quickstart: string;
  contractsDir: string;
}

/**
 * Gets all standard paths for the current feature, based on the current git branch.
 * @returns A FeaturePaths object.
 */
export async function getFeaturePaths(): Promise<FeaturePaths> {
  const repoRoot = ''; // In WebContainer, the root is always '/'
  const currentBranch = await getCurrentBranch();

  if (!isFeatureBranch(currentBranch)) {
    throw new Error(`Not on a feature branch. Current branch is: ${currentBranch}`);
  }

  const featureDir = `/specs/${currentBranch}`;

  return {
    repoRoot,
    currentBranch,
    featureDir,
    featureSpec: `${featureDir}/spec.md`,
    implPlan: `${featureDir}/plan.md`,
    tasks: `${featureDir}/tasks.md`,
    research: `${featureDir}/research.md`,
    dataModel: `${featureDir}/data-model.md`,
    quickstart: `${featureDir}/quickstart.md`,
    contractsDir: `${featureDir}/contracts`,
  };
}
