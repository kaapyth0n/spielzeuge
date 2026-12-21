// The renderer and voice checks read the script in Vite's Node environment.
// The game only needs the original captions. Leave the studio copy out of
// the browser bundle, especially the spelled-out numbers and key names.
export const forRecording = import.meta.env?.SSR ?? true
