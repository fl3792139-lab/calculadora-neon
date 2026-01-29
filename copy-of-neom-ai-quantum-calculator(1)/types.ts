
export interface CalculationHistory {
  id: string;
  expression: string;
  result: string;
  timestamp: Date;
  isAi?: boolean;
}

export enum CalcMode {
  STANDARD = 'STANDARD',
  SCIENTIFIC = 'SCIENTIFIC',
  AI = 'AI'
}
