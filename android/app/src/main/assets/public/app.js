(() => {
  const app = document.getElementById('app');
  const talkButton = document.getElementById('talkButton');
  const talkLabel = document.getElementById('talkLabel');
  const textInsteadButton = document.getElementById('textInsteadButton');
  const updatesButton = document.getElementById('updatesButton');
  const statusMessage = document.getElementById('statusMessage');
  const lastTurn = document.getElementById('lastTurn');
  const lastSpeaker = document.getElementById('lastSpeaker');
  const lastText = document.getElementById('lastText');
  const textDialog = document.getElementById('textDialog');
  const authDialog = document.getElementById('authDialog');
  const authForm = document.getElementById('authForm');
  const authEmail = document.getElementById('authEmail');
  const authPassword = document.getElementById('authPassword');
  const authStatus = document.getElementById('authStatus');
  const callDialog = document.getElementById('callDialog');
  const updatesDialog = document.getElementById('updatesDialog');
  const conversationLog = document.getElementById('conversationLog');
  const messageForm = document.getElementById('messageForm');
  const messageInput = document.getElementById('messageInput');
  const imageButton = document.getElementById('imageButton');
  const splash = document.getElementById('splash');
  const homeDashboardScreen = document.getElementById('homeDashboardScreen');
  const calendarScreen = document.getElementById('calendarScreen');
  const myDayScreen = document.getElementById('myDayScreen');
  const projectsScreen = document.getElementById('projectsScreen');
  const ideasScreen = document.getElementById('ideasScreen');
  const approvalsScreen = document.getElementById('approvalsScreen');
  const calendarMonthLabel = document.getElementById('calendarMonthLabel');
  const calendarDays = document.getElementById('calendarDays');
  const calendarWeekStrip = document.getElementById('calendarWeekStrip');
  const calendarMonthToggle = document.getElementById('calendarMonthToggle');
  const calendarMonthToggleLabel = document.getElementById('calendarMonthToggleLabel');
  const calendarSelectedWeekday = document.getElementById('calendarSelectedWeekday');
  const calendarSelectedDayNumber = document.getElementById('calendarSelectedDayNumber');
  const calendarSelectedDateLabel = document.getElementById('calendarSelectedDate');
  const calendarAgendaTitle = document.getElementById('calendarAgendaTitle');
  const calendarEventCount = document.getElementById('calendarEventCount');
  const calendarEventList = document.getElementById('calendarEventList');
  const calendarEventForm = document.getElementById('calendarEventForm');
  const calendarEventTitle = document.getElementById('calendarEventTitle');
  const calendarEventTime = document.getElementById('calendarEventTime');
  const calendarAddEventButton = document.getElementById('calendarAddEventButton');
  const calendarCancelEventButton = document.getElementById('calendarCancelEventButton');
  const homeTodayLabel = document.getElementById('homeTodayLabel');
  const dayTaskForm = document.getElementById('dayTaskForm');
  const dayTaskInput = document.getElementById('dayTaskInput');
  const dayTaskList = document.getElementById('dayTaskList');
  const dayListMeta = document.getElementById('dayListMeta');
  const homeOpenTaskCount = document.getElementById('homeOpenTaskCount');
  const dayDateLabel = document.getElementById('dayDateLabel');
  const dayWidgetDate = document.getElementById('dayWidgetDate');
  const dayWidgetTime = document.getElementById('dayWidgetTime');
  const dayDoneButton = document.getElementById('dayDoneButton');
  const dayManageTasksButton = document.getElementById('dayManageTasksButton');
  const dayVoiceButton = document.getElementById('dayVoiceButton');
  const dayToast = document.getElementById('dayToast');
  const dayTaskReminderDate = document.getElementById('dayTaskReminderDate');
  const dayTaskReminderTime = document.getElementById('dayTaskReminderTime');
  const dayTaskReminderDetails = document.getElementById('dayTaskReminderDetails');
  const dayTaskFormStatus = document.getElementById('dayTaskFormStatus');
  const activityLogList = document.getElementById('activityLogList');
  const clearActivityLogButton = document.getElementById('clearActivityLogButton');
  const reminderPermissionStatus = document.getElementById('reminderPermissionStatus');
  const reminderPermissionHelp = document.getElementById('reminderPermissionHelp');
  const enableRemindersButton = document.getElementById('enableRemindersButton');
  const ambientSceneA = document.getElementById('ambientSceneA');
  const ambientSceneB = document.getElementById('ambientSceneB');
  const profileMenu = document.getElementById('profileMenu');
  const navBackdrop = document.getElementById('navBackdrop');
  const profileMenuButton = document.getElementById('profileMenuButton');
  const closeProfileMenuButton = document.getElementById('closeProfileMenu');
  const profileQuickSettingsButton = document.getElementById('profileQuickSettingsButton');
  const profileTransparencyButton = document.getElementById('profileTransparencyButton');
  const profileCallInfoButton = document.getElementById('profileCallInfoButton');
  const quickSettingsDialog = document.getElementById('quickSettingsDialog');
  const ambientScenesToggle = document.getElementById('ambientScenesToggle');
  const reduceMotionToggle = document.getElementById('reduceMotionToggle');
  const floatingOverlayToggle = document.getElementById('floatingOverlayToggle');
  const floatingOverlayStatus = document.getElementById('floatingOverlayStatus');
  const quickTransparencyButton = document.getElementById('quickTransparencyButton');

  const nativeBridge = window.MeliaNativeBridge || null;
  const SpeechRecognition = nativeBridge ? null : (window.SpeechRecognition || window.webkitSpeechRecognition);
  let recognition = null;
  let listening = false;
  let requesting = false;
  let imageRequesting = false;
  let speaking = false;
  let handledRecognition = false;
  let chatHistory = [];
  let statusTimer = 0;
  let modelConfigured = false;
  let supabaseAccessToken = '';
  let supabaseExpiresAt = 0;
  let pendingAuthAction = null;
  let authSubmitting = false;
  let taskCaptureMode = false;
  let dayToastTimer = 0;
  let dayTaskEditing = false;
  let currentSceneIndex = -1;
  let activeSceneLayer = ambientSceneA;
  let ambientScenesEnabled = true;
  let reduceMotionEnabled = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
  let lastProfileTrigger = profileMenuButton;
  let lastNativeOverlayState = null;
  const ambientScenes = [
    { name: 'Dark wood studio', src: 'assets/office-scenes/dark-wood-studio.jpg' },
    { name: 'Minimal grey office', src: 'assets/office-scenes/minimal-grey-office.jpg' },
    { name: 'Monochrome study', src: 'assets/office-scenes/monochrome-study.jpg' },
    { name: 'City at dusk', src: 'assets/office-scenes/city-dusk-workspace.jpg' },
    { name: 'Warm studio', src: 'assets/office-scenes/warm-studio.jpg' },
    { name: 'Botanical glass office', src: 'assets/office-scenes/botanical-glass-office.jpg' },
    { name: 'Wood-panel creative studio', src: 'assets/office-scenes/wood-panel-creative-studio.jpg' },
    { name: 'Monochrome open office', src: 'assets/office-scenes/monochrome-open-office.jpg' },
    { name: 'Warm minimal desk', src: 'assets/office-scenes/warm-minimal-desk.jpg' },
    { name: 'City ember towers', src: 'assets/office-scenes/city-ember-towers.jpg' },
    { name: 'Misty night city', src: 'assets/office-scenes/misty-night-city.jpg' },
    { name: 'Monochrome orange towers', src: 'assets/office-scenes/monochrome-orange-towers.jpg' },
    { name: 'Time for the comeback', src: 'assets/office-scenes/motivational/comeback-runner.jpg' },
    { name: 'I always win', src: 'assets/office-scenes/motivational/always-win.jpg' },
    { name: 'Take the risk', src: 'assets/office-scenes/motivational/take-the-risk.jpg' },
    { name: 'They won’t care until you win', src: 'assets/office-scenes/motivational/win-runner.jpg' },
    { name: 'Learn, build, grow', src: 'assets/office-scenes/motivational/learn-build-grow.jpg' },
    { name: 'God always has a plan', src: 'assets/office-scenes/motivational/god-has-a-plan.jpg' },
    { name: 'A better version of you', src: 'assets/office-scenes/motivational/better-version.jpg' },
    { name: 'No risk, no glory', src: 'assets/office-scenes/motivational/no-risk-no-glory.jpg' },
    { name: 'Better things take time', src: 'assets/office-scenes/motivational/keep-going.jpg' },
    { name: 'Glass towers', src: 'assets/office-scenes/motivational/glass-towers.jpg' },
    { name: 'Red tower', src: 'assets/office-scenes/motivational/red-tower.jpg' },
    { name: 'Think outside the box', src: 'assets/office-scenes/motivational/think-outside-wall.jpg' },
    { name: 'Discipline', src: 'assets/office-scenes/motivational/discipline-collage.jpg' },
    { name: 'Fail, but never quit', src: 'assets/office-scenes/motivational/never-quit.jpg' },
    { name: 'Make money', src: 'assets/office-scenes/motivational/make-money.jpg' },
    { name: 'Work hard, chill smart', src: 'assets/office-scenes/motivational/work-hard-chill-smart.jpg' },
    { name: 'Loneliness', src: 'assets/office-scenes/motivational/loneliness.jpg' },
    { name: 'Think outside the box', src: 'assets/office-scenes/motivational/think-outside-typography.jpg' }
  ];
  const DAY_TASKS_STORAGE_KEY = 'melia.tasks.v1';
  const ACTIVITY_STORAGE_KEY = 'melia.activity.v1';
  const MAX_ACTIVITY_ITEMS = 40;
  const MAX_BROWSER_TIMEOUT = 2_147_000_000;
  const browserReminderTimers = new Map();
  const ACTIVITY_COPY = Object.freeze({
    task_added: 'Task added on this device',
    task_updated: 'Task updated on this device',
    task_completed: 'Task completed on this device',
    task_removed: 'Task removed from this device',
    calendar_item_added: 'Calendar item added on this device',
    sample_approval: 'Sample approval choice saved in this tab only',
    reminder_saved: 'Reminder saved on this device',
    reminder_scheduled: 'Local reminder notification scheduled',
    reminder_notifications_off: 'Reminder saved; notifications are off',
    reminder_removed: 'Reminder removed',
    reminder_cancelled: 'Reminder cancelled because its task was completed',
    reminder_due: 'A reminder became due',
    activity_cleared: 'Recent activity cleared'
  });
  function makeLocalId(prefix) {
    const token = window.crypto?.randomUUID?.() || `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    return `${prefix}-${token}`;
  }
  const DEFAULT_DAY_TASKS = [
    { text: 'Design a new shot.', done: true },
    { text: 'Make a twitter post.', done: true },
    { text: 'Finish UI updates on the web.', done: false },
    { text: 'Coffee Time 😊', done: true },
    { text: 'Meeting with stakeholders', done: false }
  ];
  const dayTasks = (() => {
    try {
      const stored = window.localStorage.getItem(DAY_TASKS_STORAGE_KEY);
      if (stored !== null) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed)) {
          const valid = parsed.filter(task => task && typeof task.text === 'string' && task.text.trim())
            .map(task => ({
              id: typeof task.id === 'string' && task.id ? task.id : makeLocalId('task'),
              text: task.text.trim().slice(0, 120),
              done: Boolean(task.done),
              reminderAt: Number.isFinite(Number(task.reminderAt)) && Number(task.reminderAt) > 0
                ? Number(task.reminderAt)
                : null
            }));
          return valid;
        }
      }
    } catch { /* use the bundled starter list if local storage is unavailable */ }
    return DEFAULT_DAY_TASKS.map(task => ({ ...task, id: makeLocalId('task'), reminderAt: null }));
  })();
  function persistDayTasks() {
    try { window.localStorage.setItem(DAY_TASKS_STORAGE_KEY, JSON.stringify(dayTasks)); } catch { /* storage may be unavailable */ }
  }
  const activityEvents = (() => {
    try {
      const stored = window.localStorage.getItem(ACTIVITY_STORAGE_KEY);
      const parsed = stored ? JSON.parse(stored) : [];
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(item => item && typeof item.key === 'string' && ACTIVITY_COPY[item.key]
        && typeof item.at === 'string' && Number.isFinite(Date.parse(item.at)))
        .slice(0, MAX_ACTIVITY_ITEMS);
    } catch { return []; }
  })();
  const calendarNow = new Date();
  let calendarSelectedDate = new Date(calendarNow.getFullYear(), calendarNow.getMonth(), calendarNow.getDate());
  let calendarMonthCursor = new Date(calendarNow.getFullYear(), calendarNow.getMonth(), 1);
  const CALENDAR_STORAGE_KEY = 'melia.calendar.v1';
  const calendarEntries = new Map();
  let calendarHasSavedState = false;
  try {
    const stored = window.localStorage.getItem(CALENDAR_STORAGE_KEY);
    if (stored !== null) {
      const parsed = JSON.parse(stored);
      if (Array.isArray(parsed)) {
        parsed.forEach(([key, entries]) => {
          if (typeof key === 'string' && Array.isArray(entries)) {
            calendarEntries.set(key, entries.filter(entry => entry && typeof entry.title === 'string' && typeof entry.time === 'string'));
          }
        });
        calendarHasSavedState = true;
      }
    }
  } catch { /* start with the bundled calendar items if local storage is unavailable */ }
  function persistCalendarEntries() {
    try { window.localStorage.setItem(CALENDAR_STORAGE_KEY, JSON.stringify([...calendarEntries])); } catch { /* storage may be unavailable */ }
  }

  function apiUrl(path) {
    if (!nativeBridge) return path;
    try {
      const endpoint = String(nativeBridge.getApiBaseUrl() || '').trim().replace(/\/+$/, '');
      return endpoint || null;
    } catch {
      return null;
    }
  }

  function supabaseConfig() {
    if (!nativeBridge) return null;
    try {
      const url = String(nativeBridge.getSupabaseUrl() || '').trim().replace(/\/+$/, '');
      const publishableKey = String(nativeBridge.getSupabasePublishableKey() || '').trim();
      return url && publishableKey ? { url, publishableKey } : null;
    } catch {
      return null;
    }
  }

  function imageApiUrl() {
    if (nativeBridge && typeof nativeBridge.getImageApiUrl === 'function') {
      try { return String(nativeBridge.getImageApiUrl() || '').trim().replace(/\/+$/, ''); }
      catch { return ''; }
    }
    return String(document.querySelector('meta[name="melia-image-api"]')?.content || '').trim().replace(/\/+$/, '');
  }

  function hasNativeSession() {
    if (!supabaseAccessToken || supabaseExpiresAt <= Date.now()) {
      supabaseAccessToken = '';
      supabaseExpiresAt = 0;
      return false;
    }
    return true;
  }

  function setAuthStatus(message) {
    authStatus.textContent = message || '';
    authStatus.hidden = !message;
  }

  function requireNativeAuth(action) {
    if (!nativeBridge || hasNativeSession()) {
      if (typeof action === 'function') action();
      return true;
    }
    pendingAuthAction = action || null;
    setAuthStatus(supabaseConfig() ? '' : 'Secure sign-in is not configured on this build.');
    openDialog(authDialog);
    window.setTimeout(() => authEmail.focus(), 60);
    return false;
  }

  async function signInToMelia() {
    if (authSubmitting) return;
    const config = supabaseConfig();
    const email = authEmail.value.trim();
    const password = authPassword.value;
    if (!config) {
      setAuthStatus('Secure sign-in is not configured on this build.');
      return;
    }
    authSubmitting = true;
    const submitButton = authForm.querySelector('[type=submit]');
    if (submitButton) submitButton.disabled = true;
    setAuthStatus('Signing in…');
    try {
      const response = await fetch(`${config.url}/auth/v1/token?grant_type=password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', apikey: config.publishableKey },
        body: JSON.stringify({ email, password })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok || typeof data.access_token !== 'string') {
        const detail = String(data.msg || data.message || data.error_description || '').toLowerCase();
        setAuthStatus(detail.includes('not confirmed')
          ? 'Confirm your email, then sign in again.'
          : 'Could not sign in. Check your email and password.');
        return;
      }
      supabaseAccessToken = data.access_token;
      supabaseExpiresAt = Date.now() + Math.max(60, (Number(data.expires_in) || 3600) - 60) * 1000;
      authPassword.value = '';
      setAuthStatus('');
      const action = pendingAuthAction;
      pendingAuthAction = null;
      closeDialog(authDialog);
      if (typeof action === 'function') action();
    } catch {
      setAuthStatus('Could not reach secure sign-in. Try again.');
    } finally {
      authSubmitting = false;
      if (submitButton) submitButton.disabled = false;
    }
  }

  function showStatus(message, persistent = false) {
    window.clearTimeout(statusTimer);
    statusMessage.textContent = message || '';
    statusMessage.hidden = !message;
    if (message && !persistent) {
      statusTimer = window.setTimeout(() => {
        statusMessage.hidden = true;
      }, 6500);
    }
  }

  function showDayToast(message) {
    if (!dayToast) return;
    window.clearTimeout(dayToastTimer);
    dayToast.textContent = message || '';
    dayToast.classList.toggle('is-visible', Boolean(message));
    if (message) {
      dayToastTimer = window.setTimeout(() => dayToast.classList.remove('is-visible'), 3600);
    }
  }

  function persistActivityEvents() {
    try { window.localStorage.setItem(ACTIVITY_STORAGE_KEY, JSON.stringify(activityEvents)); } catch { /* local storage may be unavailable */ }
  }

  function renderActivityLog() {
    if (!activityLogList) return;
    const fragment = document.createDocumentFragment();
    const items = activityEvents.slice(0, 12);
    if (!items.length) {
      const empty = document.createElement('li');
      empty.className = 'activity-log-empty';
      empty.textContent = 'No activity yet. No external services have been used.';
      fragment.append(empty);
    } else {
      items.forEach(item => {
        const row = document.createElement('li');
        row.className = 'activity-log-item';
        const time = document.createElement('time');
        time.dateTime = item.at;
        time.textContent = new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).format(new Date(item.at));
        const message = document.createElement('span');
        message.textContent = ACTIVITY_COPY[item.key];
        row.append(time, message);
        fragment.append(row);
      });
    }
    activityLogList.replaceChildren(fragment);
  }

  function recordActivity(key) {
    if (!ACTIVITY_COPY[key]) return;
    activityEvents.unshift({ key, at: new Date().toISOString() });
    activityEvents.splice(MAX_ACTIVITY_ITEMS);
    persistActivityEvents();
    renderActivityLog();
  }

  function localDateTimeInputValues(timestamp) {
    if (!Number.isFinite(Number(timestamp)) || Number(timestamp) <= 0) return { date: '', time: '' };
    const date = new Date(Number(timestamp));
    return {
      date: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`,
      time: `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`
    };
  }

  function parseReminderFields(dateValue, timeValue) {
    const date = String(dateValue || '').trim();
    const time = String(timeValue || '').trim();
    if (!date && !time) return { value: null, error: '' };
    if (!date || !time) return { value: null, error: 'Choose both a reminder date and time, or leave both blank.' };
    const value = new Date(`${date}T${time}`).getTime();
    if (!Number.isFinite(value)) return { value: null, error: 'That reminder date and time is not valid.' };
    if (value <= Date.now()) return { value: null, error: 'Choose a future date and time for the reminder.' };
    return { value, error: '' };
  }

  function reminderPermissionGranted() {
    if (nativeBridge && typeof nativeBridge.hasReminderNotificationPermission === 'function') {
      try { return Boolean(nativeBridge.hasReminderNotificationPermission()); } catch { return false; }
    }
    return 'Notification' in window && window.Notification.permission === 'granted';
  }

  function updateReminderPermissionStatus() {
    if (!reminderPermissionStatus) return;
    const isNative = Boolean(nativeBridge && typeof nativeBridge.hasReminderNotificationPermission === 'function');
    const supported = isNative || ('Notification' in window && typeof window.Notification.requestPermission === 'function');
    const allowed = supported && reminderPermissionGranted();
    let denied = false;
    if (isNative) denied = Boolean(window.meliaReminderPermissionDenied);
    else if (supported) denied = window.Notification.permission === 'denied';
    reminderPermissionStatus.textContent = !supported ? 'Unavailable' : allowed ? 'Allowed' : denied ? 'Blocked' : 'Off';
    reminderPermissionStatus.classList.toggle('is-connected', Boolean(allowed));
    reminderPermissionStatus.classList.toggle('is-unavailable', !supported || denied);
    if (reminderPermissionHelp) {
      reminderPermissionHelp.textContent = !supported
        ? 'This environment cannot show system notifications. Your reminders are still saved on this device, but no alert can be sent.'
        : allowed && isNative
          ? 'Android notifications are allowed. Reminders are scheduled locally and may be delayed by Android battery-saving rules.'
          : allowed
            ? 'Browser notifications are allowed. Melia must stay open for reminders to fire.'
            : 'Reminders stay on this device, but alerts are off until notifications are allowed. Android may delay local alerts under battery restrictions.';
    }
    if (enableRemindersButton) {
      enableRemindersButton.disabled = !supported || (allowed && !isNative);
      enableRemindersButton.textContent = allowed
        ? 'Notifications enabled'
        : denied && isNative
          ? 'Open Android notification settings'
          : denied
            ? 'Blocked in browser settings'
            : 'Enable notifications';
    }
  }

  function cancelTaskReminderNotification(taskId) {
    const id = String(taskId || '');
    if (!id) return;
    const timer = browserReminderTimers.get(id);
    if (timer) window.clearTimeout(timer);
    browserReminderTimers.delete(id);
    if (nativeBridge && typeof nativeBridge.cancelReminderNotification === 'function') {
      try { nativeBridge.cancelReminderNotification(id); } catch { /* ignore a transient WebView bridge failure */ }
    }
  }

  function scheduleBrowserReminder(task) {
    const id = String(task.id || '');
    const at = Number(task.reminderAt);
    if (!id || !Number.isFinite(at) || at <= Date.now() || task.done || !reminderPermissionGranted()) return false;
    const existing = browserReminderTimers.get(id);
    if (existing) window.clearTimeout(existing);
    const expectedAt = at;
    const scheduleNextWindow = () => {
      const currentTask = dayTasks.find(item => item.id === id);
      if (!currentTask || currentTask.done || Number(currentTask.reminderAt) !== expectedAt || !reminderPermissionGranted()) {
        browserReminderTimers.delete(id);
        return;
      }
      const remaining = expectedAt - Date.now();
      if (remaining <= 0) {
        browserReminderTimers.delete(id);
        try { new window.Notification('Melia reminder', { body: currentTask.text, tag: `melia-${id}` }); } catch { /* the app-open toast remains the fallback */ }
        showDayToast(`Reminder due: ${currentTask.text}`);
        recordActivity('reminder_due');
        return;
      }
      const timer = window.setTimeout(scheduleNextWindow, Math.min(remaining, MAX_BROWSER_TIMEOUT));
      browserReminderTimers.set(id, timer);
    };
    const timer = window.setTimeout(scheduleNextWindow, Math.min(at - Date.now(), MAX_BROWSER_TIMEOUT));
    browserReminderTimers.set(id, timer);
    return true;
  }

  function syncTaskReminder(task, recordResult = false) {
    if (!task?.id) return false;
    const at = Number(task.reminderAt);
    if (!Number.isFinite(at) || at <= 0 || task.done || at <= Date.now()) {
      cancelTaskReminderNotification(task.id);
      return false;
    }
    if (!reminderPermissionGranted()) {
      cancelTaskReminderNotification(task.id);
      if (recordResult) recordActivity('reminder_notifications_off');
      return false;
    }
    let scheduled = false;
    if (nativeBridge && typeof nativeBridge.scheduleReminderNotification === 'function') {
      try { scheduled = Boolean(nativeBridge.scheduleReminderNotification(String(task.id), String(task.text).slice(0, 120), at)); } catch { scheduled = false; }
    } else {
      scheduled = scheduleBrowserReminder(task);
    }
    if (recordResult) recordActivity(scheduled ? 'reminder_scheduled' : 'reminder_notifications_off');
    return scheduled;
  }

  function syncAllTaskReminders(recordScheduled = false) {
    let scheduledAny = false;
    dayTasks.forEach(task => {
      if (syncTaskReminder(task, false)) scheduledAny = true;
    });
    if (recordScheduled && scheduledAny) recordActivity('reminder_scheduled');
    updateReminderPermissionStatus();
    renderDayTasks();
  }

  function requestReminderNotifications() {
    const isNative = Boolean(nativeBridge && typeof nativeBridge.requestReminderNotificationPermission === 'function');
    if (isNative) {
      if (reminderPermissionGranted()) {
        showDayToast('Notifications are already allowed.');
        return;
      }
      try {
        if (window.meliaReminderPermissionDenied && typeof nativeBridge.openReminderNotificationSettings === 'function') {
          nativeBridge.openReminderNotificationSettings();
        } else {
          nativeBridge.requestReminderNotificationPermission();
        }
      } catch { showDayToast('Could not open Android notification settings.'); }
      return;
    }
    if (!('Notification' in window)) {
      updateReminderPermissionStatus();
      showDayToast('This browser cannot show reminder notifications.');
      return;
    }
    if (window.Notification.permission === 'granted') {
      syncAllTaskReminders(true);
      showDayToast('Notifications are already allowed.');
      return;
    }
    if (window.Notification.permission === 'denied') {
      updateReminderPermissionStatus();
      showDayToast('Notifications are blocked in browser settings.');
      return;
    }
    if (typeof window.Notification.requestPermission !== 'function') {
      updateReminderPermissionStatus();
      showDayToast('This browser cannot request notification permission.');
      return;
    }
    window.Notification.requestPermission().then(permission => {
      updateReminderPermissionStatus();
      renderDayTasks();
      if (permission === 'granted') {
        syncAllTaskReminders(true);
        showDayToast('Notifications enabled for reminders.');
      } else {
        showDayToast('Reminder saved, but notifications were not allowed.');
        dayTaskInput?.focus();
      }
    }).catch(() => showDayToast('Could not request browser notification permission.'));
  }

  function chooseRandomAmbientScene() {
    if (!ambientScenesEnabled || !ambientSceneA || !ambientSceneB || ambientScenes.length < 1) return;
    const candidates = ambientScenes.map((_, index) => index).filter(index => index !== currentSceneIndex);
    const nextIndex = candidates[Math.floor(Math.random() * candidates.length)];
    const nextLayer = activeSceneLayer === ambientSceneA ? ambientSceneB : ambientSceneA;
    nextLayer.style.backgroundImage = `url("${ambientScenes[nextIndex].src}")`;
    nextLayer.dataset.sceneName = ambientScenes[nextIndex].name;
    nextLayer.classList.add('is-active');
    if (activeSceneLayer) activeSceneLayer.classList.remove('is-active');
    activeSceneLayer = nextLayer;
    currentSceneIndex = nextIndex;
  }

  function setSwitchState(button, enabled) {
    if (!button) return;
    button.setAttribute('aria-checked', String(Boolean(enabled)));
    const state = button.querySelector('.settings-switch-state');
    if (state) state.textContent = enabled ? 'On' : 'Off';
  }

  function refreshFloatingOverlaySetting() {
    if (!floatingOverlayToggle) return;
    if (!nativeBridge || typeof nativeBridge.isFloatingOverlayEnabled !== 'function'
      || typeof nativeBridge.canDrawFloatingOverlay !== 'function') {
      floatingOverlayToggle.disabled = true;
      setSwitchState(floatingOverlayToggle, false);
      if (floatingOverlayStatus) floatingOverlayStatus.textContent = 'Available in Android. Keep shortcuts over other apps while Melia is in use.';
      return;
    }
    let enabled = false;
    let permissionGranted = false;
    try {
      enabled = Boolean(nativeBridge.isFloatingOverlayEnabled());
      permissionGranted = Boolean(nativeBridge.canDrawFloatingOverlay());
    } catch { /* the native bridge may be unavailable while the WebView is starting */ }
    floatingOverlayToggle.disabled = false;
    setSwitchState(floatingOverlayToggle, enabled);
    if (floatingOverlayStatus) {
      floatingOverlayStatus.textContent = enabled && !permissionGranted
        ? 'Allow display over other apps in Android settings to finish setup.'
        : enabled
          ? 'Visible while Melia is active, even outside the app. Tap × to remove it.'
          : 'Show Talk, Tasks, Projects, and Settings shortcuts over other apps.';
    }
  }

  function nativeOverlayActivityState() {
    const state = app.dataset.state || 'idle';
    if (state === 'calling') return 'calling';
    if (requesting || imageRequesting || state === 'thinking') return 'working';
    if (listening || speaking || state === 'listening' || state === 'speaking') return 'conversation';
    return app.dataset.view === 'talk' ? 'conversation' : 'idle';
  }

  function syncNativeOverlayState() {
    if (!nativeBridge || typeof nativeBridge.setOverlayState !== 'function') return;
    const nextState = nativeOverlayActivityState();
    if (nextState === lastNativeOverlayState) return;
    lastNativeOverlayState = nextState;
    try { nativeBridge.setOverlayState(nextState); }
    catch {
      lastNativeOverlayState = null;
      /* native overlay is optional on non-Android builds */
    }
  }

  function setProfileMenuOpen(open, restoreFocus = false) {
    if (!profileMenu) return;
    profileMenu.hidden = !open;
    if (navBackdrop) navBackdrop.hidden = !open;
    profileMenuButton?.setAttribute('aria-expanded', String(open));
    profileMenuButton?.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    profileMenuButton?.setAttribute('title', open ? 'Close navigation' : 'Open navigation');
    document.body.classList.toggle('navigation-open', open);
    if (open) {
      window.setTimeout(() => profileMenu.querySelector('[role="menuitem"]')?.focus(), 0);
    } else if (restoreFocus && lastProfileTrigger?.isConnected) {
      lastProfileTrigger.focus({ preventScroll: true });
    }
  }

  function moveMenuFocus(menu, direction) {
    const items = [...menu.querySelectorAll('[role^="menuitem"]')].filter(item => !item.disabled && !item.hidden);
    if (!items.length) return;
    const current = items.indexOf(document.activeElement);
    const next = direction === 'last'
      ? items.length - 1
      : direction === 'first'
        ? 0
        : (current + direction + items.length) % items.length;
    items[next].focus();
  }

  function openQuickSettings() {
    setProfileMenuOpen(false);
    refreshFloatingOverlaySetting();
    updateReminderPermissionStatus();
    renderActivityLog();
    openDialog(quickSettingsDialog);
    window.setTimeout(() => reduceMotionToggle?.focus?.({ preventScroll: true }), 60);
  }

  function updateDayWidgetClock() {
    const now = new Date();
    if (dayWidgetDate) {
      dayWidgetDate.textContent = new Intl.DateTimeFormat('en-GB', {
        weekday: 'short', day: 'numeric', month: 'long', year: 'numeric'
      }).format(now);
      const dateKey = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      dayWidgetDate.dateTime = dateKey;
    }
    if (dayWidgetTime) {
      dayWidgetTime.textContent = new Intl.DateTimeFormat('en-GB', {
        hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
      }).format(now);
      dayWidgetTime.dateTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    }
  }

  function saveTaskFromForm() {
    const text = String(dayTaskInput?.value || '').trim();
    if (!text) {
      dayTaskInput?.focus();
      return false;
    }
    const parsedReminder = parseReminderFields(dayTaskReminderDate?.value, dayTaskReminderTime?.value);
    if (parsedReminder.error) {
      if (dayTaskFormStatus) dayTaskFormStatus.textContent = parsedReminder.error;
      showDayToast(parsedReminder.error);
      return false;
    }
    if (dayTaskFormStatus) dayTaskFormStatus.textContent = '';
    const added = addDayTask(text, parsedReminder.value);
    if (!added) return false;
    dayTaskInput.value = '';
    if (dayTaskReminderDate) dayTaskReminderDate.value = '';
    if (dayTaskReminderTime) dayTaskReminderTime.value = '';
    if (dayTaskReminderDetails) dayTaskReminderDetails.open = false;
    return true;
  }

  function startDayTaskRename(index, host) {
    const task = dayTasks[index];
    if (!task || !host) return;
    host.closest('.day-task-row')?.classList.add('is-renaming');
    const form = document.createElement('form');
    form.className = 'day-task-rename-form';
    const input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 120;
    input.value = task.text;
    input.setAttribute('aria-label', `Edit task: ${task.text}`);
    const initialFields = localDateTimeInputValues(task.reminderAt);
    const reminderFields = document.createElement('div');
    reminderFields.className = 'day-task-reminder-edit-fields';
    const dateLabel = document.createElement('label');
    dateLabel.textContent = 'Reminder date';
    const dateInput = document.createElement('input');
    dateInput.type = 'date';
    dateInput.value = initialFields.date;
    dateInput.setAttribute('aria-label', `Reminder date for ${task.text}`);
    dateLabel.append(dateInput);
    const timeLabel = document.createElement('label');
    timeLabel.textContent = 'Time';
    const timeInput = document.createElement('input');
    timeInput.type = 'time';
    timeInput.step = '60';
    timeInput.value = initialFields.time;
    timeInput.setAttribute('aria-label', `Reminder time for ${task.text}`);
    timeLabel.append(timeInput);
    reminderFields.append(dateLabel, timeLabel);
    const formStatus = document.createElement('span');
    formStatus.className = 'day-task-rename-status';
    formStatus.setAttribute('role', 'status');
    const save = document.createElement('button');
    save.type = 'submit';
    save.className = 'day-task-rename-save';
    save.textContent = 'Save';
    const cancel = document.createElement('button');
    cancel.type = 'button';
    cancel.className = 'day-task-rename-cancel';
    cancel.textContent = 'Cancel';
    form.append(input, reminderFields, formStatus, save, cancel);
    form.addEventListener('submit', event => {
      event.preventDefault();
      const nextText = String(input.value || '').trim().slice(0, 120);
      if (!nextText) {
        input.focus();
        return;
      }
      const sameReminder = dateInput.value === initialFields.date && timeInput.value === initialFields.time;
      let nextReminderAt = Number(task.reminderAt) || null;
      if (!sameReminder) {
        const parsedReminder = parseReminderFields(dateInput.value, timeInput.value);
        if (parsedReminder.error) {
          formStatus.textContent = parsedReminder.error;
          return;
        }
        nextReminderAt = parsedReminder.value;
      }
      const previousReminderAt = Number(task.reminderAt) || null;
      task.text = nextText;
      task.reminderAt = nextReminderAt;
      persistDayTasks();
      recordActivity('task_updated');
      if (previousReminderAt !== nextReminderAt) {
        if (nextReminderAt) {
          recordActivity('reminder_saved');
          syncTaskReminder(task, true);
          if (!reminderPermissionGranted()) requestReminderNotifications();
        } else {
          cancelTaskReminderNotification(task.id);
          recordActivity('reminder_removed');
        }
      } else {
        syncTaskReminder(task, false);
      }
      renderDayTasks();
      showDayToast('Task updated.');
    });
    cancel.addEventListener('click', () => renderDayTasks());
    host.replaceChildren(form);
    input.focus();
    input.select();
  }

  function renderTaskLabel(target, text) {
    const smileSuffix = ' 😊';
    if (!String(text).endsWith(smileSuffix)) {
      target.textContent = text;
      return;
    }
    target.append(document.createTextNode(String(text).slice(0, -smileSuffix.length)));
    target.append(document.createTextNode(' '));
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.classList.add('task-smile-emoji');
    svg.setAttribute('viewBox', '0 0 64 64');
    svg.setAttribute('role', 'img');
    svg.setAttribute('aria-label', 'smiling face');
    svg.innerHTML = '<defs><radialGradient id="task-smile-fill" cx="34%" cy="27%" r="74%"><stop offset="0" stop-color="#fff08a"/><stop offset=".62" stop-color="#ffc629"/><stop offset="1" stop-color="#f49b13"/></radialGradient></defs><circle cx="32" cy="32" r="29" fill="url(#task-smile-fill)" stroke="#e49a16" stroke-width="2"/><ellipse cx="22" cy="25" rx="3.1" ry="4.4" fill="#4b3213"/><ellipse cx="42" cy="25" rx="3.1" ry="4.4" fill="#4b3213"/><path d="M18 36c3.4 8 8.4 12 14 12s10.6-4 14-12c-4.2 3.1-8.8 4.7-14 4.7S22.2 39.1 18 36Z" fill="#713d1b"/><path d="M21 38c3.4 2 7.1 3 11 3s7.6-1 11-3c-2.6 5.9-6.3 8.9-11 8.9S23.6 43.9 21 38Z" fill="#fff5e7"/></svg>';
    target.append(svg);
  }

  function renderDayTasks() {
    if (!dayTaskList) return;
    updateDayWidgetClock();
    dayTaskList.replaceChildren();
    dayTasks.forEach((task, index) => {
      const row = document.createElement('div');
      row.className = `day-task-row${task.done ? ' is-done' : ''}${dayTaskEditing ? ' is-editing' : ''}`;
      row.setAttribute('role', 'listitem');

      const toggle = document.createElement('button');
      toggle.className = 'day-task-check';
      toggle.type = 'button';
      toggle.setAttribute('aria-pressed', String(task.done));
      toggle.setAttribute('aria-label', `${task.done ? 'Mark incomplete' : 'Complete'}: ${task.text}`);
      toggle.textContent = task.done ? '✓' : '';
      toggle.addEventListener('click', () => {
        const currentTask = dayTasks[index];
        if (!currentTask) return;
        currentTask.done = !currentTask.done;
        persistDayTasks();
        if (currentTask.done) {
          cancelTaskReminderNotification(currentTask.id);
          recordActivity('task_completed');
          if (currentTask.reminderAt && Number(currentTask.reminderAt) > Date.now()) recordActivity('reminder_cancelled');
        } else {
          syncTaskReminder(currentTask, false);
        }
        renderDayTasks();
      });

      const titleWrap = document.createElement('div');
      titleWrap.className = 'day-task-title-wrap';
      if (dayTaskEditing) {
        const edit = document.createElement('button');
        edit.className = 'day-task-edit-trigger';
        edit.type = 'button';
        edit.textContent = task.text;
        edit.setAttribute('aria-label', `Edit task: ${task.text}`);
        edit.addEventListener('click', () => startDayTaskRename(index, titleWrap));
        titleWrap.append(edit);
      } else {
        const title = document.createElement('span');
        title.className = 'day-task-text';
        renderTaskLabel(title, task.text);
        titleWrap.append(title);
      }
      if (task.reminderAt) {
        const reminderMeta = document.createElement('small');
        reminderMeta.className = 'day-task-reminder-meta';
        const reminderDateText = new Intl.DateTimeFormat('en-GB', {
          weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
        }).format(new Date(Number(task.reminderAt)));
        const reminderState = task.done
          ? 'Reminder cancelled'
          : Number(task.reminderAt) <= Date.now()
            ? 'Reminder time passed'
            : reminderPermissionGranted()
              ? 'Reminder'
              : 'Reminder saved · alerts off';
        reminderMeta.textContent = `${reminderState} · ${reminderDateText}`;
        titleWrap.append(reminderMeta);
      }
      row.append(toggle, titleWrap);

      if (dayTaskEditing) {
        const remove = document.createElement('button');
        remove.className = 'day-task-remove';
        remove.type = 'button';
        remove.textContent = 'Remove';
        remove.setAttribute('aria-label', `Remove task: ${task.text}`);
        remove.addEventListener('click', () => {
          const removedTask = dayTasks[index];
          if (removedTask) cancelTaskReminderNotification(removedTask.id);
          dayTasks.splice(index, 1);
          persistDayTasks();
          recordActivity('task_removed');
          renderDayTasks();
          showDayToast('Task removed.');
        });
        row.append(remove);
      }
      dayTaskList.append(row);
    });

    if (dayListMeta) {
      const open = dayTasks.filter(task => !task.done).length;
      dayListMeta.textContent = open === 0 ? 'All done' : `${open} open`;
      if (homeOpenTaskCount) homeOpenTaskCount.textContent = `${open} open ${open === 1 ? 'task' : 'tasks'}`;
    }
    if (dayDateLabel) dayDateLabel.textContent = 'TODAY';
  }

  function setDayTaskEditor(open) {
    dayTaskEditing = Boolean(open);
    if (dayTaskForm) dayTaskForm.hidden = !dayTaskEditing;
    if (dayManageTasksButton) dayManageTasksButton.setAttribute('aria-expanded', String(dayTaskEditing));
    document.querySelector('.task-widget-card')?.classList.toggle('is-editing', dayTaskEditing);
    renderDayTasks();
    if (dayTaskEditing) window.setTimeout(() => dayTaskInput?.focus(), 0);
  }

  function addDayTask(rawText, reminderAt = null) {
    const text = String(rawText || '').trim().slice(0, 120);
    if (!text) return false;
    const task = {
      id: makeLocalId('task'),
      text,
      done: false,
      reminderAt: Number.isFinite(Number(reminderAt)) && Number(reminderAt) > 0 ? Number(reminderAt) : null
    };
    dayTasks.unshift(task);
    persistDayTasks();
    recordActivity('task_added');
    if (task.reminderAt) {
      recordActivity('reminder_saved');
      syncTaskReminder(task, true);
      if (!reminderPermissionGranted()) requestReminderNotifications();
    }
    renderDayTasks();
    showDayToast(task.reminderAt ? 'Task and local reminder saved.' : 'Task added on this device.');
    return true;
  }

  function calendarDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  function calendarDateWithOffset(offset) {
    return new Date(calendarNow.getFullYear(), calendarNow.getMonth(), calendarNow.getDate() + offset);
  }

  if (!calendarHasSavedState) {
    [
      { offset: 0, time: '10:00', endTime: '11:00', title: 'Project Review', kind: 'sample' },
      { offset: 0, time: '12:00', endTime: '12:30', title: 'Lunch Time', kind: 'sample' }
    ].forEach(item => {
      const key = calendarDateKey(calendarDateWithOffset(item.offset));
      const entries = calendarEntries.get(key) || [];
      entries.push({ title: item.title, time: item.time, endTime: item.endTime, kind: item.kind });
      calendarEntries.set(key, entries);
    });
    persistCalendarEntries();
  }

  function formatCalendarTime(time) {
    const [hours, minutes] = String(time || '').split(':').map(Number);
    if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return String(time || '');
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
  }

  function renderCalendarWeekStrip() {
    if (!calendarWeekStrip) return;
    const selected = calendarSelectedDate;
    const weekStart = new Date(selected.getFullYear(), selected.getMonth(), selected.getDate() - selected.getDay());
    const todayKey = calendarDateKey(new Date());
    const selectedKey = calendarDateKey(selected);
    const weekdayLabels = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];
    const fragment = document.createDocumentFragment();

    for (let index = 0; index < 7; index += 1) {
      const date = new Date(weekStart.getFullYear(), weekStart.getMonth(), weekStart.getDate() + index);
      const key = calendarDateKey(date);
      const entries = calendarEntries.get(key) || [];
      const isToday = key === todayKey;
      const isSelected = key === selectedKey;
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `calendar-week-day${isToday ? ' is-today' : ''}${isSelected ? ' is-selected' : ''}${entries.length ? ' has-items' : ''}`;
      button.setAttribute('aria-pressed', String(isSelected));
      button.setAttribute('aria-label', `${new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(date)}${isToday ? ', today' : ''}${entries.length ? `, ${entries.length} ${entries.length === 1 ? 'event' : 'events'}` : ''}`);

      const dayName = document.createElement('span');
      dayName.className = 'calendar-week-day-name';
      dayName.textContent = weekdayLabels[date.getDay()];
      const dayNumber = document.createElement('span');
      dayNumber.className = 'calendar-week-day-number';
      dayNumber.textContent = String(date.getDate());
      button.append(dayName, dayNumber);
      button.addEventListener('click', () => {
        calendarSelectedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        calendarMonthCursor = new Date(date.getFullYear(), date.getMonth(), 1);
        renderCalendar();
      });
      fragment.append(button);
    }
    calendarWeekStrip.replaceChildren(fragment);
  }

  function setCalendarMonthExpanded(open) {
    if (!calendarScreen || !calendarMonthToggle) return;
    const expanded = Boolean(open);
    calendarScreen.classList.toggle('is-month-open', expanded);
    calendarMonthToggle.setAttribute('aria-expanded', String(expanded));
    if (calendarMonthToggleLabel) calendarMonthToggleLabel.textContent = expanded ? 'Hide month view' : 'Open month view';
  }

  function renderCalendar() {
    if (!calendarDays) return;
    const cursor = calendarMonthCursor;
    const monthYear = new Intl.DateTimeFormat(undefined, { month: 'long', year: 'numeric' });
    calendarMonthLabel.textContent = monthYear.format(cursor);
    const monthStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1);
    const daysInMonth = new Date(cursor.getFullYear(), cursor.getMonth() + 1, 0).getDate();
    const cellCount = Math.ceil((monthStart.getDay() + daysInMonth) / 7) * 7;
    const gridStart = new Date(cursor.getFullYear(), cursor.getMonth(), 1 - monthStart.getDay());
    const today = new Date();
    const todayKey = calendarDateKey(today);
    const selectedKey = calendarDateKey(calendarSelectedDate);
    renderCalendarWeekStrip();
    const grid = document.createDocumentFragment();

    for (let index = 0; index < cellCount; index += 1) {
      const date = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate() + index);
      const key = calendarDateKey(date);
      const entries = calendarEntries.get(key) || [];
      const isToday = key === todayKey;
      const isSelected = key === selectedKey;
      const isOutsideMonth = date.getMonth() !== cursor.getMonth();
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `calendar-day${isToday ? ' is-today' : ''}${isSelected ? ' is-selected' : ''}${isOutsideMonth ? ' is-outside-month' : ''}${entries.length ? ' has-items' : ''}`;
      button.setAttribute('aria-pressed', String(isSelected));
      const accessibleDate = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(date);
      button.setAttribute('aria-label', `${accessibleDate}${isToday ? ', today' : ''}${entries.length ? `, ${entries.length} ${entries.length === 1 ? 'event' : 'events'}` : ''}`);

      const number = document.createElement('span');
      number.className = 'calendar-day-number';
      number.textContent = String(date.getDate());
      button.append(number);
      button.addEventListener('click', () => {
        calendarSelectedDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());
        calendarMonthCursor = new Date(date.getFullYear(), date.getMonth(), 1);
        renderCalendar();
      });
      grid.append(button);
    }
    calendarDays.replaceChildren(grid);

    const weekday = new Intl.DateTimeFormat(undefined, { weekday: 'long' }).format(calendarSelectedDate);
    const selectedMonthDay = new Intl.DateTimeFormat(undefined, { month: 'long', day: 'numeric' }).format(calendarSelectedDate);
    calendarSelectedWeekday.textContent = weekday;
    calendarSelectedDayNumber.textContent = String(calendarSelectedDate.getDate());
    calendarSelectedDateLabel.textContent = selectedMonthDay;
    calendarSelectedDateLabel.dateTime = selectedKey;
    calendarAgendaTitle.textContent = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(calendarSelectedDate);

    const entries = [...(calendarEntries.get(selectedKey) || [])].sort((left, right) => left.time.localeCompare(right.time));
    calendarEventCount.textContent = !entries.length
      ? 'No events'
      : `${entries.length} ${entries.length === 1 ? 'event' : 'events'}`;

    const eventRows = document.createDocumentFragment();
    if (!entries.length) {
      const empty = document.createElement('li');
      empty.className = 'calendar-empty-day';
      const copy = document.createElement('span');
      copy.textContent = 'No events scheduled.';
      empty.append(copy);
      eventRows.append(empty);
    } else {
      entries.forEach(entry => {
        const row = document.createElement('li');
        row.className = 'calendar-event-row';
        const time = document.createElement('time');
        time.className = 'calendar-event-time';
        time.textContent = entry.endTime
          ? `${formatCalendarTime(entry.time)}–${formatCalendarTime(entry.endTime)}`
          : formatCalendarTime(entry.time);
        const copy = document.createElement('div');
        copy.className = 'calendar-event-copy';
        const title = document.createElement('strong');
        title.textContent = entry.title;
        copy.append(title);
        const chevron = document.createElement('span');
        chevron.className = 'calendar-event-chevron';
        chevron.setAttribute('aria-hidden', 'true');
        chevron.textContent = '›';
        row.append(copy, time, chevron);
        eventRows.append(row);
      });
    }
    calendarEventList.replaceChildren(eventRows);
  }

  function calendarTimeAfter(time, minutesToAdd = 60) {
    const [hours, minutes] = String(time || '09:00').split(':').map(Number);
    const total = ((hours * 60 + minutes + minutesToAdd) % 1440 + 1440) % 1440;
    return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  function setCalendarEventFormOpen(open) {
    if (!calendarEventForm) return;
    calendarEventForm.hidden = !open;
    calendarAddEventButton.hidden = open;
    if (open) {
      calendarEventTitle.value = '';
      calendarEventTime.value = '09:00';
      window.setTimeout(() => calendarEventTitle.focus(), 0);
    }
  }

  function changeCalendarMonth(amount) {
    const day = calendarSelectedDate.getDate();
    const nextMonth = new Date(calendarMonthCursor.getFullYear(), calendarMonthCursor.getMonth() + amount, 1);
    const lastDay = new Date(nextMonth.getFullYear(), nextMonth.getMonth() + 1, 0).getDate();
    calendarMonthCursor = nextMonth;
    calendarSelectedDate = new Date(nextMonth.getFullYear(), nextMonth.getMonth(), Math.min(day, lastDay));
    renderCalendar();
  }

  function setActiveView(view) {
    const activeView = ['home', 'calendar', 'tasks', 'talk', 'projects', 'ideas', 'approvals'].includes(view) ? view : 'home';
    if (profileMenu && !profileMenu.hidden) setProfileMenuOpen(false, true);

    const leavingCurrentMode = listening && (
      (taskCaptureMode && activeView !== 'tasks')
      || (!taskCaptureMode && activeView !== 'talk')
    );
    if (leavingCurrentMode) {
      stopListening();
      setMode('idle', taskCaptureMode ? 'Task voice entry stopped.' : 'Listening stopped.');
    }

    app.dataset.view = activeView;
    const talkScreen = document.querySelector('.home');
    const talkControls = document.querySelector('.controls');
    if (homeDashboardScreen) homeDashboardScreen.hidden = activeView !== 'home';
    if (calendarScreen) calendarScreen.hidden = activeView !== 'calendar';
    if (myDayScreen) myDayScreen.hidden = activeView !== 'tasks';
    if (projectsScreen) projectsScreen.hidden = activeView !== 'projects';
    if (ideasScreen) ideasScreen.hidden = activeView !== 'ideas';
    if (approvalsScreen) approvalsScreen.hidden = activeView !== 'approvals';
    if (talkScreen) talkScreen.hidden = activeView !== 'talk';
    if (talkControls) talkControls.hidden = activeView !== 'talk';

    document.querySelectorAll('[data-space-view]').forEach(button => {
      const active = button.dataset.spaceView === activeView;
      button.classList.toggle('is-active', active);
      if (active) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });

    if (activeView === 'tasks') {
      renderDayTasks();
      if (myDayScreen) myDayScreen.scrollTop = 0;
    }
    if (activeView === 'calendar') {
      renderCalendar();
      if (calendarScreen) calendarScreen.scrollTop = 0;
    }
    if (activeView === 'projects' && projectsScreen) projectsScreen.scrollTop = 0;
    if (activeView === 'ideas' && ideasScreen) ideasScreen.scrollTop = 0;
    if (activeView === 'approvals' && approvalsScreen) approvalsScreen.scrollTop = 0;
    syncNativeOverlayState();
  }

  function handleVoiceResult(rawText) {
    const text = String(rawText || '').trim();
    if (!text) {
      const wasTaskCapture = taskCaptureMode;
      taskCaptureMode = false;
      setMode('idle', wasTaskCapture ? 'I didn’t catch that. Try again or type the task.' : 'I didn’t catch that. Tap Talk to try again.');
      if (wasTaskCapture) showDayToast('I didn’t catch the task. You can type it instead.');
      return;
    }
    if (taskCaptureMode) {
      taskCaptureMode = false;
      if (dayTaskInput) dayTaskInput.value = text;
      const added = saveTaskFromForm();
      setMode('idle', added ? 'Task added on this device.' : 'Review the task reminder details before saving.');
      return;
    }
    void sendToMelia(text, 'voice');
  }

  function beginDayTaskVoice() {
    if (requesting || imageRequesting) {
      showDayToast('Please wait for the current reply to finish.');
      return;
    }
    if (listening) {
      if (taskCaptureMode) {
        stopListening();
        setMode('idle', 'Task voice entry stopped.');
        showDayToast('Voice entry stopped.');
      } else {
        showDayToast('Melia is already listening in Talk.');
      }
      return;
    }
    if (speaking) {
      if (nativeBridge && typeof nativeBridge.stopSpeaking === 'function') nativeBridge.stopSpeaking();
      else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      speaking = false;
      setMode('idle', 'Speech stopped. Tap the mic again to add a task.');
      return;
    }
    taskCaptureMode = true;
    showDayToast('Say the task; it stays on this device.');
    startListening();
  }

  function setMode(mode, message = null, persistent = false) {
    app.dataset.state = mode;
    const labels = { idle: 'Talk', listening: 'Stop', thinking: 'Thinking…', speaking: 'Stop' };
    talkLabel.textContent = labels[mode] || 'Talk';
    talkButton.setAttribute('aria-pressed', mode === 'listening' ? 'true' : 'false');
    talkButton.setAttribute('aria-label', mode === 'listening' || mode === 'speaking' ? 'Stop Melia' : 'Start talking to Melia');
    talkButton.disabled = mode === 'thinking';
    if (dayVoiceButton) {
      const taskListening = mode === 'listening' && taskCaptureMode;
      dayVoiceButton.setAttribute('aria-pressed', String(taskListening));
      dayVoiceButton.setAttribute('aria-label', taskListening ? 'Stop voice task entry' : 'Add a task by voice');
      dayVoiceButton.title = taskListening ? 'Stop voice task entry' : 'Add a task by voice';
    }
    if (message !== null) showStatus(message, persistent);
    syncNativeOverlayState();
  }

  function setPreview(speaker, text) {
    lastSpeaker.textContent = speaker;
    lastText.textContent = text;
    lastTurn.hidden = !text;
  }

  function appendMessage(kind, text) {
    const item = document.createElement('p');
    item.className = `chat-message chat-${kind}`;
    item.textContent = text;
    conversationLog.append(item);
    conversationLog.scrollTop = conversationLog.scrollHeight;
  }

  function appendGeneratedImage(dataUrl, prompt) {
    const figure = document.createElement('figure');
    figure.className = 'generated-image';
    const image = document.createElement('img');
    image.src = dataUrl;
    image.alt = `Generated image based on: ${prompt}`;
    image.loading = 'lazy';
    image.decoding = 'async';
    const caption = document.createElement('figcaption');
    caption.textContent = prompt;
    figure.append(image, caption);
    conversationLog.append(figure);
    conversationLog.scrollTop = conversationLog.scrollHeight;
  }

  function openDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
  }

  function closeDialog(dialog) {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else dialog.removeAttribute('open');
  }

  function openTextFallback() {
    openDialog(textDialog);
    window.setTimeout(() => messageInput.focus(), 60);
  }

  async function sendToMelia(rawText, source = 'text') {
    const message = String(rawText || '').trim();
    if (!message || requesting || imageRequesting) return;
    if (nativeBridge && !hasNativeSession()) {
      requireNativeAuth(() => { void sendToMelia(message, source); });
      return;
    }

    requesting = true;
    setPreview('You', message);
    appendMessage('user', message);
    setMode('thinking', 'Thinking…');

    try {
      let chatUrl = apiUrl('/api/chat');
      const headers = { 'Content-Type': 'application/json', Accept: 'application/json' };
      if (nativeBridge) {
        const config = supabaseConfig();
        if (!chatUrl || !config) throw new Error('Secure sign-in is not configured on this build.');
        headers.Authorization = `Bearer ${supabaseAccessToken}`;
        headers.apikey = config.publishableKey;
      } else {
        const healthResponse = await fetch('/api/health', { headers: { Accept: 'application/json' }, cache: 'no-store' });
        const health = await healthResponse.json().catch(() => ({}));
        modelConfigured = Boolean(healthResponse.ok && health.openRouterConfigured);
        if (!modelConfigured) {
          const notice = 'Replies aren’t available yet. Your message was not sent.';
          appendMessage('system', notice);
          setMode('idle', notice, true);
          return;
        }
      }

      const response = await fetch(chatUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify({ messages: [...chatHistory, { role: 'user', content: message }].slice(-16) })
      });
      const data = await response.json().catch(() => ({}));
      if (nativeBridge && response.status === 401) {
        supabaseAccessToken = '';
        supabaseExpiresAt = 0;
        throw new Error('Sign in to Melia again, then resend your message.');
      }
      if (!response.ok) throw new Error(data.message || 'Melia could not reply just now.');
      if (typeof data.reply !== 'string' || !data.reply.trim()) throw new Error('Melia returned an empty reply.');

      const reply = data.reply.trim();
      chatHistory = [...chatHistory, { role: 'user', content: message }, { role: 'assistant', content: reply }].slice(-16);
      appendMessage('assistant', reply);
      setPreview('Melia', reply);
      setMode('idle');
      speakReply(reply);
    } catch (error) {
      const messageForUser = error?.message || 'Could not reach Melia right now.';
      appendMessage('system', messageForUser);
      setMode('idle', messageForUser, true);
    } finally {
      requesting = false;
      if (app.dataset.state === 'thinking') setMode('idle');
      syncNativeOverlayState();
      if (source === 'text') {
        try { messageInput.focus({ preventScroll: true }); }
        catch { messageInput.focus(); }
      }
    }
  }

  async function generateImage() {
    const prompt = messageInput.value.trim();
    if (!prompt || imageRequesting || requesting) return;
    if (!nativeBridge) {
      const notice = 'Image generation is available in the signed-in Android app once connected.';
      appendMessage('system', notice);
      setMode('idle', notice, true);
      return;
    }
    if (!hasNativeSession()) {
      requireNativeAuth(() => { void generateImage(); });
      return;
    }

    const endpoint = imageApiUrl();
    const config = supabaseConfig();
    if (!endpoint || !config) {
      const notice = 'Image generation is not connected on this build yet.';
      appendMessage('system', notice);
      setMode('idle', notice, true);
      return;
    }

    imageRequesting = true;
    imageButton.disabled = true;
    appendMessage('user', `Create image: ${prompt}`);
    setPreview('You', `Image prompt: ${prompt}`);
    setMode('thinking', 'Creating image…');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Authorization: `Bearer ${supabaseAccessToken}`,
          apikey: config.publishableKey,
        },
        body: JSON.stringify({ prompt }),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        supabaseAccessToken = '';
        supabaseExpiresAt = 0;
        throw new Error('Sign in to Melia again, then try creating the image.');
      }
      if (!response.ok) throw new Error(data.message || 'Melia could not create that image just now.');
      if (typeof data.imageDataUrl !== 'string' || !data.imageDataUrl.startsWith('data:image/jpeg;base64,')) {
        throw new Error('The image service returned an invalid image.');
      }
      appendGeneratedImage(data.imageDataUrl, prompt);
      appendMessage('assistant', 'Your image is ready.');
      setPreview('Melia', 'Your image is ready.');
      messageInput.value = '';
      setMode('idle');
      speakReply('Your image is ready.');
    } catch (error) {
      const messageForUser = error?.message || 'Could not reach Melia’s image service.';
      appendMessage('system', messageForUser);
      setMode('idle', messageForUser, true);
    } finally {
      imageRequesting = false;
      imageButton.disabled = false;
      if (app.dataset.state === 'thinking') setMode('idle');
      syncNativeOverlayState();
      try { messageInput.focus({ preventScroll: true }); }
      catch { messageInput.focus(); }
    }
  }

  function speakReply(text) {
    if (nativeBridge && typeof nativeBridge.speak === 'function') {
      speaking = true;
      setMode('speaking', 'Melia is speaking…');
      nativeBridge.speak(text);
      return;
    }
    if (!('speechSynthesis' in window) || typeof SpeechSynthesisUtterance === 'undefined') {
      showStatus('Reply is ready on screen. Speech output is unavailable in this browser.', true);
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'en-GB';
    utterance.rate = 0.96;
    utterance.pitch = 1;
    utterance.onstart = () => {
      speaking = true;
      setMode('speaking', 'Melia is speaking…');
    };
    utterance.onend = () => {
      speaking = false;
      setMode('idle');
    };
    utterance.onerror = () => {
      speaking = false;
      setMode('idle', 'Reply is ready on screen; speech could not play.', true);
    };
    window.speechSynthesis.speak(utterance);
  }

  function stopListening() {
    if (nativeBridge && typeof nativeBridge.stopListening === 'function') {
      try { nativeBridge.stopListening(); } catch { /* already stopped */ }
    } else if (recognition) {
      try { recognition.stop(); } catch { /* already stopped */ }
    }
    listening = false;
    recognition = null;
    taskCaptureMode = false;
  }

  function startListening() {
    if (requesting || imageRequesting) return;
    if (listening) {
      const wasTaskCapture = taskCaptureMode;
      stopListening();
      setMode('idle', wasTaskCapture ? 'Task voice entry stopped.' : 'Listening stopped.');
      return;
    }
    if (speaking) {
      taskCaptureMode = false;
      if (nativeBridge && typeof nativeBridge.stopSpeaking === 'function') nativeBridge.stopSpeaking();
      else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      speaking = false;
      setMode('idle', 'Speech stopped.');
      return;
    }

    window.clearTimeout(statusTimer);
    statusMessage.hidden = true;
    handledRecognition = false;

    if (nativeBridge && typeof nativeBridge.startListening === 'function') {
      listening = true;
      setMode('listening', 'Listening…');
      try { nativeBridge.startListening(); }
      catch {
        listening = false;
        taskCaptureMode = false;
        setMode('idle', 'Could not start Android speech recognition. Check microphone permission.', true);
      }
      return;
    }

    if (!SpeechRecognition) {
      const wasTaskCapture = taskCaptureMode;
      taskCaptureMode = false;
      setMode('idle', 'Voice input is not available in this browser. Use Type instead.', true);
      if (wasTaskCapture) {
        showDayToast('Voice input is unavailable here. Type the task instead.');
        if (dayTaskInput) dayTaskInput.focus();
      } else {
        openTextFallback();
      }
      return;
    }

    let finalTranscript = '';
    try {
      recognition = new SpeechRecognition();
      recognition.lang = 'en-GB';
      recognition.continuous = false;
      recognition.interimResults = true;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        listening = true;
        setMode('listening', 'Listening…');
      };
      recognition.onresult = event => {
        let interimTranscript = '';
        for (let index = event.resultIndex; index < event.results.length; index += 1) {
          const transcript = event.results[index]?.[0]?.transcript || '';
          if (event.results[index].isFinal) finalTranscript += `${transcript} `;
          else interimTranscript += transcript;
        }
        const preview = (finalTranscript || interimTranscript).trim();
        if (preview) setPreview('You', preview);
        if (interimTranscript.trim()) showStatus(`Listening… ${interimTranscript.trim()}`);
        if (finalTranscript.trim() && !handledRecognition) {
          handledRecognition = true;
          listening = false;
          try { recognition.stop(); } catch { /* recognition may already be ending */ }
          handleVoiceResult(finalTranscript);
        }
      };
      recognition.onerror = event => {
        listening = false;
        const wasTaskCapture = taskCaptureMode;
        if (handledRecognition || event.error === 'aborted') {
          if (event.error === 'aborted') taskCaptureMode = false;
          return;
        }
        taskCaptureMode = false;
        const messages = {
          'not-allowed': 'Microphone permission was denied. Enable it in browser settings and try again.',
          'service-not-allowed': 'This browser does not allow speech recognition here.',
          'no-speech': wasTaskCapture ? 'I didn’t catch a task. Type it or try again.' : 'I didn’t hear anything. Tap Talk to try again.',
          network: 'The browser speech service is unavailable. Try Type instead.'
        };
        const errorMessage = messages[event.error] || 'Voice input stopped. You can try again or type instead.';
        setMode('idle', errorMessage, true);
        if (wasTaskCapture) showDayToast(errorMessage);
      };
      recognition.onend = () => {
        listening = false;
        recognition = null;
        if (!handledRecognition) taskCaptureMode = false;
        if (!handledRecognition && !requesting) setMode('idle');
      };
      recognition.start();
    } catch {
      listening = false;
      recognition = null;
      taskCaptureMode = false;
      setMode('idle', 'Could not start the microphone. Check browser permission and try again.', true);
    }
  }

  window.meliaNativeSpeechPartial = text => {
    const partial = String(text || '').trim();
    if (partial) {
      setPreview('You', partial);
      showStatus(`Listening… ${partial}`);
    }
  };
  window.meliaNativeSpeechResult = text => {
    const transcript = String(text || '').trim();
    listening = false;
    handledRecognition = true;
    if (transcript) setPreview('You', transcript);
    handleVoiceResult(transcript);
  };
  window.meliaNativeSpeechError = message => {
    listening = false;
    const wasTaskCapture = taskCaptureMode;
    taskCaptureMode = false;
    const rawMessage = String(message || 'Android speech recognition stopped.');
    const errorMessage = wasTaskCapture && rawMessage.includes('Tap Talk')
      ? 'I didn’t catch a task. Try again or type it instead.'
      : rawMessage;
    setMode('idle', errorMessage, true);
    if (wasTaskCapture) showDayToast(errorMessage);
  };
  window.meliaNativeSpeechComplete = () => {
    speaking = false;
    setMode('idle');
  };
  window.meliaNativeTtsError = () => {
    speaking = false;
    setMode('idle', 'Reply is ready on screen; Android speech output could not play.', true);
  };

  window.meliaFloatingOverlayChanged = () => refreshFloatingOverlaySetting();
  window.meliaNativeReminderPermissionChanged = (allowed, blocked = false, promptResult = false) => {
    window.meliaReminderPermissionDenied = Boolean(blocked);
    updateReminderPermissionStatus();
    renderDayTasks();
    syncAllTaskReminders(Boolean(promptResult && allowed));
    if (promptResult) {
      showDayToast(allowed
        ? 'Notifications enabled for local reminders.'
        : 'Reminder saved, but notifications are off.');
    }
  };
  window.meliaHandleOverlayAction = action => {
    const destination = String(action || '').trim().toLowerCase();
    if (destination === 'settings') {
      openQuickSettings();
      window.setTimeout(() => floatingOverlayToggle?.focus?.({ preventScroll: true }), 60);
      return;
    }
    if (['talk', 'calendar', 'tasks', 'projects'].includes(destination)) setActiveView(destination);
  };

  imageButton.hidden = !nativeBridge;
  imageButton.addEventListener('click', () => requireNativeAuth(() => { void generateImage(); }));
  talkButton.addEventListener('click', () => requireNativeAuth(() => { taskCaptureMode = false; startListening(); }));
  dayTaskForm.addEventListener('submit', event => {
    event.preventDefault();
    saveTaskFromForm();
  });
  dayManageTasksButton?.addEventListener('click', () => setDayTaskEditor(true));
  dayDoneButton?.addEventListener('click', () => {
    const pendingTask = String(dayTaskInput?.value || '').trim();
    if (pendingTask && !saveTaskFromForm()) return;
    setDayTaskEditor(false);
    setActiveView('home');
  });
  dayVoiceButton.addEventListener('click', beginDayTaskVoice);
  document.getElementById('calendarPreviousMonth')?.addEventListener('click', () => changeCalendarMonth(-1));
  document.getElementById('calendarNextMonth')?.addEventListener('click', () => changeCalendarMonth(1));
  calendarMonthToggle?.addEventListener('click', () => {
    setCalendarMonthExpanded(!calendarScreen.classList.contains('is-month-open'));
  });
  document.getElementById('calendarTodayButton')?.addEventListener('click', () => {
    const now = new Date();
    calendarSelectedDate = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    calendarMonthCursor = new Date(now.getFullYear(), now.getMonth(), 1);
    setCalendarMonthExpanded(false);
    renderCalendar();
  });
  calendarAddEventButton?.addEventListener('click', () => setCalendarEventFormOpen(true));
  calendarCancelEventButton?.addEventListener('click', () => setCalendarEventFormOpen(false));
  calendarEventForm?.addEventListener('submit', event => {
    event.preventDefault();
    const title = String(calendarEventTitle.value || '').trim().slice(0, 100);
    if (!title) return;
    const key = calendarDateKey(calendarSelectedDate);
    const entries = calendarEntries.get(key) || [];
    const time = calendarEventTime.value || '09:00';
    entries.push({ title, time, endTime: calendarTimeAfter(time), kind: 'local' });
    calendarEntries.set(key, entries);
    persistCalendarEntries();
    recordActivity('calendar_item_added');
    setCalendarEventFormOpen(false);
    renderCalendar();
    showDayToast('Event added.');
  });
  document.querySelectorAll('[data-space-view]').forEach(button => {
    button.addEventListener('click', () => setActiveView(button.dataset.spaceView));
  });
  document.querySelectorAll('[data-idea-task]').forEach(button => {
    button.addEventListener('click', () => {
      const task = String(button.dataset.ideaTask || '').trim();
      if (addDayTask(task)) setActiveView('tasks');
    });
  });
  document.querySelectorAll('[data-approval-action]').forEach(button => {
    button.addEventListener('click', () => {
      const card = button.closest('.approval-card');
      if (!card || card.dataset.resolved) return;
      const approved = button.dataset.approvalAction === 'allow';
      card.dataset.resolved = approved ? 'allowed' : 'denied';
      card.classList.add(approved ? 'is-approved' : 'is-denied');
      card.querySelectorAll('[data-approval-action]').forEach(choice => { choice.disabled = true; });
      const result = card.querySelector('.approval-result');
      const isPurchase = card.dataset.approvalKind === 'purchase';
      if (result) {
        result.textContent = approved
          ? (isPurchase ? 'Allowed in this demo only — no purchase was made.' : 'Approved in this demo only — no email was sent.')
          : (isPurchase ? 'Declined in this demo only — no purchase was made.' : 'Declined in this demo only — no email was sent.');
      }
      recordActivity('sample_approval');
      showDayToast(approved ? 'Demo approval saved in this tab only.' : 'Demo request declined in this tab only.');
    });
  });
  function activateProfileMenu(event) {
    if (!profileMenu || !profileMenuButton) return;
    event.preventDefault();
    event.stopPropagation();
    if (profileMenu.hidden) {
      lastProfileTrigger = profileMenuButton;
      setProfileMenuOpen(true);
    } else {
      setProfileMenuOpen(false, true);
    }
  }
  // Use the button's single native click activation for mouse, touch, keyboard,
  // and accessibility services. Avoid pointerup + synthetic-click double toggles.
  profileMenuButton?.addEventListener('click', activateProfileMenu);
  closeProfileMenuButton?.addEventListener('click', () => setProfileMenuOpen(false, true));
  navBackdrop?.addEventListener('click', () => setProfileMenuOpen(false, true));
  profileQuickSettingsButton?.addEventListener('click', () => openQuickSettings());
  profileTransparencyButton?.addEventListener('click', () => {
    setProfileMenuOpen(false);
    openDialog(updatesDialog);
  });
  profileCallInfoButton?.addEventListener('click', () => {
    setProfileMenuOpen(false);
    openDialog(callDialog);
  });
  quickTransparencyButton?.addEventListener('click', () => {
    closeDialog(quickSettingsDialog);
    openDialog(updatesDialog);
  });
  enableRemindersButton?.addEventListener('click', () => requestReminderNotifications());
  clearActivityLogButton?.addEventListener('click', () => {
    if (!window.confirm('Clear the recent activity stored on this device?')) return;
    activityEvents.splice(0, activityEvents.length);
    try { window.localStorage.removeItem(ACTIVITY_STORAGE_KEY); } catch { /* storage may be unavailable */ }
    renderActivityLog();
  });

  profileMenu?.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') { event.preventDefault(); moveMenuFocus(profileMenu, 1); }
    if (event.key === 'ArrowUp') { event.preventDefault(); moveMenuFocus(profileMenu, -1); }
    if (event.key === 'Home') { event.preventDefault(); moveMenuFocus(profileMenu, 'first'); }
    if (event.key === 'End') { event.preventDefault(); moveMenuFocus(profileMenu, 'last'); }
  });
  document.addEventListener('pointerdown', event => {
    const target = event.target;
    if (profileMenu && !profileMenu.hidden && !profileMenu.contains(target)
      && !profileMenuButton?.contains(target)) {
      setProfileMenuOpen(false);
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      if (profileMenu && !profileMenu.hidden) setProfileMenuOpen(false, true);
    }
  });
  ambientScenesToggle?.addEventListener('click', () => {
    ambientScenesEnabled = ambientScenesToggle.getAttribute('aria-checked') !== 'true';
    setSwitchState(ambientScenesToggle, ambientScenesEnabled);
    document.body.classList.toggle('ambient-scenes-off', !ambientScenesEnabled);
  });
  ambientScenes.forEach(scene => {
    const image = new Image();
    image.src = scene.src;
  });
  chooseRandomAmbientScene();
  setSwitchState(ambientScenesToggle, ambientScenesEnabled);

  reduceMotionToggle?.addEventListener('click', () => {
    reduceMotionEnabled = reduceMotionToggle.getAttribute('aria-checked') !== 'true';
    setSwitchState(reduceMotionToggle, reduceMotionEnabled);
    document.documentElement.classList.toggle('force-reduced-motion', reduceMotionEnabled);
  });
  floatingOverlayToggle?.addEventListener('click', () => {
    if (!nativeBridge || typeof nativeBridge.setFloatingOverlayEnabled !== 'function') return;
    const enabled = floatingOverlayToggle.getAttribute('aria-checked') !== 'true';
    setSwitchState(floatingOverlayToggle, enabled);
    if (floatingOverlayStatus) {
      floatingOverlayStatus.textContent = enabled
        ? 'Opening Android overlay access…'
        : 'Floating shortcuts are off.';
    }
    try { nativeBridge.setFloatingOverlayEnabled(enabled); }
    catch {
      if (floatingOverlayStatus) floatingOverlayStatus.textContent = 'Could not update overlay access. Try again.';
    }
    window.setTimeout(refreshFloatingOverlaySetting, 350);
  });
  setSwitchState(reduceMotionToggle, reduceMotionEnabled);
  document.documentElement.classList.toggle('force-reduced-motion', reduceMotionEnabled);
  renderDayTasks();
  renderActivityLog();
  updateReminderPermissionStatus();
  syncAllTaskReminders();
  window.setInterval(updateDayWidgetClock, 30_000);
  renderCalendar();
  if (homeTodayLabel) homeTodayLabel.textContent = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date()).toUpperCase();
  refreshFloatingOverlaySetting();
  setActiveView('home');
  textInsteadButton.addEventListener('click', () => requireNativeAuth(openTextFallback));
  authForm.addEventListener('submit', event => {
    event.preventDefault();
    void signInToMelia();
  });
  updatesButton.addEventListener('click', () => openDialog(updatesDialog));

  messageForm.addEventListener('submit', event => {
    event.preventDefault();
    const text = messageInput.value.trim();
    if (!text || requesting || imageRequesting) return;
    messageInput.value = '';
    void sendToMelia(text, 'text');
  });

  document.querySelectorAll('[data-close-dialog]').forEach(button => {
    button.addEventListener('click', () => {
      const dialog = document.getElementById(button.dataset.closeDialog);
      closeDialog(dialog);
      if (dialog === authDialog) pendingAuthAction = null;
    });
  });
  authDialog.addEventListener('cancel', () => { pendingAuthAction = null; });
  document.querySelectorAll('dialog.modal').forEach(dialog => {
    dialog.addEventListener('click', event => {
      if (event.target === dialog) closeDialog(dialog);
    });
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (listening) stopListening();
      if (speaking) {
        if (nativeBridge && typeof nativeBridge.stopSpeaking === 'function') nativeBridge.stopSpeaking();
        else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
        speaking = false;
      }
      if (!requesting) setMode('idle');
    } else {
      updateReminderPermissionStatus();
      syncAllTaskReminders();
    }
  });
  window.addEventListener('pagehide', () => {
    if (listening) stopListening();
    if (nativeBridge && typeof nativeBridge.stopSpeaking === 'function') nativeBridge.stopSpeaking();
    else if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    supabaseAccessToken = '';
    supabaseExpiresAt = 0;
  });

  function playSplashOnce() {
    if (!splash) return;
    let seen = false;
    try {
      seen = sessionStorage.getItem('melia-splash-seen') === '1';
      sessionStorage.setItem('melia-splash-seen', '1');
    } catch { /* session storage may be unavailable */ }
    if (seen) {
      splash.remove();
      return;
    }
    const reducedMotion = Boolean(window.matchMedia?.('(prefers-reduced-motion: reduce)')?.matches);
    window.setTimeout(() => {
      splash.classList.add('is-hidden');
      window.setTimeout(() => splash.remove(), 420);
    }, reducedMotion ? 520 : 1450);
  }

  if (!nativeBridge && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
    window.addEventListener('load', () => navigator.serviceWorker.register('/sw.js').catch(() => {}), { once: true });
  }

  playSplashOnce();
})();
