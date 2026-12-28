// Loads OpenCV.js (about 10 MB) as a plain <script> the first time it is needed, then waits until it is ready.
//
// Why a script tag and not `import()`: the OpenCV module object is "thenable" (it has a .then method).
// Awaiting a dynamic import of it makes the browser keep resolving it forever and freezes the page.
// We never pass the cv object itself to resolve(). It is always wrapped in { cv }.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type CV = any;

let loading: Promise<{ cv: CV }> | null = null;

function injectScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = src; s.async = true;
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Could not download the image engine. Check your connection and try again.'));
    document.head.appendChild(s);
  });
}

export function loadCv(): Promise<{ cv: CV }> {
  loading ??= (async () => {
    const w = window as unknown as { cv?: CV };
    if (!w.cv) await injectScript(`${import.meta.env.BASE_URL}vendor/${__OPENCV_FILE__}`);
    const start = Date.now();
    // Poll instead of awaiting the thenable. Ready once cv.Mat exists.
    await new Promise<void>((resolve, reject) => {
      const check = () => {
        const cv = w.cv;
        if (cv && cv.Mat) return resolve();
        if (Date.now() - start > 60000) return reject(new Error('The image engine took too long to start.'));
        setTimeout(check, 100);
      };
      check();
    });
    return { cv: w.cv };
  })();
  loading.catch(() => { loading = null; }); // allow a retry after a failure
  return loading;
}
