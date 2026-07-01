import { useCallback } from 'react';
import { usePLC } from '../../context/PLCContext';
import { FileIOService } from '../../services/fileIO';
import styles from './CodeEditor.module.css';

export function CodeEditor() {
  const { state, dispatch } = usePLC();
  const isEditable = state.mode === 'PROGRAM';

  const handleChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      // Força uppercase conforme padrão PLC
      dispatch({ type: 'SET_PROGRAM', text: e.target.value.toUpperCase() });
    },
    [dispatch]
  );

  const handleSave = () => {
    FileIOService.save(state.programText);
  };

  const handleLoad = async () => {
    try {
      const text = await FileIOService.load();
      dispatch({ type: 'SET_PROGRAM', text: text.toUpperCase() });
    } catch {
      // usuário cancelou
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.title}>Editor de Programa IL</span>
        <div className={styles.buttons}>
          <button onClick={handleLoad} title="Carregar arquivo .il">
            📂 Carregar
          </button>
          <button onClick={handleSave} title="Salvar programa">
            💾 Salvar
          </button>
        </div>
      </div>

      <textarea
        className={styles.editor}
        value={state.programText}
        onChange={handleChange}
        disabled={!isEditable}
        spellCheck={false}
        placeholder={
          isEditable
            ? '// Digite seu programa IL aqui\n// Exemplo:\nLD I0.0\nAND I0.1\nOUT Q0.0'
            : '(Coloque o modo em PROGRAM para editar)'
        }
      />

      {state.lastError && (
        <div className={styles.error}>⚠️ {state.lastError}</div>
      )}

      <div className={styles.footer}>
        Ciclos executados: {state.scanCount}
        {!isEditable && <span className={styles.locked}> 🔒 Somente leitura</span>}
      </div>
    </div>
  );
}
