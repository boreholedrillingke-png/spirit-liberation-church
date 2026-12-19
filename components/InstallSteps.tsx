const Share = () => (
  <svg className="shareic" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-label="Share"><path d="M12 15V3M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1" /></svg>
);

export function IphoneSteps() {
  return (
    <ol className="steps">
      <li>Open this website in <b>Safari</b> (the blue compass). Chrome and other browsers on iPhone may not show the option.</li>
      <li>Tap the <b>Share</b> button <Share /> at the bottom of the screen.</li>
      <li>Scroll down and tap <b>Add to Home Screen</b>.</li>
      <li>Tap <b>Add</b>. The church icon is now on your home screen.</li>
    </ol>
  );
}

export function AndroidSteps() {
  return (
    <ol className="steps">
      <li>Open this website in <b>Chrome</b>.</li>
      <li>Tap <b>Install the app</b> when the gold button appears at the bottom. If it does not, tap the <b>⋮</b> menu, then <b>Install app</b> or <b>Add to Home screen</b>.</li>
      <li>Tap <b>Install</b>. The church icon is now on your home screen.</li>
    </ol>
  );
}
