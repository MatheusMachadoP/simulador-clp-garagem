// ============================================================
// useExecutionCycle — hook que dispara o ciclo de 100ms
// Também atualiza fins de curso automaticamente baseado na
// posição física da porta (simulada no DoorScene)
// ============================================================

import { useEffect, useRef } from 'react';
import { usePLC } from '../context/PLCContext';
import { SCAN_CYCLE_MS } from '../services/scanCycle';

export function useExecutionCycle() {
  const { state, dispatch } = usePLC();
  const stateRef = useRef(state);

  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  useEffect(() => {
    if (state.mode !== 'RUN') return;

    const interval = setInterval(() => {
      if (stateRef.current.mode === 'RUN') {
        dispatch({ type: 'EXECUTE_CYCLE' });
      }
    }, SCAN_CYCLE_MS);

    return () => clearInterval(interval);
  }, [state.mode, dispatch]);
}
