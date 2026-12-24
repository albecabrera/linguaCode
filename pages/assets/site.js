// Share dialog: public link and QR code for each exercise.
(() => {
  const dialog = document.querySelector('#share');
  const urlInput = document.querySelector('#url');
  const copyButton = document.querySelector('#copy');

  document.querySelectorAll('[data-share]').forEach((button) => button.addEventListener('click', () => {
    const url = new URL(button.dataset.share, location.href).href;
    urlInput.value = url;
    copyButton.textContent = 'Link kopieren';
    copyButton.className = '';
    const code = qrcode(0, 'M');
    code.addData(url);
    code.make();
    document.querySelector('#qr').src = code.createDataURL(6, 0);
    dialog.showModal();
  }));
  document.querySelector('.close').addEventListener('click', () => dialog.close());
  // A click on the backdrop reaches the dialog itself, outside its box.
  dialog.onclick = (event) => {
    const box = dialog.getBoundingClientRect();
    const inside = event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom;
    if (event.target === dialog && !inside) dialog.close();
  };
  copyButton.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(urlInput.value);
      copyButton.textContent = 'Kopiert';
      copyButton.className = 'done';
    } catch {
      urlInput.select();
      copyButton.textContent = 'Link ist markiert: jetzt kopieren';
    }
  });
})();
