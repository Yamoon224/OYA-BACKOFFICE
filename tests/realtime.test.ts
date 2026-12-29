import { describe, expect, it, vi } from 'vitest';
import { listenForAlerts } from '@/lib/api/realtime';
import { authorizeChannel, csvReportUrl } from '@/lib/api/client';
import { answer, sent } from './helpers';

const listen = vi.fn();
const disconnect = vi.fn();
let options: { authorizer: (c: { name: string }) => { authorize: (s: string, cb: (e: Error | null) => void) => void } };
let changed: (state: { current: string }) => void;

vi.mock('pusher-js', () => ({ default: class {} }));
vi.mock('laravel-echo', () => ({
  default: class {
    connector = { pusher: { connection: { bind: (_: string, cb: typeof changed) => (changed = cb) } } };
    private = () => ({ listen });
    disconnect = disconnect;
    constructor(given: typeof options) {
      options = given;
    }
  },
}));

describe('live connection', () => {
  it('does nothing without a key', () => {
    vi.stubEnv('NEXT_PUBLIC_REVERB_KEY', '');
    listenForAlerts(['1'], vi.fn(), vi.fn())();
    expect(listen).not.toHaveBeenCalled();
  });

  it('subscribes to each establishment, reports its state and closes', async () => {
    vi.stubEnv('NEXT_PUBLIC_REVERB_KEY', 'k');
    const state = vi.fn();
    const stop = listenForAlerts(['1', '2'], vi.fn(), state);
    changed({ current: 'connected' });
    expect(state).toHaveBeenCalledWith(true);
    expect(listen).toHaveBeenCalledTimes(2);

    answer('post', '/broadcasting/auth', { auth: 'signature' });
    const done = vi.fn();
    options.authorizer({ name: 'private-establishments.1' }).authorize('1.1', done);
    await vi.waitFor(() => expect(done).toHaveBeenCalledWith(null, { auth: 'signature' }));

    stop();
    expect(disconnect).toHaveBeenCalled();
  });

  it('reports a refused subscription, and builds the export address', async () => {
    answer('post', '/broadcasting/auth', {}, 403);
    await expect(authorizeChannel('1.1', 'private-establishments.9')).rejects.toThrow('Abonnement refusé.');
    await vi.waitFor(() =>
      expect(sent.find((r) => r.path === '/broadcasting/auth')?.body).toEqual({
        socket_id: '1.1',
        channel_name: 'private-establishments.9',
      }),
    );
    expect(csvReportUrl('2030-01-01', '2030-01-31')).toContain('format=csv');
  });
});
