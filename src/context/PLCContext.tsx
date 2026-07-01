// ============================================================
// PLCContext — Estado global do CLP via React Context
// ============================================================

import React, {
  createContext,
  useContext,
  useReducer,
  type ReactNode,
} from 'react';
import {
  createInitialPLCState,
  type PLCState,
  type ExecutionMode,
} from '../types/plc';
import { EXAMPLE_1 } from '../examples';
import { ScanCycleService } from '../services/scanCycle';

// ---- Actions ----
type PLCAction =
  | { type: 'SET_MODE'; mode: ExecutionMode }
  | { type: 'SET_PROGRAM'; text: string }
  | { type: 'TOGGLE_INPUT'; address: string }
  | { type: 'SET_INPUT'; address: string; value: boolean }
  | { type: 'SET_INPUTS_BATCH'; values: Record<string, boolean> }
  | { type: 'EXECUTE_CYCLE' }
  | { type: 'RESET' };

// ---- Reducer ----
function plcReducer(state: PLCState, action: PLCAction): PLCState {
  switch (action.type) {
    case 'SET_MODE':
      if (action.mode === 'STOP' || action.mode === 'PROGRAM') {
        return { ...ScanCycleService.reset(state), mode: action.mode };
      }
      return { ...state, mode: action.mode };

    case 'SET_PROGRAM':
      return { ...state, programText: action.text };

    case 'TOGGLE_INPUT':
      return {
        ...state,
        inputs: {
          ...state.inputs,
          [action.address]: !state.inputs[action.address],
        },
      };

    case 'SET_INPUT':
      return {
        ...state,
        inputs: { ...state.inputs, [action.address]: action.value },
      };

    case 'SET_INPUTS_BATCH':
      return {
        ...state,
        inputs: { ...state.inputs, ...action.values },
      };

    case 'EXECUTE_CYCLE':
      return ScanCycleService.executeCycle(state);

    case 'RESET':
      return { ...createInitialPLCState(), programText: state.programText };

    default:
      return state;
  }
}

// ---- Context ----
interface PLCContextValue {
  state: PLCState;
  dispatch: React.Dispatch<PLCAction>;
}

const PLCContext = createContext<PLCContextValue | null>(null);

// I0.2 = PARAR N.F. (normally closed = starts TRUE)
// I0.4 = LS2-Fechado (door starts fully closed = TRUE)
const defaultState: PLCState = {
  ...createInitialPLCState(),
  programText: EXAMPLE_1,
  mode: 'STOP',
  inputs: { ...createInitialPLCState().inputs, 'I0.2': true, 'I0.4': true },
};

export function PLCProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(plcReducer, defaultState);
  return (
    <PLCContext.Provider value={{ state, dispatch }}>
      {children}
    </PLCContext.Provider>
  );
}

export function usePLC(): PLCContextValue {
  const ctx = useContext(PLCContext);
  if (!ctx) throw new Error('usePLC deve ser usado dentro de PLCProvider');
  return ctx;
}
