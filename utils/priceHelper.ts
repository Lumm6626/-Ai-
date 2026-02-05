
import { BudgetRange } from '../types';

export const getBudgetLimit = (range: BudgetRange): number => {
  switch (range) {
    case '1千以内': return 1000;
    case '1~2千': return 2000;
    case '2~3千': return 3000;
    case '3~4千': return 4000;
    case '4~5千': return 5000;
    case '5~7千': return 7000;
    case '7千以上': return 100000; // Large number
    default: return 0;
  }
};

export const isWithinBudget = (price: number, range: BudgetRange): boolean => {
  const limit = getBudgetLimit(range);
  if (range === '1千以内') return price <= 1000;
  if (range === '7千以上') return price >= 7000;
  
  const [minStr, maxStr] = range.split('~');
  const min = parseInt(minStr) * 1000;
  const max = parseInt(maxStr.replace('千', '')) * 1000;
  return price >= min && price <= max;
};
