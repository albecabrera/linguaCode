'use strict';

const url = document.querySelector('#lesson-url');
const qr = document.querySelector('#lesson-qr');
if (url && qr && typeof qrcode === 'function') {
  const publicUrl = 'https://' + url.textContent.trim();
  const code = qrcode(0, 'M');
  code.addData(publicUrl);
  code.make();
  qr.src = code.createDataURL(5);
  qr.hidden = false;
}
