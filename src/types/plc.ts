// ============================================================
// Tipos principais do Simulador CLP — IEC 61131-3
// ============================================================

// Modos de operação
export type ExecutionMode = 'PROGRAM' | 'STOP' | 'RUN';

// Tipos de timer
export type TimerType = 'TON' | 'TOF';

// Tipos de contador
export type CounterType = 'CTU' | 'CTD';

// Variável de timer
export interface TimerVariable {
  type: 'TIMER';
  timerType: TimerType;
  accumulated: number;   // em ms
  preset: number;        // em ms (base 100ms = 1 unidade)
  done: boolean;
  enabled: boolean;
  startTime: number | null;
}

// Variável de contador
export interface CounterVariable {
  type: 'COUNTER';
  counterType: CounterType;
  accumulated: number;
  preset: number;
  done: boolean;
  previousEnable: boolean;
}

// Memória booleana interna
export interface MemoryBit {
  type: 'MEMORY';
  value: boolean;
}

export type MemoryVariable = TimerVariable | CounterVariable | MemoryBit;

// Estado completo do PLC
export interface PLCState {
  mode: ExecutionMode;
  programText: string;
  // Entradas digitais: I0.0 a I1.7 (16 entradas)
  inputs: Record<string, boolean>;
  // Saídas digitais: Q0.0 a Q1.7 (16 saídas)
  outputs: Record<string, boolean>;
  // Memórias booleanas internas: M1 a M32
  memory: Record<string, boolean>;
  // Timers: T1 a T32
  timers: Record<string, TimerVariable>;
  // Contadores: C1 a C32
  counters: Record<string, CounterVariable>;
  // Acumulador lógico atual
  accumulator: boolean;
  // Estatísticas
  scanCount: number;
  lastError: string | null;
}

// Instrução IL parseada
export interface ILInstruction {
  lineNumber: number;
  operator: string;
  operand: string;
  raw: string;
}

// ---- Helpers de criação de estado inicial ----

export function createInitialInputs(): Record<string, boolean> {
  const inputs: Record<string, boolean> = {};
  for (let byte = 0; byte <= 1; byte++) {
    for (let bit = 0; bit <= 7; bit++) {
      inputs[`I${byte}.${bit}`] = false;
    }
  }
  return inputs;
}

export function createInitialOutputs(): Record<string, boolean> {
  const outputs: Record<string, boolean> = {};
  for (let byte = 0; byte <= 1; byte++) {
    for (let bit = 0; bit <= 7; bit++) {
      outputs[`Q${byte}.${bit}`] = false;
    }
  }
  return outputs;
}

export function createInitialMemory(): Record<string, boolean> {
  const memory: Record<string, boolean> = {};
  for (let i = 1; i <= 32; i++) {
    memory[`M${i}`] = false;
  }
  return memory;
}

export function createInitialTimers(): Record<string, TimerVariable> {
  const timers: Record<string, TimerVariable> = {};
  for (let i = 1; i <= 32; i++) {
    timers[`T${i}`] = {
      type: 'TIMER',
      timerType: 'TON',
      accumulated: 0,
      preset: 0,
      done: false,
      enabled: false,
      startTime: null,
    };
  }
  return timers;
}

export function createInitialCounters(): Record<string, CounterVariable> {
  const counters: Record<string, CounterVariable> = {};
  for (let i = 1; i <= 32; i++) {
    counters[`C${i}`] = {
      type: 'COUNTER',
      counterType: 'CTU',
      accumulated: 0,
      preset: 0,
      done: false,
      previousEnable: false,
    };
  }
  return counters;
}

export function createInitialPLCState(): PLCState {
  return {
    mode: 'PROGRAM',
    programText: '',
    inputs: createInitialInputs(),
    outputs: createInitialOutputs(),
    memory: createInitialMemory(),
    timers: createInitialTimers(),
    counters: createInitialCounters(),
    accumulator: false,
    scanCount: 0,
    lastError: null,
  };
}
