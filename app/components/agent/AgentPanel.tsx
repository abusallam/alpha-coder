
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { AgentController } from '~/lib/agent/controller';

// Basic styling for the panel. In a real app, we'd use the project's design system.
const styles = {
  panel: { padding: '1rem', border: '1px solid #333', borderRadius: '8px', backgroundColor: '#1a1a1a', color: 'white' },
  title: { margin: '0 0 1rem 0', fontSize: '1.2rem' },
  input: { width: '100%', padding: '0.5rem', marginBottom: '1rem', backgroundColor: '#2a2a2a', border: '1px solid #444', color: 'white', borderRadius: '4px' },
  button: { padding: '0.5rem 1rem', marginRight: '0.5rem', border: 'none', borderRadius: '4px', cursor: 'pointer' },
  status: { marginTop: '1rem', fontStyle: 'italic', color: '#888' },
};

export function AgentPanel() {
  const [description, setDescription] = useState('');
  const [globalPrompt, setGlobalPrompt] = useState('');
  const [status, setStatus] = useState('IDLE'); // Simplified status for UI

  const handleSpecify = async () => {
    if (!description) {
      alert('Please enter a feature description.');
      return;
    }
    AgentController.handleSpecifyCommand(description);
    toast.info('Specification task added to queue.');
    setDescription('');
  };

  const handlePlan = async () => {
    AgentController.handlePlanCommand();
    toast.info('Planning task added to queue.');
  };

  const handleImplement = async () => {
    AgentController.handleImplementCommand();
    toast.info('Implementation task added to queue.');
  };

  const handleGlobal = async () => {
    if (!globalPrompt) {
      alert('Please enter a global prompt.');
      return;
    }
    AgentController.handleGlobalCommand(globalPrompt);
    toast.info('Global task added to queue.');
    setGlobalPrompt('');
  };

  return (
    <div style={styles.panel}>
      <h3 style={styles.title}>Agent Control Panel</h3>
      <textarea
        style={styles.input}
        rows={4}
        placeholder="Describe the feature you want to build..."
        value={description}
        onChange={(e) => setDescription(e.target.value)}
      />
      <div>
        <button style={styles.button} onClick={handleSpecify}>1. Specify Feature</button>
        <button style={styles.button} onClick={handlePlan}>2. Generate Plan</button>
        <button style={styles.button} onClick={handleImplement}>3. Implement</button>
      </div>
      <div style={styles.status}>
        Agent Status: {status}
      </div>

      <hr style={{ margin: '1.5rem 0', borderColor: '#444' }} />

      <h4 style={{...styles.title, fontSize: '1rem'}}>Global Commands</h4>
      <textarea
        style={styles.input}
        rows={2}
        placeholder="Ask the agent to do something else (e.g., 'Search for React best practices')"
        value={globalPrompt}
        onChange={(e) => setGlobalPrompt(e.target.value)}
      />
      <button style={styles.button} onClick={handleGlobal}>Send Global Task</button>

    </div>
  );
}
