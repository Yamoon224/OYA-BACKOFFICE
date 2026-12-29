import Echo from 'laravel-echo';
import Pusher from 'pusher-js';
import { authorizeChannel } from './client';

export interface Alert {
  establishmentId: string;
  type: string;
  bookingId: string;
  number: string;
}

/** Subscribes to the alerts of the establishments (BO-01). Returns the unsubscribe function. */
export function listenForAlerts(
  establishmentIds: string[],
  onAlert: (alert: Alert) => void,
  onState: (live: boolean) => void,
): () => void {
  const key = process.env.NEXT_PUBLIC_REVERB_KEY;
  if (!key || establishmentIds.length === 0) return () => {};

  const secure = process.env.NEXT_PUBLIC_REVERB_SCHEME === 'https';
  const port = Number(process.env.NEXT_PUBLIC_REVERB_PORT ?? 8080);
  const echo = new Echo({
    broadcaster: 'reverb',
    Pusher,
    key,
    wsHost: process.env.NEXT_PUBLIC_REVERB_HOST ?? 'localhost',
    wsPort: port,
    wssPort: port,
    forceTLS: secure,
    enabledTransports: ['ws', 'wss'],
    authorizer: (channel: { name: string }) => ({
      authorize: (socketId: string, callback: (error: Error | null, data: { auth: string } | null) => void) => {
        authorizeChannel(socketId, channel.name).then(
          (data) => callback(null, data),
          (error: Error) => callback(error, null),
        );
      },
    }),
  });

  echo.connector.pusher.connection.bind('state_change', ({ current }: { current: string }) =>
    onState(current === 'connected'),
  );
  for (const id of establishmentIds) echo.private(`establishments.${id}`).listen('.booking.alert', onAlert);

  return () => echo.disconnect();
}
