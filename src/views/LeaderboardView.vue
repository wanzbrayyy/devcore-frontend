<template>
  <div class="container slide-in">
    <h1 class="retro-font text-center" style="color:#fbbf24; margin-bottom:30px;">
        <i class="fas fa-crown"></i> HALL OF FAME
    </h1>

    <div class="card">
        <div class="leader-list">
            <div class="leader-header">
                <span>RANK</span>
                <span>USER</span>
                <span>STATUS</span>
                <span>TOKENS</span>
            </div>
            
            <div v-for="(u, index) in users" :key="u._id" class="leader-row" :class="getRowClass(index)">
                <div class="rank-num">#{{ index + 1 }}</div>
                <div class="user-info">
                    <img :src="u.avatarUrl" class="avatar-sm">
                    <div>
                        <div class="u-name">{{ u.username }}</div>
                        <div class="badges">
                            <span v-for="b in u.badges" :key="b" class="badge-mini">{{ b }}</span>
                        </div>
                    </div>
                </div>
                <div class="status-col">
                    <span :class="'status-dot ' + u.userStatus"></span> {{ u.userStatus.toUpperCase() }}
                </div>
                <div class="token-val">{{ u.tokenUsage.toLocaleString() }}</div>
            </div>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

const auth = useAuthStore();
const users = ref([]);
const API = 'http://152.42.248.5:5000/api';
const headers = { headers: { Authorization: `Bearer ${auth.token}` } };

const loadLeaderboard = async () => {
    try {
        const res = await axios.get(`${API}/game/leaderboard`, headers);
        users.value = res.data;
    } catch(e) {}
};

const getRowClass = (idx) => {
    if(idx === 0) return 'rank-1';
    if(idx === 1) return 'rank-2';
    if(idx === 2) return 'rank-3';
    return '';
};

onMounted(loadLeaderboard);
</script>

<style scoped>
.leader-list { font-family: 'Fira Code', monospace; }
.leader-header { display: flex; padding: 15px; border-bottom: 2px solid #333; color: #666; font-size: 0.8rem; font-weight: bold; }
.leader-header span { flex: 1; }
.leader-header span:nth-child(1) { flex: 0 0 50px; } 

.leader-row { display: flex; padding: 15px; border-bottom: 1px solid #1e293b; align-items: center; transition: 0.2s; }
.leader-row:hover { background: #0f172a; }

.rank-num { flex: 0 0 50px; font-weight: bold; font-size: 1.2rem; color: #666; }
.rank-1 .rank-num { color: #fbbf24; text-shadow: 0 0 10px #fbbf24; }
.rank-2 .rank-num { color: #94a3b8; }
.rank-3 .rank-num { color: #b45309; }

.user-info { flex: 1; display: flex; align-items: center; gap: 10px; }
.avatar-sm { width: 35px; height: 35px; border-radius: 50%; border: 1px solid var(--border); }
.u-name { color: var(--text-main); font-weight: bold; }
.badges { display: flex; gap: 3px; }
.badge-mini { font-size: 0.5rem; background: #333; padding: 1px 4px; border-radius: 3px; color: #ccc; }

.status-col { flex: 1; font-size: 0.7rem; color: #888; }
.status-dot { width: 8px; height: 8px; border-radius: 50%; display: inline-block; margin-right: 5px; }
.status-dot.online { background: #10b981; box-shadow: 0 0 5px #10b981; }
.status-dot.idle { background: #fbbf24; }
.status-dot.dnd { background: #ef4444; }

.token-val { flex: 1; text-align: right; color: var(--accent); font-weight: bold; }
</style>
