<template>
  <div class="container slide-in">
    <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:30px;">
        <div></div>
        <h1 class="retro-font" style="color:var(--primary); margin:0;">USER PROFILE</h1>
        <router-link to="/settings" class="btn-icon-setting"><i class="fas fa-cog"></i></router-link>
    </div>
    
    <div class="profile-grid">
        <div class="card identity-card">
            <div class="card-header-row">
                <h3 class="retro-font section-title">IDENTITY</h3>
                
                <!-- STATUS SELECTOR -->
                <div class="status-selector">
                    <select v-model="currentStatus" @change="updateStatus" class="status-input">
                        <option value="online">🟢 ONLINE</option>
                        <option value="idle">🟠 IDLE</option>
                        <option value="dnd">🔴 DND</option>
                    </select>
                </div>
            </div>

            <div class="identity-content">
                <div class="avatar-col">
                    <img :src="auth.user?.avatarUrl" class="avatar-img" alt="Avatar">
                    <div class="role-badge" :class="auth.user?.role">{{ auth.user?.role?.toUpperCase() }}</div>
                </div>
                
                <div class="info-col">
                    <div class="data-group">
                        <label>USERNAME</label>
                        <div class="val highlight">{{ auth.user?.username }}</div>
                    </div>
                    
                    <!-- BADGES DISPLAY -->
                    <div class="data-group">
                        <label>BADGES</label>
                        <div class="badge-list" v-if="auth.user?.badges?.length">
                            <span v-for="b in auth.user.badges" :key="b" class="badge-tag">
                                <i class="fas fa-medal"></i> {{ b }}
                            </span>
                        </div>
                        <div v-else style="font-size:0.7rem; color:#666;">No badges yet.</div>
                    </div>
                </div>
            </div>

            <!-- DAILY REWARD BUTTON -->
            <button @click="claimDaily" class="btn w-full btn-daily" :disabled="isClaimedToday">
                <i class="fas fa-gift"></i> {{ isClaimedToday ? 'REWARD CLAIMED' : 'CLAIM DAILY TOKENS' }}
            </button>

            <!-- STATS -->
            <div class="cyber-stats">
                <div class="stat-row">
                    <div class="mini-stat">
                        <div class="num">{{ auth.user?.apiReqCount || 0 }}</div>
                        <div class="lbl">REQUESTS</div>
                    </div>
                    <div class="mini-stat">
                        <div class="num text-gold">{{ auth.user?.tokenUsage || 0 }}</div>
                        <div class="lbl">TOKENS</div>
                    </div>
                    <div class="mini-stat">
                        <div class="num" style="color:#f472b6;">{{ auth.user?.healthStatus || '100%' }}</div>
                        <div class="lbl">HEALTH</div>
                    </div>
                </div>
            </div>
        </div>

        <!-- SECURITY & API (Sama) -->
        <div class="side-col">
            <div class="card">
                <h3 class="retro-font section-title">SECURITY</h3>
                <form @submit.prevent="changePass">
                    <div class="input-wrapper">
                        <i class="fas fa-lock input-icon"></i>
                        <input v-model="pass.old" type="password" class="input-field pl-40" placeholder="OLD PASSWORD" required>
                    </div>
                    <div class="input-wrapper">
                        <i class="fas fa-key input-icon"></i>
                        <input v-model="pass.new" type="password" class="input-field pl-40" placeholder="NEW PASSWORD" required>
                    </div>
                    <button type="submit" class="btn w-full">UPDATE</button>
                </form>
            </div>

            <div class="card">
                <h3 class="retro-font section-title">API KEY</h3>
                <p style="font-size:0.8rem; color:#888; margin-bottom:15px;">For cURL / External Apps.</p>
                <div class="api-box">
                    <div class="key-display">{{ auth.user?.personalApiKey || 'NOT GENERATED' }}</div>
                    <button @click="generateKey" class="btn-refresh"><i class="fas fa-sync"></i></button>
                </div>
                <router-link to="/docs" class="docs-link">View Documentation <i class="fas fa-arrow-right"></i></router-link>
            </div>
        </div>
    </div>
  </div>
</template>

<script setup>
import { reactive, onMounted, ref, computed } from 'vue';
import { useAuthStore } from '../stores/authStore';
import axios from 'axios';

const auth = useAuthStore();
const pass = reactive({ old: '', new: '' });
const currentStatus = ref('online');
const API = 'http://152.42.248.5:5000/api';
const headers = { headers: { Authorization: `Bearer ${auth.token}` } };

const isClaimedToday = computed(() => {
    if(!auth.user?.lastDailyClaim) return false;
    const last = new Date(auth.user.lastDailyClaim);
    const now = new Date();
    return last.getDate() === now.getDate() && last.getMonth() === now.getMonth() && last.getFullYear() === now.getFullYear();
});

const updateStatus = async () => {
    try {
        await axios.post(`${API}/game/status`, { status: currentStatus.value }, headers);
        auth.fetchProfile();
    } catch(e) {}
};

const claimDaily = async () => {
    try {
        const res = await axios.post(`${API}/game/daily`, {}, headers);
        alert(res.data.message);
        auth.fetchProfile();
    } catch(e) { alert(e.response?.data?.message || 'Failed'); }
};

const changePass = async () => {
    try {
        await axios.post(`${API}/auth/change-password`, { oldPassword: pass.old, newPassword: pass.new }, headers);
        alert('Password Changed!');
        pass.old = ''; pass.new = '';
    } catch(e) { alert('Failed'); }
};

const generateKey = async () => {
    if(!confirm('Generate new Key?')) return;
    try {
        await axios.post(`${API}/auth/generate-key`, {}, headers);
        auth.fetchProfile();
    } catch(e) {}
};

onMounted(async () => {
    await auth.fetchProfile();
    if(auth.user?.userStatus) currentStatus.value = auth.user.userStatus;
});
</script>

<style scoped>
.profile-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 20px; }
@media (max-width: 768px) { .profile-grid { grid-template-columns: 1fr; } }

.card-header-row { display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
.section-title { font-size: 0.8rem; color: #fff; margin: 0; }
.btn-icon-setting { color: #666; font-size: 1.2rem; transition: 0.3s; }
.btn-icon-setting:hover { color: var(--accent); transform: rotate(90deg); }

.identity-content { display: flex; gap: 20px; margin-bottom: 20px; align-items: center; }
.avatar-col { position: relative; width: 80px; }
.avatar-img { width: 80px; height: 80px; border-radius: 50%; border: 2px solid var(--primary); background: #000; }
.role-badge { position: absolute; bottom: -5px; left: 50%; transform: translateX(-50%); background: #333; color: white; padding: 2px 6px; border-radius: 4px; font-size: 0.6rem; font-weight: bold; border: 1px solid #555; white-space: nowrap; }
.role-badge.admin { background: #fbbf24; color: black; }
.role-badge.demon { background: #ef4444; color: white; }

.info-col { flex: 1; }
.data-group { margin-bottom: 10px; }
.data-group label { font-size: 0.65rem; color: #666; display: block; }
.val { font-family: 'Roboto', sans-serif; font-weight: bold; color: #ddd; }
.highlight { font-size: 1.1rem; color: white; }

.status-selector { }
.status-input { background: #000; color: white; border: 1px solid #333; font-size: 0.7rem; padding: 2px; }

.badge-list { display: flex; gap: 5px; flex-wrap: wrap; }
.badge-tag { background: #1e293b; color: #cbd5e1; padding: 2px 6px; border-radius: 10px; font-size: 0.6rem; border: 1px solid #333; }

.btn-daily { margin: 15px 0; background: linear-gradient(45deg, #059669, #10b981); border: none; font-weight: bold; }
.btn-daily:disabled { background: #333; color: #666; cursor: not-allowed; border: 1px solid #444; }

.cyber-stats { background: #020617; border: 1px solid #1e293b; padding: 15px; border-radius: 5px; margin-top: 10px; }
.stat-row { display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 5px; text-align: center; }
.mini-stat { background: #0f172a; padding: 8px; border-radius: 4px; border: 1px solid #333; }
.mini-stat .num { font-family: 'Press Start 2P'; font-size: 0.7rem; color: white; margin-bottom: 5px; }
.mini-stat .lbl { font-size: 0.55rem; color: #666; }
.text-gold { color: #fbbf24 !important; }

/* INPUTS */
.input-wrapper { position: relative; margin-bottom: 10px; }
.input-icon { position: absolute; left: 12px; top: 12px; color: #666; font-size: 0.9rem; }
.pl-40 { padding-left: 35px; }

/* API KEY */
.api-box { display: flex; gap: 5px; background: #000; padding: 10px; border: 1px solid var(--accent); border-radius: 4px; margin-bottom: 10px; }
.key-display { flex: 1; font-family: 'Fira Code'; font-size: 0.8rem; color: var(--accent); overflow: hidden; text-overflow: ellipsis; }
.btn-refresh { background: var(--primary); border: none; color: white; width: 30px; border-radius: 3px; cursor: pointer; }
.docs-link { font-size: 0.8rem; color: #666; display: block; text-align: right; }
.docs-link:hover { color: var(--accent); }
</style>
