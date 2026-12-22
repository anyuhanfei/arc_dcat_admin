import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';

// App 预览台（Vue H5）：源码 resources/dev-console，构建产物 public/dev-console
export default defineConfig({
    root: fileURLToPath(new URL('./resources/dev-console', import.meta.url)),
    base: '/dev-console/',
    plugins: [vue()],
    resolve: {
        alias: {
            '@': fileURLToPath(new URL('./resources/dev-console/src', import.meta.url)),
        },
    },
    build: {
        outDir: fileURLToPath(new URL('./public/dev-console', import.meta.url)),
        emptyOutDir: true,
        target: 'es2020',
        chunkSizeWarningLimit: 1200,
    },
    server: {
        port: 5179,
        proxy: {
            '/api': 'http://local.dcat.admin',
            '/docs': 'http://local.dcat.admin',
        },
    },
});
