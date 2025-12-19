<template>
  <div class="layout-wrapper">
    <!-- ONBOARDING OVERLAY -->
    <div v-if="showOnboarding" class="onboarding-overlay">
        <div class="onboarding-card">
            <h2 class="retro-font text-gold">WELCOME TO TERMINAL</h2>
            <div class="steps">
                <div class="step">
                    <i class="fas fa-terminal"></i>
                    <p><strong>Chat AI:</strong> Type commands to interact with {{ currentAiName }}.</p>
                </div>
                <div class="step">
                    <i class="fab fa-github"></i>
                    <p><strong>GitHub:</strong> Click the GitHub icon below to import repositories for analysis.</p>
                </div>
                <div class="step">
                    <i class="fas fa-paperclip"></i>
                    <p><strong>Files:</strong> Upload images/scripts for debugging.</p>
                </div>
            </div>
            <button @click="closeOnboarding" class="btn w-full">ACKNOWLEDGE</button>
        </div>
    </div>

    <!-- SIDEBAR -->
    <div class="sidebar" :class="{ 'collapsed': !showSidebar }">
      <div class="sidebar-header">
        <span v-if="showSidebar" class="retro-font" style="font-size:0.7rem">SESSIONS</span>
        <button v-if="showSidebar" @click="showSidebar = false" class="btn-icon"><i class="fas fa-chevron-left"></i></button>
      </div>
      <button v-if="showSidebar" @click="createNewSession" class="btn-new"><i class="fas fa-plus"></i> NEW OPERATION</button>
      <div v-if="showSidebar" class="session-list">
        <div v-for="s in sessions" :key="s._id" :class="['session-item', currentSessionId === s._id ? 'active' : '']" @click="loadSession(s._id)">
          <div class="sess-title"><i class="fas fa-terminal"></i> {{ s.title }}</div>
          <button @click.stop="deleteSession(s._id)" class="del-sess"><i class="fas fa-times"></i></button>
        </div>
      </div>
    </div>

    <!-- MAIN TERMINAL -->
    <div class="term-container">
      <div class="term-header retro-font">
        <div style="display:flex; align-items:center; gap:10px;">
            <button v-if="!showSidebar" @click="showSidebar = true" class="btn-sidebar-toggle"><i class="fas fa-folder-open"></i></button>
            <span class="status-dot" :class="{'thinking': isThinking}"></span> 
            <span class="ai-name-header">{{ currentAiName }}@DEVCORE</span>
            <span class="session-badge" v-if="currentSessionId && showSidebar">:: {{ getSessionName(currentSessionId) }}</span>
            <span v-if="isThinking" class="thinking-text">THINKING...</span>
        </div>
        
        <button @click="resetHistory" class="btn-reset-header"><i class="fas fa-trash-alt"></i> RESET</button>
      </div>
      
      <div class="chat-area" ref="chatBox">
        <div v-if="messages.length === 0" class="welcome-msg">
            <div style="color:var(--primary); margin-bottom:10px;">SYSTEM: {{ currentAiName }} KERNEL READY.</div>
            waiting for input...
        </div>
        
        <div v-for="(msg, i) in messages" :key="i" :class="['message-row', msg.role]">
          <div class="msg-bubble">
            <div class="sender retro-font">
                {{ msg.role === 'user' ? 'USER' : currentAiName }}
                <button v-if="msg.role === 'model' && i === messages.length - 1 && !isThinking" @click="regenerateResponse" class="btn-regen"><i class="fas fa-redo-alt"></i></button>
            </div>
            <div v-if="msg.role === 'model'" class="content-wrapper">
              <span v-if="i === messages.length - 1 && isTyping" class="typing-cursor">█</span>
              <template v-for="(part, idx) in parseMessage(msg.content)" :key="idx">
                <CodeCard v-if="part.type === 'code'" :content="part.content" />
                <div v-else class="text-content" v-html="formatText(part.content)"></div>
              </template>
            </div>
            <div v-else class="text-content" v-html="formatText(msg.content)"></div>
          </div>
        </div>
      </div>

      <div class="input-area">
        <input type="file" ref="fileInput" @change="handleFileUpload" accept="image/*,.txt,.js,.py,.html,.css,.json,.md" style="display:none">
        
        <div class="tools">
            <button @click="$refs.fileInput.click()" class="btn-tool" title="Upload"><i class="fas fa-paperclip"></i></button>
            <button @click="showGithub = true" class="btn-tool" title="GitHub"><i class="fab fa-github"></i></button>
        </div>

        <span class="retro-font text-accent">></span>
        <input v-model="inputText" @keyup.enter="sendMessage(null)" placeholder="Enter command..." :disabled="isThinking" ref="inputField">
        <button @click="sendMessage(null)" class="btn-send" :disabled="isThinking || !inputText"><i class="fas fa-paper-plane"></i></button>
      </div>
    </div>

    <!-- MODALS -->
    <GithubSelector v-if="showGithub" @close="showGithub = false" @import="handleGithubImport" />
  </div>
</template>

<script setup>
import { ref, onMounted, nextTick, computed } from 'vue';
import { useAuthStore } from '../stores/authStore';
import CodeCard from '../components/Chat/CodeCard.vue';
import GithubSelector from '../components/Chat/GithubSelector.vue';
import axios from 'axios';

const auth = useAuthStore();
const messages = ref([]);
const sessions = ref([]);
const currentSessionId = ref(null);
const inputText = ref('');
const isThinking = ref(false);
const isTyping = ref(false);
const showSidebar = ref(false);
const showGithub = ref(false);
const showOnboarding = ref(false); // State untuk Tutorial
const chatBox = ref(null);
const inputField = ref(null);
const fileInput = ref(null);
const API = 'http://152.42.248.5:5000/api';
const headers = { headers: { Authorization: `Bearer ${auth.token}` } };
const currentAiName = computed(() => auth.user?.aiName || 'DevCORE');

const scrollToBottom = () => nextTick(() => { if(chatBox.value) chatBox.value.scrollTop = chatBox.value.scrollHeight });
const formatText = (text) => text ? text.replace(/\n/g, '<br>') : '';

// ONBOARDING LOGIC
const checkOnboarding = () => {
    const hasSeen = localStorage.getItem('onboarding_seen');
    if(!hasSeen) showOnboarding.value = true;
};
const closeOnboarding = () => {
    showOnboarding.value = false;
    localStorage.setItem('onboarding_seen', 'true');
};

// ... (SISANYA KODE LOGIC CHAT SAMA SEPERTI SEBELUMNYA) ...
// Saya ringkas agar muat, tapi logika sendMessage, typeWriter, dll persis sama.

const typeWriterEffect = async (fullText, msgIndex) => {
    isTyping.value = true;
    let currentText = "";
    for (let i = 0; i < fullText.length; i++) {
        currentText += fullText[i];
        messages.value[msgIndex].content = currentText;
        if (i % 5 === 0) scrollToBottom();
        await new Promise(resolve => setTimeout(resolve, 5));
    }
    isTyping.value = false;
    scrollToBottom();
};

const loadSessions = async () => {
    try {
        const res = await axios.get(`${API}/chat/sessions`, headers);
        sessions.value = res.data;
        if(sessions.value.length > 0 && !currentSessionId.value) loadSession(sessions.value[0]._id);
    } catch(e) {}
};

const loadSession = (id) => {
    currentSessionId.value = id;
    const sess = sessions.value.find(s => s._id === id);
    messages.value = sess ? sess.messages : [];
    scrollToBottom();
};

const createNewSession = async () => {
    const res = await axios.post(`${API}/chat/sessions`, { title: 'New Operation' }, headers);
    sessions.value.unshift(res.data);
    loadSession(res.data._id);
};

const deleteSession = async (id) => {
    if(!confirm('Delete?')) return;
    await axios.delete(`${API}/chat/sessions/${id}`, headers);
    sessions.value = sessions.value.filter(s => s._id !== id);
    if(currentSessionId.value === id) { messages.value = []; currentSessionId.value = null; }
};

const getSessionName = (id) => { const s = sessions.value.find(s => s._id === id); return s ? s.title : 'UNKNOWN'; };

const parseMessage = (fullText) => {
  if(!fullText) return [];
  const count = (fullText.match(/```/g) || []).length;
  let safeText = fullText + (count % 2 !== 0 ? '\n```' : '');
  return safeText.split(/(```[\s\S]*?```)/g).map(part => ({
    type: (part.startsWith('```') && part.endsWith('```')) ? 'code' : 'text',
    content: part
  })).filter(p => p.content.trim());
};

const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    if (file.type.startsWith('image/')) {
        reader.readAsDataURL(file);
        reader.onload = (e) => {
            const payload = { text: `Analyze image: ${file.name}`, image: e.target.result };
            inputText.value = `[Image: ${file.name}]`;
            sendMessage(payload, true);
            inputText.value = '';
        };
    } else {
        reader.readAsText(file);
        reader.onload = (e) => {
            const prompt = `[FILE: ${file.name}]\nAnalyze:\n\`\`\`${file.name.split('.').pop()}\n${e.target.result}\n\`\`\``;
            inputText.value = `[File: ${file.name}]`;
            sendMessage(prompt);
            inputText.value = '';
        };
    }
    event.target.value = ''; 
};

const handleGithubImport = (content) => {
    inputText.value = "[GitHub Imported]";
    sendMessage(content);
    inputText.value = "";
};

const regenerateResponse = () => {
    let lastUserMsgIndex = -1;
    for (let i = messages.value.length - 1; i >= 0; i--) {
        if (messages.value[i].role === 'user') { lastUserMsgIndex = i; break; }
    }
    if (lastUserMsgIndex !== -1) {
        const lastMsgContent = messages.value[lastUserMsgIndex].content;
        if (lastUserMsgIndex < messages.value.length - 1) messages.value.pop();
        sendMessage(lastMsgContent);
    }
};

const sendMessage = async (overrideMsg = null, isImage = false) => {
  const msgContent = overrideMsg || inputText.value;
  if (!msgContent || (typeof msgContent === 'string' && !msgContent.trim()) || isThinking.value) return;

  if (!overrideMsg) inputText.value = '';
  if (!currentSessionId.value) await createNewSession();

  const displayContent = isImage ? `[IMAGE SENT] ${msgContent.text}` : msgContent;
  messages.value.push({ role: 'user', content: displayContent });
  scrollToBottom();
  isThinking.value = true;

  try {
    messages.value.push({ role: 'model', content: "..." }); 
    const aiMsgIndex = messages.value.length - 1;

    const response = await axios.post(`${API}/chat/send`, {
        message: msgContent,
        sessionId: currentSessionId.value,
        isImage: isImage
    }, headers);

    const fullText = response.data;
    await typeWriterEffect(fullText, aiMsgIndex);
    loadSessions();
  } catch(e) { 
      const lastMsg = messages.value[messages.value.length-1];
      if(lastMsg.role === 'model') lastMsg.content = `[SYSTEM ERROR: ${e.message}]`;
  } finally { 
      isThinking.value = false; 
      scrollToBottom(); 
      nextTick(() => inputField.value?.focus()); 
  }
};

const resetHistory = async () => { messages.value = []; }; 
onMounted(async () => { await auth.fetchProfile(); loadSessions(); setTimeout(() => inputField.value?.focus(), 500); checkOnboarding(); });
</script>

<style scoped>
/* CSS SAMA SEPERTI SEBELUMNYA + ONBOARDING */
.onboarding-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.8); z-index: 9999; display: flex; justify-content: center; align-items: center; backdrop-filter: blur(5px); }
.onboarding-card { background: #050a14; border: 1px solid var(--accent); padding: 30px; width: 400px; max-width: 90%; text-align: center; border-radius: 10px; box-shadow: 0 0 30px rgba(59,130,246,0.3); }
.steps { text-align: left; margin: 20px 0; }
.step { display: flex; align-items: center; gap: 15px; margin-bottom: 15px; color: #ccc; }
.step i { font-size: 1.5rem; color: var(--accent); width: 30px; text-align: center; }

/* LAYOUT CSS LAINNYA SAMA (TIDAK BERUBAH) */
.layout-wrapper { display: flex; height: calc(100vh - 50px); background: #000; overflow: hidden; position: relative; }
.sidebar { width: 250px; background: #050a14; border-right: 1px solid var(--border); display: flex; flex-direction: column; z-index: 50; position: absolute; height: 100%; left: 0; top: 0; transition: transform 0.3s ease; }
.sidebar.collapsed { transform: translateX(-100%); }
.sidebar-header { padding: 10px; border-bottom: 1px solid var(--border); display: flex; justify-content: space-between; align-items: center; color: var(--primary); height: 50px; }
.btn-icon { background: none; border: none; color: #666; cursor: pointer; }
.btn-new { background: var(--primary); border: none; color: white; padding: 10px; margin: 10px; font-size: 0.7rem; cursor: pointer; font-family: 'Press Start 2P'; }
.session-list { flex: 1; overflow-y: auto; }
.session-item { padding: 10px 15px; border-bottom: 1px solid #111; cursor: pointer; color: #888; font-size: 0.8rem; display: flex; justify-content: space-between; align-items: center; }
.session-item.active { background: #1e293b; color: var(--accent); border-left: 3px solid var(--accent); }
.del-sess { background: none; border: none; color: var(--danger); cursor: pointer; opacity: 0; }
.session-item:hover .del-sess { opacity: 1; }

.term-container { flex: 1; display: flex; flex-direction: column; height: 100%; width: 100%; }
.term-header { background: #0f172a; color: white; padding: 10px; font-size: 0.7rem; display: flex; align-items: center; justify-content: space-between; border-bottom: 1px solid var(--primary); height: 50px; }
.status-dot { width: 8px; height: 8px; background: #0f0; border-radius: 50%; display: inline-block; box-shadow: 0 0 5px #0f0; margin-right: 10px;}
.status-dot.thinking { background: #fbbf24; box-shadow: 0 0 5px #fbbf24; animation: pulse 1s infinite; }
.thinking-text { color: #fbbf24; margin-left: 10px; font-size: 0.6rem; animation: blink 1s infinite; }

.btn-reset-header { background: #7f1d1d; border: 1px solid #ef4444; color: white; padding: 5px 10px; font-size: 0.6rem; cursor: pointer; border-radius: 4px; }
.btn-sidebar-toggle { background: transparent; border: 1px solid var(--primary); color: var(--primary); padding: 5px 10px; border-radius: 4px; cursor: pointer; }

.chat-area { flex: 1; overflow-y: auto; padding: 20px; font-family: 'Roboto', sans-serif; scroll-behavior: smooth; display: flex; flex-direction: column; gap: 20px; }
.message-row { display: flex; width: 100%; }
.message-row.user { justify-content: flex-end; }
.message-row.model { justify-content: flex-start; }
.msg-bubble { max-width: 85%; padding: 15px; border-radius: 10px; position: relative; border: 1px solid; min-width: 100px; }
.message-row.user .msg-bubble { background: rgba(59, 130, 246, 0.1); border-color: var(--accent); border-top-right-radius: 0; }
.message-row.user .sender { text-align: right; color: var(--accent); }
.message-row.model .msg-bubble { background: rgba(30, 58, 138, 0.15); border-color: var(--primary); border-top-left-radius: 0; }
.message-row.model .sender { text-align: left; color: var(--primary); display: flex; justify-content: space-between; align-items: center; }

.btn-regen { background: none; border: none; color: #666; cursor: pointer; font-size: 0.8rem; }
.btn-regen:hover { color: white; transform: rotate(180deg); transition: 0.5s; }

.typing-cursor { display: inline-block; width: 8px; height: 15px; background: var(--primary); animation: blink 0.5s infinite; vertical-align: middle; }

.content-wrapper { display: flex; flex-direction: column; gap: 10px; }
.text-content { line-height: 1.6; white-space: pre-wrap; font-size: 0.95rem; color: #e2e8f0; word-break: break-word; }
.welcome-msg { color: #444; font-family: 'Press Start 2P'; font-size: 0.7rem; line-height: 2; margin-bottom: 20px; text-align: center; }

.input-area { padding: 15px; background: #050505; display: flex; align-items: center; gap: 10px; border-top: 1px solid #1e293b; }
.tools { display: flex; gap: 5px; }
.btn-tool { background: #1e293b; border: 1px solid #333; color: #aaa; width: 35px; height: 35px; cursor: pointer; display: flex; align-items: center; justify-content: center; border-radius: 4px; }
.btn-send { background: var(--accent); border: none; color: white; width: 40px; height: 35px; cursor: pointer; border-radius: 4px; display: flex; align-items: center; justify-content: center; }
.btn-send:disabled { background: #333; color: #555; cursor: not-allowed; }
.text-accent { color: var(--accent); font-weight: bold; }
.input-area input { flex: 1; background: transparent; border: none; color: white; font-family: 'Roboto', sans-serif; font-size: 1rem; outline: none; }

@keyframes blink { 0% { opacity: 1; } 50% { opacity: 0; } 100% { opacity: 1; } }
</style>
