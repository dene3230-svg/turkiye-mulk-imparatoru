import type {
  AccountTransaction,
  AccountTransactionCategory,
  EmpireState,
} from '../types/game';

export const MAX_ACCOUNT_LEDGER_ENTRIES = 100;

export function getGameDayFromMinutes(gameMinutes?: number): number {
  const safeMin = Number.isFinite(gameMinutes) ? Math.max(0, Math.floor(gameMinutes!)) : 540;
  return Math.floor(safeMin / 1440) + 1;
}

export function formatClockLabelFromMinutes(gameMinutes?: number): string {
  const safeMin = Number.isFinite(gameMinutes) ? Math.max(0, Math.floor(gameMinutes!)) : 540;
  const minOfDay = ((safeMin % 1440) + 1440) % 1440;
  const hh = String(Math.floor(minOfDay / 60)).padStart(2, '0');
  const mm = String(minOfDay % 60).padStart(2, '0');
  return `${hh}:${mm}`;
}

export interface AppendLedgerInput {
  type: 'income' | 'expense';
  category: AccountTransactionCategory;
  title: string;
  detail?: string;
  amount: number;
  balanceAfter: number;
  timestamp?: number;
}

export function appendAccountTransaction(
  state: Pick<EmpireState, 'accountLedger' | 'gameMinutes'>,
  input: AppendLedgerInput
): AccountTransaction[] {
  const safeAmount = Math.max(0, Math.round(input.amount));
  const existing = Array.isArray(state.accountLedger) ? state.accountLedger : [];
  if (safeAmount <= 0) return existing;

  const ts = input.timestamp ?? Date.now();
  const entry: AccountTransaction = {
    id: `tx-${ts}-${Math.random().toString(36).slice(2, 7)}`,
    day: getGameDayFromMinutes(state.gameMinutes),
    clockLabel: formatClockLabelFromMinutes(state.gameMinutes),
    timestamp: ts,
    type: input.type,
    category: input.category,
    title: input.title,
    detail: input.detail,
    amount: safeAmount,
    balanceAfter: Math.round(input.balanceAfter),
  };

  return [entry, ...existing].slice(0, MAX_ACCOUNT_LEDGER_ENTRIES);
}

export function createInitialAccountLedger(
  startingCash: number,
  now = Date.now(),
  gameMinutes = 540
): AccountTransaction[] {
  return [
    {
      id: `tx-init-${now}`,
      day: getGameDayFromMinutes(gameMinutes),
      clockLabel: formatClockLabelFromMinutes(gameMinutes),
      timestamp: now,
      type: 'income',
      category: 'finans',
      title: 'Başlangıç Sermayesi',
      detail: 'Kişisel hesap açılış bakiyesi',
      amount: Math.round(startingCash),
      balanceAfter: Math.round(startingCash),
    },
  ];
}
