<template>
  <div class="container slide-in">
    <div class="irc-window">
        <div class="irc-header retro-font">
            <span>#GLOBAL-CHAT</span>
            <span class="online-count">{{ msgs.length }} Msgs Loaded</span>
        </div>
        
        <div class="irc-body" ref="chatBox">
            <div v-for="m in msgs" :key="m._id" class="irc-line">
                <span class="ts">[{{ new Date(m.timestamp).toLocaleTimeString([], {hour:'2-digit', minute:'2-digit'}) }}]</span>
                <span :class="['nick', m.role]">&lt;{{ m.username }}&gt;</span>
                <span class="msg-content">{{ m.content }}</span>
            </div>
        </div>

        <div class="irc-input">
            <span class="prompt">{{ auth.user?.username }}@irc:~$</span>
            <input v-model="txt" @keyup.enter="send" placeholder="Type message..." :disabled="sending">
            <button @click="send" class="btn-send">SEND</button>
        </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted, nextTick } from 'vue';
import axios from 'axios';
import { useAuthStore } from '../stores/authStore';

const auth = useAuthStore();
const msgs = ref([]);
const txt = ref('');
const sending = ref(false);
const chatBox = ref(null);
let interval = null;
const API = 'http://152.42.248.5:5000/api';
const headers = { headers: { Authorization: `Bearer ${auth.token}` } };

const loadMsgs = async () => {
    try {
        const res = await axios.get(`${API}/game/chat`, headers);
        // Cek jika ada pesan baru
        if(res.data.length !== msgs.value.length || (msgs.value.length > 0 && res.data[res.data.length-1]._id !== msgs.value[msgs.value.length-1]._id)) {
            msgs.value = res.data;
            scrollToBottom();
        }
    } catch(e) {}
};

const send = async () => {
    if(!txt.value.trim() || sending.value) return;
    sending.value = true;
    try {
        await axios.post(`${API}/game/chat`, { content: txt.value }, headers);
        txt.value = '';
        loadMsgs();
    } catch(e) { alert('Failed to send'); }
    sending.value = false;
};

const scrollToBottom = () => nextTick(() => { if(chatBox.value) chatBox.value.scrollTop = chatBox.value.scrollHeight });

onMounted(() => {
    loadMsgs();
    interval = setInterval(loadMsgs, 3000); // Polling 3 detik
});

onUnmounted(() => clearInterval(interval));
</script>

<style scoped>
.irc-window { border: 2px solid #333; background: #000; height: 80vh; display: flex; flex-direction: column; font-family: 'Fira Code', monospace; }
.irc-header { background: #050a14; padding: 10px; border-bottom: 1px solid #333; color: var(--primary); display: flex; justify-content: space-between; }
.irc-body { flex: 1; overflow-y: auto; padding: 10px; color: #ccc; font-size: 0.9rem; }
.irc-line { margin-bottom: 5px; line-height: 1.4; }
.ts { color: #666; margin-right: 8px; font-size: 0.8rem; }
.nick { font-weight: bold; margin-right: 8px; }
.nick.admin { color: #fbbf24; }
.nick.demon { color: #ef4444; }
.nick.user { color: var(--accent); }
.msg-content { color: #e2e8f0; }

.irc-input { display: flex; background: #111; padding: 10px; align-items: center; border-top: 1px solid #333; }
.prompt { color: var(--success); margin-right: 10px; font-size: 0.8rem; }
.irc-input input { flex: 1; background: transparent; border: none; color: white; font-family: inherit; outline: none; }
.btn-send { background: var(--primary); border: none; color: white; padding: 5px 15px; font-family: 'Press Start 2P'; font-size: 0.6rem; cursor: pointer; }
</style>
