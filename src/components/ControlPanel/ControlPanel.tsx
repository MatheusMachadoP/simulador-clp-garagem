import { usePLC } from '../../context/PLCContext';
import type { ExecutionMode } from '../../types/plc';
import styles from './ControlPanel.module.css';

export function ControlPanel() {
  const { state, dispatch } = usePLC();

  const setMode = (mode: ExecutionMode) => dispatch({ type: 'SET_MODE', mode });

  return (
    <div className={styles.panel}>
      <span className={styles.label}>Modo:</span>

      <button
        className={`${styles.btn} ${state.mode === 'PROGRAM' ? styles.active : ''}`}
        onClick={() => setMode('PROGRAM')}
        title="Modo edição — edite o programa IL"
      >
        ✏️ PROGRAM
      </button>

      <button
        className={`${styles.btn} ${state.mode === 'STOP' ? styles.activeStop : ''}`}
        onClick={() => setMode('STOP')}
        title="Para execução e zera saídas"
      >
        ⏹ STOP
      </button>

      <button
        className={`${styles.btn} ${state.mode === 'RUN' ? styles.activeRun : ''}`}
        onClick={() => setMode('RUN')}
        title="Executa ciclo de varredura continuamente"
      >
        ▶ RUN
      </button>

      <div className={styles.status}>
        <span
          className={styles.indicator}
          style={{
            background:
              state.mode === 'RUN'
                ? '#a6e3a1'
                : state.mode === 'STOP'
                ? '#f38ba8'
                : '#fab387',
          }}
        />
        {state.mode}
      </div>

      {state.mode !== 'RUN' && (
        <span className={styles.hint}>
          {state.mode === 'PROGRAM'
            ? '✏️ Edite o programa → clique ▶ RUN para simular'
            : '▶ Clique RUN e depois pressione os botões no painel'}
        </span>
      )}

      {state.mode === 'RUN' && (
        <span className={styles.hintRun}>
          ✅ Rodando — clique nos botões do painel da garagem
        </span>
      )}

      <span className={styles.cycles}>
        Ciclos: {state.scanCount}
      </span>
    </div>
  );
}
