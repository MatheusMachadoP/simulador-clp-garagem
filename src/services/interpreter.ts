// ============================================================
// Interpretador IL — Instruction List (IEC 61131-3)
// Instruções: LD, LDN, ST, STN, AND, ANDN, OR, ORN,
//             TON, TOF, CTU, CTD
// ============================================================

import type { PLCState, ILInstruction } from '../types/plc';

export class Interpreter {
  // ---- Parser ----
  static parseProgram(text: string): ILInstruction[] {
    const lines = text.split('\n');
    const instructions: ILInstruction[] = [];

    for (let i = 0; i < lines.length; i++) {
      const raw = lines[i];
      // Remove comentários (tudo após //) e trim
      const clean = raw.replace(/\/\/.*$/, '').trim().toUpperCase();
      if (!clean) continue;

      const parts = clean.split(/\s+/);
      const operator = parts[0];
      const operand = parts[1] ?? '';

      instructions.push({ lineNumber: i + 1, operator, operand, raw });
    }

    return instructions;
  }

  // ---- Executor principal ----
  static executeProgram(state: PLCState): PLCState {
    const instructions = Interpreter.parseProgram(state.programText);
    if (instructions.length === 0) return state;

    // Cópias mutáveis para o ciclo
    const outputs = { ...state.outputs };
    const memory = { ...state.memory };
    const timers = { ...state.timers };
    const counters = { ...state.counters };

    let acc = false;
    let lastError: string | null = null;

    for (const instr of instructions) {
      const { operator, operand, lineNumber } = instr;

      try {
        switch (operator) {
          // ---- LD / LDN ----
          case 'LD':
            acc = Interpreter.readOperand(operand, state.inputs, outputs, memory, timers, counters);
            break;
          case 'LDN':
            acc = !Interpreter.readOperand(operand, state.inputs, outputs, memory, timers, counters);
            break;

          // ---- ST / STN ----
          case 'ST':
          case 'OUT':
            Interpreter.writeOperand(operand, acc, outputs, memory);
            break;
          case 'STN':
            Interpreter.writeOperand(operand, !acc, outputs, memory);
            break;

          // ---- AND / ANDN ----
          case 'AND':
            acc = acc && Interpreter.readOperand(operand, state.inputs, outputs, memory, timers, counters);
            break;
          case 'ANDN':
            acc = acc && !Interpreter.readOperand(operand, state.inputs, outputs, memory, timers, counters);
            break;

          // ---- OR / ORN ----
          case 'OR':
            acc = acc || Interpreter.readOperand(operand, state.inputs, outputs, memory, timers, counters);
            break;
          case 'ORN':
            acc = acc || !Interpreter.readOperand(operand, state.inputs, outputs, memory, timers, counters);
            break;

          // ---- NOT ----
          case 'NOT':
            acc = !acc;
            break;

          // ---- SET / RESET ----
          case 'SET':
          case 'S':
            if (acc) Interpreter.writeOperand(operand, true, outputs, memory);
            break;
          case 'RESET':
          case 'R':
            if (acc) Interpreter.writeOperand(operand, false, outputs, memory);
            break;

          // ---- TON ----
          // Sintaxe: LD <coil>  /  TON T1,50  (50 unidades × 100ms = 5s)
          case 'TON': {
            const [timerName, presetStr] = operand.split(',');
            const preset = parseInt(presetStr ?? '0', 10) * 100; // converte para ms
            const timer = timers[timerName];
            if (!timer) { lastError = `Timer ${timerName} não encontrado`; break; }

            const t: import('../types/plc').TimerVariable = { ...timer, timerType: 'TON' as const, preset, enabled: acc };

            if (acc) {
              if (t.startTime === null) t.startTime = Date.now();
              t.accumulated = Date.now() - t.startTime;
              t.done = t.accumulated >= preset;
            } else {
              // Quando desligado: reseta
              t.startTime = null;
              t.accumulated = 0;
              t.done = false;
            }

            timers[timerName] = t;
            acc = t.done; // atualiza acumulador com o done bit
            break;
          }

          // ---- TOF ----
          // done=true enquanto habilitado; mantém true por preset após desligar
          case 'TOF': {
            const [timerName, presetStr] = operand.split(',');
            const preset = parseInt(presetStr ?? '0', 10) * 100;
            const timer = timers[timerName];
            if (!timer) { lastError = `Timer ${timerName} não encontrado`; break; }

            const t: import('../types/plc').TimerVariable = { ...timer, timerType: 'TOF' as const, preset, enabled: acc };

            if (acc) {
              // Habilitado: done=true, reseta contagem
              t.done = true;
              t.startTime = null;
              t.accumulated = 0;
            } else {
              // Desabilitado: inicia contagem para desligar
              if (t.startTime === null && t.done) t.startTime = Date.now();
              if (t.startTime !== null) {
                t.accumulated = Date.now() - t.startTime;
                if (t.accumulated >= preset) {
                  t.done = false;
                  t.startTime = null;
                  t.accumulated = 0;
                }
              }
            }

            timers[timerName] = t;
            acc = t.done;
            break;
          }

          // ---- CTU ----
          // Conta na borda de subida; done quando accumulated >= preset
          case 'CTU': {
            const [counterName, presetStr] = operand.split(',');
            const preset = parseInt(presetStr ?? '0', 10);
            const counter = counters[counterName];
            if (!counter) { lastError = `Contador ${counterName} não encontrado`; break; }

            const c = { ...counter, counterType: 'CTU' as const, preset };

            const risingEdge = !c.previousEnable && acc;
            if (risingEdge && c.accumulated < preset) {
              c.accumulated++;
            }
            c.done = c.accumulated >= preset;
            c.previousEnable = acc;

            counters[counterName] = c;
            acc = c.done;
            break;
          }

          // ---- CTD ----
          // Conta na borda de subida; done quando accumulated <= 0
          case 'CTD': {
            const [counterName, presetStr] = operand.split(',');
            const preset = parseInt(presetStr ?? '0', 10);
            const counter = counters[counterName];
            if (!counter) { lastError = `Contador ${counterName} não encontrado`; break; }

            const c = { ...counter, counterType: 'CTD' as const, preset };

            const risingEdge = !c.previousEnable && acc;
            if (risingEdge) {
              // Inicializa com preset se for a primeira vez
              if (c.accumulated === 0 && !c.done) c.accumulated = preset;
              if (c.accumulated > 0) c.accumulated--;
            }
            c.done = c.accumulated <= 0;
            c.previousEnable = acc;

            counters[counterName] = c;
            acc = c.done;
            break;
          }

          // ---- RST — reset de timer ou contador ----
          case 'RST': {
            if (acc) {
              if (timers[operand]) {
                timers[operand] = { ...timers[operand], accumulated: 0, done: false, startTime: null, enabled: false };
              } else if (counters[operand]) {
                counters[operand] = { ...counters[operand], accumulated: 0, done: false, previousEnable: false };
              }
            }
            break;
          }

          default:
            lastError = `Linha ${lineNumber}: Instrução desconhecida '${operator}'`;
        }
      } catch (e) {
        lastError = `Linha ${lineNumber}: ${(e as Error).message}`;
        break;
      }
    }

    return {
      ...state,
      outputs,
      memory,
      timers,
      counters,
      accumulator: acc,
      lastError,
    };
  }

  // ---- Helpers internos ----

  private static readOperand(
    operand: string,
    inputs: Record<string, boolean>,
    outputs: Record<string, boolean>,
    memory: Record<string, boolean>,
    timers: Record<string, import('../types/plc').TimerVariable>,
    counters: Record<string, import('../types/plc').CounterVariable>
  ): boolean {
    if (operand.startsWith('I')) return inputs[operand] ?? false;
    if (operand.startsWith('Q')) return outputs[operand] ?? false;
    if (operand.startsWith('M')) return memory[operand] ?? false;
    if (operand.startsWith('T')) return timers[operand]?.done ?? false;
    if (operand.startsWith('C')) return counters[operand]?.done ?? false;
    throw new Error(`Operando inválido: '${operand}'`);
  }

  private static writeOperand(
    operand: string,
    value: boolean,
    outputs: Record<string, boolean>,
    memory: Record<string, boolean>
  ): void {
    if (operand.startsWith('Q')) { outputs[operand] = value; return; }
    if (operand.startsWith('M')) { memory[operand] = value; return; }
    throw new Error(`Não é possível escrever em '${operand}'. Apenas Q e M são graváveis.`);
  }
}
