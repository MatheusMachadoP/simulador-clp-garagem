import { useState } from 'react';
import { usePLC } from '../../context/PLCContext';
import styles from './DataTable.module.css';

type Tab = 'IO' | 'MEMORY' | 'TIMERS' | 'COUNTERS';

export function DataTable() {
  const { state } = usePLC();
  const [tab, setTab] = useState<Tab>('IO');

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <span className={styles.title}>Data Table</span>
        <div className={styles.tabs}>
          {(['IO', 'MEMORY', 'TIMERS', 'COUNTERS'] as Tab[]).map((t) => (
            <button
              key={t}
              className={`${styles.tab} ${tab === t ? styles.activeTab : ''}`}
              onClick={() => setTab(t)}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.tableWrapper}>
        {tab === 'IO' && (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Endereço</th>
                <th>Tipo</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(state.inputs).map(([addr, val]) => (
                <tr key={addr}>
                  <td className={styles.address}>{addr}</td>
                  <td className={styles.typeIn}>Entrada</td>
                  <td className={val ? styles.valTrue : styles.valFalse}>{val ? '1' : '0'}</td>
                </tr>
              ))}
              {Object.entries(state.outputs).map(([addr, val]) => (
                <tr key={addr}>
                  <td className={styles.address}>{addr}</td>
                  <td className={styles.typeOut}>Saída</td>
                  <td className={val ? styles.valTrue : styles.valFalse}>{val ? '1' : '0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'MEMORY' && (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Endereço</th>
                <th>Valor</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(state.memory).map(([addr, val]) => (
                <tr key={addr}>
                  <td className={styles.address}>{addr}</td>
                  <td className={val ? styles.valTrue : styles.valFalse}>{val ? '1' : '0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'TIMERS' && (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Timer</th>
                <th>Tipo</th>
                <th>Acum (ms)</th>
                <th>Preset (ms)</th>
                <th>Done</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(state.timers).map(([addr, t]) => (
                <tr key={addr} className={t.done ? styles.rowActive : ''}>
                  <td className={styles.address}>{addr}</td>
                  <td>{t.timerType}</td>
                  <td>{t.accumulated}</td>
                  <td>{t.preset}</td>
                  <td className={t.done ? styles.valTrue : styles.valFalse}>{t.done ? '1' : '0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}

        {tab === 'COUNTERS' && (
          <table className={styles.table}>
            <thead>
              <tr>
                <th>Contador</th>
                <th>Tipo</th>
                <th>Acumulado</th>
                <th>Preset</th>
                <th>Done</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(state.counters).map(([addr, c]) => (
                <tr key={addr} className={c.done ? styles.rowActive : ''}>
                  <td className={styles.address}>{addr}</td>
                  <td>{c.counterType}</td>
                  <td>{c.accumulated}</td>
                  <td>{c.preset}</td>
                  <td className={c.done ? styles.valTrue : styles.valFalse}>{c.done ? '1' : '0'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
