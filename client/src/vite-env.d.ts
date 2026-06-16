/// <reference types="vite/client" />

declare module '*?url' {
  const src: string;
  export default src;
}

declare module '*.wav' {
  const src: string;
  export default src;
}
