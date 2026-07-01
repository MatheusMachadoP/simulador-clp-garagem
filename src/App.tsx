import { PLCProvider } from './context/PLCContext';
import { useExecutionCycle } from './hooks/useExecutionCycle';
import { MenuBar } from './components/MenuBar/MenuBar';
import { ControlPanel } from './components/ControlPanel/ControlPanel';
import { CodeEditor } from './components/CodeEditor/CodeEditor';
import DoorScene from './components/DoorScene/DoorScene';
import { ProgramMonitor } from './components/ProgramMonitor/ProgramMonitor';
import './App.css';

function SimulatorCore() {
  useExecutionCycle();
  return (
    <div className="app">
      <MenuBar />
      <ControlPanel />
      <div className="workspace">
        <div className="panel-left">
          <CodeEditor />
        </div>
        <div className="panel-center">
          <DoorScene />
        </div>
        <div className="panel-right">
          <ProgramMonitor />
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <PLCProvider>
      <SimulatorCore />
    </PLCProvider>
  );
}
