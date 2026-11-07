const checkButton = document.querySelector('#check-button');
const checkMessage = document.querySelector('#check-message');
const heartbeatValue = document.querySelector('#heartbeat-value');
const heartbeatNote = document.querySelector('#heartbeat-note');
const statusBadge = document.querySelector('#status-badge');

checkButton.addEventListener('click', () => {
  checkButton.disabled = true;
  checkButton.textContent = 'Checking...';
  checkMessage.textContent = 'Saver is checking the sample reading.';
  statusBadge.textContent = 'Checking';
  statusBadge.classList.remove('ready');

  window.setTimeout(() => {
    heartbeatValue.textContent = '72';
    heartbeatNote.textContent = 'Sample reading only. No real sensor is connected.';
    checkMessage.textContent = 'Check complete. A trusted person should still confirm the user is okay.';
    statusBadge.textContent = 'Check complete';
    statusBadge.classList.add('ready');
    checkButton.disabled = false;
    checkButton.textContent = 'Run again';
  }, 900);
});
