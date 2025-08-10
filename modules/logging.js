// Logging helpers module

export function readLogs() {
  try {
    return JSON.parse(localStorage.getItem('taskLogs') || '[]');
  } catch (e) {
    return [];
  }
}

export function writeLogs(logs) {
  localStorage.setItem('taskLogs', JSON.stringify(logs));
}

export function logResult(entry) {
  const logs = readLogs();
  logs.push(entry);
  writeLogs(logs);
}

export function exportLogs() {
  const data = readLogs();
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'task-logs.json';
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}