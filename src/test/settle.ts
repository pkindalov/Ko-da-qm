import { act } from '@testing-library/react';

const SETTLE_ROUNDS = 5;

// React Query notifies on a macrotask, and chained queries run one after the other.
export const settle = async () => {
  for (let round = 0; round < SETTLE_ROUNDS; round += 1) {
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 0)); });
  }
};
