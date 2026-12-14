import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { useAppData } from './useAppData';
import { createQueryWrapper } from '../../test/queryWrapper';
import { settle } from '../../test/settle';

const { mockFridgeSelect, mockProductsSelect, mockFrom, mockGetSession } = vi.hoisted(() => {
  const mockFridgeSelect = vi.fn(() => ({ eq: () => Promise.resolve({ data: [], error: null }) }));
  const mockProductsSelect = vi.fn(() => ({ eq: () => Promise.resolve({ data: [], error: null }) }));
  const mockFrom = vi.fn();
  const mockGetSession = vi.fn();
  return { mockFridgeSelect, mockProductsSelect, mockFrom, mockGetSession };
});

vi.mock('../../lib/supabase', () => ({
  supabase: {
    auth: {
      getSession: mockGetSession,
    },
    from: mockFrom,
  },
}));

describe('useAppData – loadAll select fields', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetSession.mockResolvedValue({ data: { session: { user: { id: 'user-1', user_metadata: {} } } } });
    mockFridgeSelect.mockReturnValue({ eq: () => Promise.resolve({ data: [], error: null }) });
    mockProductsSelect.mockReturnValue({ eq: () => Promise.resolve({ data: [], error: null }) });
    mockFrom.mockImplementation((table: string) => {
      if (table === 'users') {
        return {
          select: () => ({
            eq: () => ({
              single: () => Promise.resolve({ data: { name: 'Test', allergies: [], dislikes: [], dietary_prefs: [] }, error: null }),
            }),
          }),
          insert: vi.fn().mockResolvedValue({ data: null, error: null }),
        };
      }
      if (table === 'fridge_items') return { select: mockFridgeSelect };
      if (table === 'products') return { select: mockProductsSelect };
      return { select: () => ({ eq: () => Promise.resolve({ data: [], error: null }) }) };
    });
  });

  it('selects only the required fridge_items fields – no wildcard', async () => {
    renderHook(() => useAppData(), { wrapper: createQueryWrapper() });
    await settle();
    expect(mockFridgeSelect).toHaveBeenCalledWith('id, name, emoji, category');
  });

  it('selects only the required products fields – no wildcard', async () => {
    renderHook(() => useAppData(), { wrapper: createQueryWrapper() });
    await settle();
    expect(mockProductsSelect).toHaveBeenCalledWith('id, name, name_en, category, status, emoji');
  });
});
