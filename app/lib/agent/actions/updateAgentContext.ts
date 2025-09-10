
import { webcontainer } from '../../webcontainer/webcontainer';
import { getFeaturePaths } from './common';

// A simple parser for the plan.md file. In a real implementation, this would be more robust.
async function parsePlanForTech(planPath: string): Promise<Record<string, string>> {
  try {
    const content = await webcontainer.fs.readFile(planPath, 'utf-8');
    const lines = content.split('\n');
    const tech: Record<string, string> = {};

    const patterns: Record<string, RegExp> = {
      language: /^\*\*Language\/Version\*\*:\s*(.*)$/,
      dependencies: /^\*\*Primary Dependencies\*\*:\s*(.*)$/,
      testing: /^\*\*Testing\*\*:\s*(.*)$/,
      storage: /^\*\*Storage\*\*:\s*(.*)$/,
    };

    for (const line of lines) {
      for (const key in patterns) {
        const match = line.match(patterns[key]);
        if (match && !match[1].includes('NEEDS CLARIFICATION')) {
          tech[key] = match[1].trim();
        }
      }
    }
    return tech;
  } catch (e) {
    console.error(`Could not read or parse plan file at ${planPath}`, e);
    return {};
  }
}

// Represents and manages an agent context file (e.g., GEMINI.md)
class AgentContextFile {
  private content = '';
  private manualAdditions = '';

  constructor(private filePath: string) {}

  async load(): Promise<void> {
    try {
      this.content = await webcontainer.fs.readFile(this.filePath, 'utf-8');
      this.extractManualAdditions();
    } catch (e) {
      console.log(`Context file ${this.filePath} not found. Will create a new one.`);
      // In a full implementation, we would load from 'templates/agent-file-template.md'
      this.content = `# Agent Context for ${this.filePath}\n\n## Active Technologies\n\n## Recent Changes\n\n<!-- MANUAL ADDITIONS START -->\n<!-- MANUAL ADDITIONS END -->\n`;
    }
  }

  private extractManualAdditions(): void {
    const match = this.content.match(/<!-- MANUAL ADDITIONS START -->([\s\S]*)<!-- MANUAL ADDITIONS END -->/);
    if (match) {
      this.manualAdditions = match[1] || '';
    }
  }

  updateTechnologies(tech: Record<string, string>, branchName: string): void {
    const newTechLine = `${tech.language || ''} + ${tech.dependencies || ''}`;
    if (this.content.includes(newTechLine)) return; // Already up-to-date

    this.content = this.content.replace(
      /## Active Technologies\n/,
      `## Active Technologies\n- ${newTechLine} (${branchName})\n`
    );
  }

  updateRecentChanges(change: string): void {
    const lines = this.content.split('\n');
    const recentChangesIndex = lines.findIndex(line => line.startsWith('## Recent Changes'));
    if (recentChangesIndex === -1) return;

    // Add the new change and keep the last 3
    const existingChanges = lines.slice(recentChangesIndex + 1).filter(line => line.startsWith('-'));
    const newChanges = [change, ...existingChanges].slice(0, 3);

    // Rebuild the content
    const prefix = lines.slice(0, recentChangesIndex + 1).join('\n');
    const suffix = lines.slice(recentChangesIndex + 1 + existingChanges.length).join('\n');
    this.content = `${prefix}\n${newChanges.join('\n')}${suffix}`;
  }

  async save(): Promise<void> {
    // Restore manual additions before saving
    this.content = this.content.replace(
        /<!-- MANUAL ADDITIONS START -->([\s\S]*)<!-- MANUAL ADDITIONS END -->/,
        `<!-- MANUAL ADDITIONS START -->${this.manualAdditions}<!-- MANUAL ADDITIONS END -->`
    );
    await webcontainer.fs.writeFile(this.filePath, this.content);
  }
}

/**
 * Updates agent context files (e.g., GEMINI.md) based on the current feature's plan.md.
 */
export async function updateAgentContext(): Promise<void> {
  const paths = await getFeaturePaths();
  const tech = await parsePlanForTech(paths.implPlan);

  if (Object.keys(tech).length === 0) {
    console.warn('No new technology information found in plan.md. Skipping context update.');
    return;
  }

  const contextFilesToUpdate = ['/GEMINI.md']; // In the future, this could be configurable

  for (const filePath of contextFilesToUpdate) {
    const contextFile = new AgentContextFile(filePath);
    await contextFile.load();

    contextFile.updateTechnologies(tech, paths.currentBranch);

    const changeDescription = `- ${paths.currentBranch}: Added ${tech.language || ''} + ${tech.dependencies || ''}`;
    contextFile.updateRecentChanges(changeDescription);

    await contextFile.save();
    console.log(`Successfully updated ${filePath}`);
  }
}
