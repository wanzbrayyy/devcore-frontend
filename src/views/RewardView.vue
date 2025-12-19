<template>
  <div class="reward-container slide-in">
    <div class="content-box">
        <h1 class="retro-font text-center title-glow">
            <i class="fas fa-gift"></i> DAILY SUPPLY DROP
        </h1>
        <p class="subtitle">Return daily to replenish your token limit.</p>

        <!-- KARTU BELUM KLAIM -->
        <div v-if="!claimedToday" class="reward-card" id="dailyReward">
            <div class="reward-icon floating">
                <i class="fas fa-coins"></i>
            </div>
            <div class="reward-details">
                <h2 class="retro-font">INCOMING SUPPLY</h2>
                <p class="reward-amount">+2000 TOKENS</p>
                <button 
                    class="claim-btn retro-font" 
                    @click="handleClaim" 
                    :disabled="loading"
                >
                    {{ loading ? 'PROCESSING...' : 'CLAIM NOW' }}
                </button>
            </div>
        </div>

        <!-- KARTU SUDAH KLAIM (ANIMASI SUKSES) -->
        <div v-else class="reward-claimed slide-up">
            <i class="fas fa-check-circle animated-check"></i>
            <h2 class="retro-font">SUPPLY SECURED!</h2>
            <p class="claim-message">
                +2000 Limit Tokens added to your account.<br>
                Come back tomorrow, Operator.
            </p>
            <div class="next-timer">
                Next drop in: {{ timeLeft }}
            </div>
        </div>

        <!-- RIWAYAT KLAIM (SIMULASI) -->
        <div class="previous-rewards">
            <h2 class="retro-font"><i class="fas fa-history"></i> SUPPLY LOGS</h2>
            <ul>
                <li>
                    <i class="fas fa-calendar-check" style="color:#10b981"></i> 
                    <span>TODAY</span> 
                    <span class="log-val">+2000 Tokens</span>
                </li>
                <li>
                    <i class="fas fa-calendar-alt" style="color:#666"></i> 
                    <span>YESTERDAY</span> 
                    <span class="log-val">+2000 Tokens</span>
                </li>
                <li>
                    <i class="fas fa-calendar-alt" style="color:#666"></i> 
                    <span>2 DAYS AGO</span> 
                    <span class="log-val">+2000 Tokens</span>
                </li>
            </ul>
        </div>
    </div>
    
    <!-- KONFETI AREA -->
    <div id="confetti-container"></div>
  </div>
</template>

<script setup>
import { ref, onMounted, computed } from 'vue';
import { useAuthStore } from '../stores/authStore';
import axios from 'axios';

const auth = useAuthStore();
const loading = ref(false);
const timeLeft = ref('');
const API = 'http://152.42.248.5:5000/api';
const headers = { headers: { Authorization: `Bearer ${auth.token}` } };

// Cek apakah sudah klaim hari ini berdasarkan data user dari store
const claimedToday = computed(() => {
    if(!auth.user?.lastDailyClaim) return false;
    const last = new Date(auth.user.lastDailyClaim);
    const now = new Date();
    return last.getDate() === now.getDate() && 
           last.getMonth() === now.getMonth() && 
           last.getFullYear() === now.getFullYear();
});

// Hitung waktu mundur sampai besok
const calculateTimeLeft = () => {
    const now = new Date();
    const tomorrow = new Date(now);
    tomorrow.setDate(tomorrow.getDate() + 1);
    tomorrow.setHours(0, 0, 0, 0);
    
    const diff = tomorrow - now;
    const h = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const m = Math.floor((diff / (1000 * 60)) % 60);
    const s = Math.floor((diff / 1000) % 60);
    
    timeLeft.value = `${h}h ${m}m ${s}s`;
};

const handleClaim = async () => {
    loading.value = true;
    try {
        const res = await axios.post(`${API}/game/daily`, {}, headers);
        await auth.fetchProfile(); // Refresh data user agar status berubah
        createConfetti(50);
    } catch(e) {
        alert(e.response?.data?.message || 'Claim Failed');
    } finally {
        loading.value = false;
    }
};

// Efek Konfeti Manual (Tanpa Library Berat)
const createConfetti = (num) => {
    const container = document.getElementById('confetti-container');
    const colors = ['#1d4ed8', '#3b82f6', '#10b981', '#fbbf24', '#ef4444'];
    
    for (let i = 0; i < num; i++) {
        const conf = document.createElement('div');
        conf.classList.add('confetti');
        conf.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        conf.style.left = Math.random() * 100 + 'vw';
        conf.style.animationDelay = Math.random() * 2 + 's';
        conf.style.transform = `rotate(${Math.random() * 360}deg)`;
        container.appendChild(conf);
        
        setTimeout(() => conf.remove(), 4000);
    }
};

onMounted(() => {
    auth.fetchProfile();
    setInterval(calculateTimeLeft, 1000);
});
</script>

<style scoped>
/* CONTAINER UTAMA */
.reward-container {
    min-height: calc(100vh - 65px);
    display: flex; justify-content: center; align-items: center;
    background: radial-gradient(circle at center, #1e1b4b 0%, #020617 100%);
    padding: 20px; position: relative; overflow: hidden;
}

.content-box {
    background: rgba(15, 23, 42, 0.8);
    backdrop-filter: blur(10px);
    border: 1px solid var(--primary);
    border-radius: 15px; padding: 40px;
    width: 100%; max-width: 500px;
    box-shadow: 0 0 30px rgba(29, 78, 216, 0.3);
    text-align: center; z-index: 10;
}

.title-glow { color: var(--accent); text-shadow: 0 0 10px var(--primary); font-size: 1.5rem; margin-bottom: 10px; }
.subtitle { color: #94a3b8; font-size: 0.9rem; margin-bottom: 30px; font-family: 'Courier New'; }

/* KARTU HADIAH (BELUM KLAIM) */
.reward-card {
    background: linear-gradient(135deg, rgba(30, 58, 138, 0.3) 0%, rgba(0, 0, 0, 0.6) 100%);
    border: 1px solid var(--accent); border-radius: 12px;
    padding: 30px; margin-bottom: 30px;
    transition: transform 0.3s;
}
.reward-card:hover { transform: translateY(-5px); box-shadow: 0 10px 20px rgba(0,0,0,0.5); }

.reward-icon { font-size: 3rem; color: #fbbf24; margin-bottom: 15px; }
.floating { animation: float 3s ease-in-out infinite; }

.reward-amount { font-size: 1.5rem; font-weight: bold; color: white; margin: 10px 0 20px 0; font-family: 'Fira Code'; }

.claim-btn {
    background: linear-gradient(45deg, #1d4ed8, #2563eb);
    color: white; border: none; padding: 12px 30px;
    border-radius: 30px; font-size: 0.8rem; cursor: pointer;
    box-shadow: 0 0 15px var(--primary); transition: 0.3s;
}
.claim-btn:hover { transform: scale(1.05); background: var(--accent); }
.claim-btn:disabled { background: #333; cursor: not-allowed; box-shadow: none; color: #666; }

/* KARTU SUDAH KLAIM */
.reward-claimed {
    background: rgba(6, 78, 59, 0.3);
    border: 1px solid #10b981; border-radius: 12px;
    padding: 30px; margin-bottom: 30px;
}
.animated-check { font-size: 4rem; color: #10b981; margin-bottom: 15px; animation: bounceIn 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55); }
.claim-message { color: #d1d5db; margin: 10px 0; font-size: 0.9rem; }
.next-timer { font-family: 'Fira Code'; color: #fbbf24; background: rgba(0,0,0,0.5); padding: 5px 10px; border-radius: 5px; display: inline-block; margin-top: 10px; font-size: 0.8rem; }

/* HISTORY LOGS */
.previous-rewards {
    background: rgba(0, 0, 0, 0.4); border-radius: 10px;
    padding: 20px; border: 1px solid #333; text-align: left;
}
.previous-rewards h2 { font-size: 0.8rem; color: #64748b; margin-bottom: 15px; border-bottom: 1px solid #333; padding-bottom: 5px; }
.previous-rewards ul { list-style: none; padding: 0; }
.previous-rewards li {
    display: flex; align-items: center; gap: 10px;
    padding: 8px; border-bottom: 1px dashed #333; color: #94a3b8; font-size: 0.8rem;
    font-family: 'Fira Code';
}
.log-val { margin-left: auto; color: var(--accent); font-weight: bold; }

/* ANIMATIONS */
@keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
@keyframes bounceIn { 0% { transform: scale(0); } 60% { transform: scale(1.2); } 100% { transform: scale(1); } }
@keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
.slide-in { animation: slideUp 0.5s ease-out; }

/* CONFETTI CSS */
:deep(.confetti) {
    position: fixed; width: 8px; height: 8px; top: -10px;
    z-index: 9999; border-radius: 2px;
    animation: fall 3s linear forwards;
}
@keyframes fall {
    to { transform: translateY(100vh) rotate(720deg); }
}

@media (max-width: 600px) { .content-box { padding: 20px; } }
</style>
