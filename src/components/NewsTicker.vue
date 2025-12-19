<template>
  <div class="ticker-wrap" v-if="news.length > 0">
    <div class="ticker-title retro-font"><i class="fas fa-satellite-dish blink"></i> INTEL FEED</div>
    <div class="ticker">
      <div class="ticker-item" v-for="(item, index) in news" :key="index">
        <span class="news-time">[{{ item.time }}]</span>
        <a :href="item.link" target="_blank" class="news-link">{{ item.title }}</a>
        <span class="separator">///</span>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';

const news = ref([]);

// Simulasi Feed atau Fetch Real RSS to JSON
const fetchNews = async () => {
    try {
        // Menggunakan RSS2JSON public API untuk mengambil feed TheHackerNews
        const res = await fetch('https://api.rss2json.com/v1/api.json?rss_url=https://feeds.feedburner.com/TheHackersNews');
        const data = await res.json();
        
        if(data.items) {
            news.value = data.items.map(item => ({
                title: item.title.toUpperCase(),
                link: item.link,
                time: new Date(item.pubDate).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})
            }));
        }
    } catch(e) {
        // Fallback jika API limit
        news.value = [
            { title: "ZERO-DAY VULNERABILITY DETECTED IN WINDOWS KERNEL", time: "NOW", link: "#" },
            { title: "NEW RANSOMWARE GROUP TARGETING FINANCIAL SECTOR", time: "10:00", link: "#" },
            { title: "DEVCORE SYSTEM V2.3 STABLE RELEASE DEPLOYED", time: "SYSTEM", link: "#" }
        ];
    }
};

onMounted(() => {
    fetchNews();
    setInterval(fetchNews, 60000 * 10); // Refresh tiap 10 menit
});
</script>

<style scoped>
.ticker-wrap {
  position: fixed;
  bottom: 0;
  left: 0;
  width: 100%;
  height: 30px;
  background-color: #020617;
  border-top: 1px solid var(--primary);
  display: flex;
  align-items: center;
  overflow: hidden;
  z-index: 9999;
  font-family: 'Fira Code', monospace;
  font-size: 0.7rem;
}

.ticker-title {
  background: var(--primary);
  color: white;
  padding: 0 15px;
  height: 100%;
  display: flex;
  align-items: center;
  font-weight: bold;
  z-index: 2;
  box-shadow: 5px 0 10px rgba(0,0,0,0.5);
  font-size: 0.6rem;
}

.ticker {
  display: flex;
  animation: ticker 60s linear infinite;
  white-space: nowrap;
}

.ticker-item {
  display: flex;
  align-items: center;
  margin-right: 20px;
}

.news-time { color: var(--accent); margin-right: 5px; font-weight: bold; }
.news-link { color: #ccc; text-decoration: none; transition: 0.2s; }
.news-link:hover { color: white; text-shadow: 0 0 5px white; }
.separator { color: #333; margin-left: 20px; font-weight: bold; }

.blink { animation: blink 1s infinite; margin-right: 5px; }

@keyframes ticker {
  0% { transform: translateX(100vw); }
  100% { transform: translateX(-100%); } /* Perlu disesuaikan dengan panjang konten */
}
@keyframes blink { 50% { opacity: 0; } }

/* Responsif Mobile: Title lebih kecil */
@media (max-width: 600px) {
    .ticker-title { padding: 0 5px; font-size: 0.5rem; }
    .ticker-wrap { font-size: 0.6rem; }
}
</style>
