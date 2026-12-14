import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import { useClearCacheOnSignOut } from './useClearCacheOnSignOut';

const { mockOnAuthStateChange, mockUnsubscribe } = vi.hoisted(() => ({
  mockOnAuthStateChange: vi.fn(),
  mockUnsubscribe: vi.fn(),
}));

vi.mock('../../lib/supabase', () => ({
  supabase: { auth: { onAuthStateChange: mockOnAuthStateChange } },
}));

const emitAuthEvent = (event: string) => mockOnAuthStateChange.mock.calls[0][0](event);

describe('useClearCacheOnSignOut', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockOnAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: mockUnsubscribe } } });
  });

  it('clears all cached queries when the user signs out', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(['appData'], { userId: 'u1' });
    renderHook(() => useClearCacheOnSignOut(queryClient));

    emitAuthEvent('SIGNED_OUT');

    expect(queryClient.getQueryData(['appData'])).toBeUndefined();
  });

  it('keeps the cache for other auth events', () => {
    const queryClient = new QueryClient();
    queryClient.setQueryData(['appData'], { userId: 'u1' });
    renderHook(() => useClearCacheOnSignOut(queryClient));

    emitAuthEvent('TOKEN_REFRESHED');

    expect(queryClient.getQueryData(['appData'])).toEqual({ userId: 'u1' });
  });

  it('unsubscribes from auth changes on unmount', () => {
    const { unmount } = renderHook(() => useClearCacheOnSignOut(new QueryClient()));
    unmount();
    expect(mockUnsubscribe).toHaveBeenCalled();
  });
});
