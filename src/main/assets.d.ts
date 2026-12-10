/** electron-vite copies a `?asset` import next to the main bundle and resolves it to that file's path. */
declare module '*?asset' {
  const path: string;
  export default path;
}
