
import { webcontainer } from '../../webcontainer/webcontainer';
import { getFeaturePaths, type FeaturePaths } from './common';

/**
 * Implements the logic from `setup-plan.sh` in TypeScript.
 * Ensures the feature directory exists and copies the plan template.
 *
 * @returns The FeaturePaths object for the current feature.
 */
export async function setupPlan(): Promise<FeaturePaths> {
  // Get all the standard paths for the current feature branch.
  const paths = await getFeaturePaths();

  // Ensure the feature directory exists.
  await webcontainer.fs.mkdir(paths.featureDir, { recursive: true });

  // Copy the plan template file.
  const templatePath = '/templates/plan-template.md';
  try {
    const templateContent = await webcontainer.fs.readFile(templatePath, 'utf-8');
    await webcontainer.fs.writeFile(paths.implPlan, templateContent);
  } catch (error) {
    console.warn(`Warning: Plan template not found at ${templatePath}. Creating an empty plan file.`);
    await webcontainer.fs.writeFile(paths.implPlan, `# Implementation Plan for ${paths.currentBranch}\n\n`);
  }

  // Return the paths object for the agent to use.
  return paths;
}
