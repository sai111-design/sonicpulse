window.addEventListener('error', e => {
  document.getElementById('output').innerHTML =
    '<span class="fail">LOAD ERROR: ' + e.message + '<br>' + (e.filename || '') + ':' + e.lineno + '</span>';
});
window.addEventListener('unhandledrejection', e => {
  document.getElementById('output').innerHTML =
    '<span class="fail">UNHANDLED REJECTION: ' + (e.reason?.message || e.reason) + '</span>';
});
setTimeout(() => {
  const out = document.getElementById('output');
  if (out && out.textContent.includes('Running')) {
    out.innerHTML = '<span class="fail">TIMEOUT (8s): Module did not complete.<br>Open DevTools → Console for import errors.</span>';
  }
}, 8000);
