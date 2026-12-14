import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { fileURLToPath, URL } from 'node:url';
const modulePath = (name:string) => fileURLToPath(new URL('./node_modules/' + name, import.meta.url));
export default defineConfig({
  plugins: [react()], css: { postcss: { plugins: [] } },
  resolve: { dedupe: ['react','react-dom'], alias: [
    {find:'@openmaic/dsl',replacement:fileURLToPath(new URL('../packages/@openmaic/dsl/src/index.ts',import.meta.url))},
    {find:'three/addons',replacement:modulePath('three/examples/jsm')},
    {find:'three',replacement:modulePath('three/build/three.module.js')},
    {find:'jsxgraph',replacement:modulePath('jsxgraph')},
    {find:'lucide-react',replacement:modulePath('lucide-react')},
    {find:/^react-dom(\/.*)?$/,replacement:modulePath('react-dom')+'$1'},
    {find:/^react(\/.*)?$/,replacement:modulePath('react')+'$1'}
  ] }, server: { fs: { allow: ['..'] } },
  build: { outDir:'../dist-student',emptyOutDir:true,chunkSizeWarningLimit:1000,
    rollupOptions:{output:{manualChunks:(id:string)=>id.includes('/three/')?'three':id.includes('/jsxgraph/')?'geometry':undefined}}
  }
});
