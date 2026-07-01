import { usePLC } from '../../context/PLCContext';
import { FileIOService } from '../../services/fileIO';
import { EXAMPLE_1, EXAMPLE_2, EXAMPLE_3 } from '../../examples';
import styles from './MenuBar.module.css';

export function MenuBar() {
  const { state, dispatch } = usePLC();

  const loadExample = (code: string) => {
    dispatch({ type: 'SET_MODE', mode: 'PROGRAM' });
    dispatch({ type: 'SET_PROGRAM', text: code });
  };

  const handleSave = () => FileIOService.save(state.programText);

  const handleLoad = async () => {
    try {
      const text = await FileIOService.load();
      dispatch({ type: 'SET_MODE', mode: 'PROGRAM' });
      dispatch({ type: 'SET_PROGRAM', text: text.toUpperCase() });
    } catch {/* cancelado */}
  };

  return (
    <div className={styles.menuBar}>
      <span className={styles.logo}>🏭 Simulador CLP — IFTM</span>

      <div className={styles.menuGroup}>
        <div className={styles.menuItem}>
          <button className={styles.menuBtn}>Arquivo ▾</button>
          <div className={styles.dropdown}>
            <button onClick={handleLoad}>📂 Carregar programa</button>
            <button onClick={handleSave}>💾 Salvar programa</button>
            <hr />
            <button onClick={() => { dispatch({ type: 'SET_MODE', mode: 'PROGRAM' }); dispatch({ type: 'SET_PROGRAM', text: '' }); }}>
              🗑️ Novo programa
            </button>
          </div>
        </div>

        <div className={styles.menuItem}>
          <button className={styles.menuBtn}>Exemplos ▾</button>
          <div className={styles.dropdown}>
            <button onClick={() => loadExample(EXAMPLE_1)}>
              1 — Lógica Combinacional com Memórias
            </button>
            <button onClick={() => loadExample(EXAMPLE_2)}>
              2 — Controle com Temporizadores
            </button>
            <button onClick={() => loadExample(EXAMPLE_3)}>
              3 — Controle com Contadores
            </button>
          </div>
        </div>

        <div className={styles.menuItem}>
          <button className={styles.menuBtn}>Ajuda ▾</button>
          <div className={`${styles.dropdown} ${styles.dropdownWide}`}>
            <div className={styles.helpContent}>
              <strong>Instruções IL suportadas:</strong>
              <table className={styles.helpTable}>
                <tbody>
                  <tr><td>LD / LDN</td><td>Carrega operando no acumulador</td></tr>
                  <tr><td>ST / STN</td><td>Armazena acumulador em saída/memória</td></tr>
                  <tr><td>AND / ANDN</td><td>Operação AND lógica</td></tr>
                  <tr><td>OR / ORN</td><td>Operação OR lógica</td></tr>
                  <tr><td>TON</td><td>Timer ON-Delay: TON T1,50 (50×100ms)</td></tr>
                  <tr><td>TOF</td><td>Timer OFF-Delay</td></tr>
                  <tr><td>CTU</td><td>Contador progressivo: CTU C1,10</td></tr>
                  <tr><td>CTD</td><td>Contador regressivo</td></tr>
                  <tr><td>SET / RESET</td><td>Trava saída ligada/desligada</td></tr>
                  <tr><td>RST</td><td>Reseta timer ou contador</td></tr>
                </tbody>
              </table>
              <strong>Endereços:</strong>
              <p>Entradas: I0.0–I1.7 | Saídas: Q0.0–Q1.7<br/>
              Memória: M1–M32 | Timers: T1–T32 | Contadores: C1–C32</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
