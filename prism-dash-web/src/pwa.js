if (window.isSecureContext && 'serviceWorker' in navigator) {
  const worker = new URL('./sw.js', document.baseURI);
  navigator.serviceWorker.register(worker, { updateViaCache: 'none' }).catch(error => {
    console.warn('Prism Dash offline setup failed.', error);
  });
}
