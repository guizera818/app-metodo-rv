let reminderTimeoutId = null;

self.addEventListener('message', (event) => {
  const data = event.data;
  if (!data || !data.type) return;

  if (data.type === 'CLEAR_REMINDER') {
    if (reminderTimeoutId) {
      clearTimeout(reminderTimeoutId);
      reminderTimeoutId = null;
    }
    return;
  }

  if (data.type === 'SCHEDULE_REMINDER' && typeof data.time === 'string') {
    if (reminderTimeoutId) {
      clearTimeout(reminderTimeoutId);
      reminderTimeoutId = null;
    }

    const parts = data.time.split(':');
    const targetHour = Number(parts[0]);
    const targetMinute = Number(parts[1]);
    if (Number.isNaN(targetHour) || Number.isNaN(targetMinute)) return;

    const scheduleNext = () => {
      const now = new Date();
      const next = new Date();
      next.setHours(targetHour, targetMinute, 0, 0);
      if (next.getTime() <= now.getTime()) {
        next.setDate(next.getDate() + 1);
      }
      const delayMs = Math.max(1000, next.getTime() - now.getTime());

      reminderTimeoutId = setTimeout(() => {
        self.registration
          .showNotification('Ritual del Aceite Asiático', {
            body: 'Es hora de tu ritual. Tu raíz te espera. 🌙',
            icon: '/icons/icon-192.png',
            badge: '/icons/icon-192.png',
            tag: 'ritual-daily-reminder',
          })
          .catch(() => {});
        scheduleNext();
      }, delayMs);
    };

    scheduleNext();
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clients) => {
      for (const client of clients) {
        if ('focus' in client) return client.focus();
      }
      if (self.clients.openWindow) return self.clients.openWindow('/home');
    })
  );
});
