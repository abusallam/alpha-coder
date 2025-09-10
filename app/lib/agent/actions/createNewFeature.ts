
import { webcontainer } from '../../webcontainer/webcontainer';
import { runCommand } from '../../webcontainer/helpers';

/**
 * Sanitizes a feature description into a URL-friendly and git-friendly string.
 * @param description The raw feature description.
 * @returns A sanitized string.
 */
function sanitizeDescription(description: string): string {
  return description
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters except spaces and hyphens
    .trim()
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/--+/g, '-'); // Collapse multiple hyphens
}

/**
 * Implements the logic from `create-new-feature.sh` in TypeScript, using the WebContainer API.
 * This function orchestrates the creation of a new feature branch, directory, and spec file.
 *
 * @param featureDescription The natural language description of the feature.
 * @returns An object containing the new branch name and the path to the spec file.
 */
export async function createNewFeature(featureDescription: string): Promise<{ branchName: string; specFilePath: string; featureNum: string }> {
  const specsDir = '/specs';

  // Ensure the specs directory exists
  await webcontainer.fs.mkdir(specsDir, { recursive: true });

  // Find the highest existing feature number
  const entries = await webcontainer.fs.readdir(specsDir);
  let highestNum = 0;
  for (const entry of entries) {
    const match = entry.match(/^(\d+)-/);
    if (match) {
      const num = parseInt(match[1], 10);
      if (num > highestNum) {
        highestNum = num;
      }
    }
  }

  // Generate the next feature number and name
  const nextNum = highestNum + 1;
  const featureNum = nextNum.toString().padStart(3, '0');
  const sanitized = sanitizeDescription(featureDescription);
  const featureName = sanitized.split('-').slice(0, 3).join('-');
  const branchName = `${featureNum}-${featureName}`;

  // Create and switch to the new git branch
  await runCommand('git', ['checkout', '-b', branchName]);

  // Create the feature directory
  const featureDir = `${specsDir}/${branchName}`;
  await webcontainer.fs.mkdir(featureDir, { recursive: true });

  // Copy the spec template
  const templatePath = '/templates/spec-template.md';
  const specFilePath = `${featureDir}/spec.md`;

  try {
    const templateContent = await webcontainer.fs.readFile(templatePath, 'utf-8');
    await webcontainer.fs.writeFile(specFilePath, templateContent);
  } catch (error) {
    console.warn(`Warning: Spec template not found at ${templatePath}. Creating an empty spec file.`);
    await webcontainer.fs.writeFile(specFilePath, `# Specification for ${featureName}\n\n`);
  }

  // Return the results
  return { branchName, specFilePath, featureNum };
}
