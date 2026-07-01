// ============================================================
// Ciclo de Varredura do CLP — 100ms
// ============================================================

import type { PLCState } from '../types/plc';
import { Interpreter } from './interpreter';

export const SCAN_CYCLE_MS = 100;

export class ScanCycleService {
  static executeCycle(state: PLCState): PLCState {
    if (state.mode !== 'RUN') return state;

    // 1. Executa programa IL (lê entradas, processa, atualiza saídas)
    const newState = Interpreter.executeProgram(state);

    // 2. Incrementa contador de ciclos
    return { ...newState, scanCount: newState.scanCount + 1 };
  }

  static reset(state: PLCState): PLCState {
    // Ao parar: zera saídas e reseta entradas para estado inicial
    const clearedOutputs = Object.fromEntries(
      Object.keys(state.outputs).map((k) => [k, false])
    );
    const clearedMemory = Object.fromEntries(
      Object.keys(state.memory).map((k) => [k, false])
    );
    // Inputs: tudo false, exceto N.F. e LS2 que iniciam fechados
    const clearedInputs = Object.fromEntries(
      Object.keys(state.inputs).map((k) => [k, false])
    ) as Record<string, boolean>;
    clearedInputs['I0.2'] = true; // PARAR N.F. — normalmente fechado
    clearedInputs['I0.4'] = true; // LS2 — porta começa fechada

    // Reseta timers
    const clearedTimers = Object.fromEntries(
      Object.entries(state.timers).map(([k, t]) => [
        k,
        { ...t, accumulated: 0, done: false, startTime: null, enabled: false },
      ])
    );

    // Reseta contadores
    const clearedCounters = Object.fromEntries(
      Object.entries(state.counters).map(([k, c]) => [
        k,
        { ...c, accumulated: 0, done: false, previousEnable: false },
      ])
    );

    return {
      ...state,
      inputs: clearedInputs,
      outputs: clearedOutputs,
      memory: clearedMemory,
      timers: clearedTimers,
      counters: clearedCounters,
      accumulator: false,
      scanCount: 0,
      lastError: null,
    };
  }
}
