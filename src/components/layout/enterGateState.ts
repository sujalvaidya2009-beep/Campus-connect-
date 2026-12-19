import { safeSessionGet, safeSessionSet } from '../../lib/storage';

const GATE_SESSION_KEY = 'cc:gate-seen';

export function hasSeenEnterGate(): boolean {
  return safeSessionGet(GATE_SESSION_KEY) === '1';
}

export function markEnterGateSeen(): void {
  safeSessionSet(GATE_SESSION_KEY, '1');
}
