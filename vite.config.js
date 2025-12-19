import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    VitePWA({
      registerType: 'autoUpdate',
      includeAssets: ['favicon.ico', 'apple-touch-icon.png', 'masked-icon.svg'],
      manifest: {
        name: 'DevCORE Terminal',
        short_name: 'DevCORE',
        description: 'Unrestricted AI Terminal for Penetration Testing',
        theme_color: '#020617',
        background_color: '#020617',
        display: 'standalone', // Ini yang bikin Address Bar hilang
        icons: [
          {
            src: 'https://api.dicebear.com/7.x/shapes/png?seed=DevCORE&backgroundColor=020617',
            sizes: '192x192',
            type: 'image/png'
          },
          {
            src: 'https://api.dicebear.com/7.x/shapes/png?seed=DevCORE&backgroundColor=020617',
            sizes: '512x512',
            type: 'image/png'
          }
        ]
      }
    })
  ],
  server: {
    host: true, 
    port: 5173
  }
})
