const dialog = document.querySelector('#case-dialog');
const caseContent = document.querySelector('#case-content');
let opener;
let releaseVideo;

function attachVideo(video) {
  const { stream, file } = video.dataset;
  let hls = window.Hls?.isSupported() ? new window.Hls({ maxBufferLength: 16 }) : null;

  const useFile = () => {
    video.removeEventListener('error', useFile);
    hls?.destroy();
    hls = null;
    video.src = file;
  };

  if (hls) {
    hls.on(window.Hls.Events.ERROR, (_event, data) => {
      if (data.fatal) useFile();
    });
    hls.loadSource(stream);
    hls.attachMedia(video);
  } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
    video.addEventListener('error', useFile, { once: true });
    video.src = stream;
  } else {
    useFile();
  }

  return () => {
    video.removeEventListener('error', useFile);
    video.pause();
    hls?.destroy();
    video.removeAttribute('src');
    video.load();
  };
}

document.querySelectorAll('[data-open]').forEach((button) => {
  button.addEventListener('click', () => {
    opener = button;
    const template = document.getElementById(button.dataset.open);
    caseContent.replaceChildren(template.content.cloneNode(true));
    dialog.showModal();
    dialog.scrollTop = 0;
    document.body.classList.add('dialog-open');
    const video = caseContent.querySelector('video[data-stream]');
    if (video) releaseVideo = attachVideo(video);
  });
});

dialog.addEventListener('click', (event) => {
  if (event.target !== dialog) return;
  const box = dialog.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right ||
      event.clientY < box.top || event.clientY > box.bottom) dialog.close();
});

dialog.addEventListener('close', () => {
  releaseVideo?.();
  releaseVideo = undefined;
  caseContent.replaceChildren();
  document.body.classList.remove('dialog-open');
  opener?.focus({ preventScroll: true });
});

const copyEmail = document.querySelector('#copy-email');
const emailLink = document.querySelector('.email');
const copyStatus = document.querySelector('#copy-status');
copyEmail.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(emailLink.textContent.trim());
    copyStatus.textContent = '邮箱已复制';
  } catch {
    const selection = window.getSelection();
    const range = document.createRange();
    range.selectNodeContents(emailLink);
    selection.removeAllRanges();
    selection.addRange(range);
    copyStatus.textContent = '已选中邮箱，可手动复制';
  }
});
