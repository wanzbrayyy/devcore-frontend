<template>
  <div class="modal-overlay" @click.self="$emit('close')">
    <div class="modal-card">
      <div class="modal-header">
        <h3 class="retro-font"><i class="fab fa-github"></i> GITHUB INTEGRATION</h3>
        <button @click="$emit('close')" class="btn-close"><i class="fas fa-times"></i></button>
      </div>

      <div class="modal-body">
        
        <!-- STEP 0: CONNECT -->
        <div v-if="!isConnected" class="connect-box">
            <i class="fab fa-github fa-4x" style="color:white; margin-bottom:20px;"></i>
            <p>Connect your GitHub account to access private repositories and file context.</p>
            <button @click="connectGithub" class="btn btn-github">
                CONNECT TO GITHUB
            </button>
        </div>

        <!-- STEP 1: SELECT REPO -->
        <div v-else-if="step === 1" class="step-box">
            <div class="step-title">SELECT REPOSITORY</div>
            <div v-if="loading" class="loading"><i class="fas fa-spinner fa-spin"></i> Fetching Repos...</div>
            <div v-else class="repo-list">
                <div v-for="repo in repos" :key="repo.id" class="repo-item" @click="selectRepo(repo)">
                    <div class="repo-name">
                        <i :class="repo.private ? 'fas fa-lock' : 'fas fa-globe'"></i> {{ repo.full_name }}
                    </div>
                    <i class="fas fa-chevron-right"></i>
                </div>
            </div>
        </div>

        <!-- STEP 2: SELECT FILES -->
        <div v-else-if="step === 2" class="step-box">
            <div class="file-list-header">
                <span><i class="fas fa-code-branch"></i> {{ selectedRepo.full_name }}/{{ currentPath }}</span>
                <button @click="step = 1" class="btn-sm">BACK</button>
            </div>
            
            <div v-if="loadingFiles" class="loading">Loading files...</div>
            <div v-else class="file-list">
                <div v-if="currentPath" @click="goUp" class="file-item up-dir">
                    <i class="fas fa-level-up-alt"></i> .. (Go Up)
                </div>
                <div v-for="file in files" :key="file.sha" class="file-item">
                    <div class="file-info" @click="toggleSelect(file)">
                        <input v-if="file.type !== 'dir'" type="checkbox" :checked="selectedFiles.includes(file)">
                        <i :class="file.type === 'dir' ? 'fas fa-folder text-blue' : 'fas fa-file-code text-gray'"></i>
                        {{ file.name }}
                    </div>
                    <button v-if="file.type === 'dir'" @click="enterDir(file.path)" class="btn-dir">OPEN</button>
                </div>
            </div>

            <div class="action-footer">
                <span>{{ selectedFiles.length }} files selected</span>
                <button @click="processFiles" class="btn" :disabled="selectedFiles.length === 0">
                    IMPORT CONTEXT
                </button>
            </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue';
import axios from 'axios';
import { useAuthStore } from '../../stores/authStore';

const emit = defineEmits(['close', 'import']);
const auth = useAuthStore();
const API = 'http://152.42.248.5:5000/api'; // Ganti IP sesuai VPS
const headers = { headers: { Authorization: `Bearer ${auth.token}` } };

const isConnected = ref(false);
const step = ref(1);
const loading = ref(false);
const loadingFiles = ref(false);
const repos = ref([]);
const files = ref([]);
const selectedRepo = ref(null);
const currentPath = ref('');
const selectedFiles = ref([]);

// Cek status koneksi saat mounted (Simulasi cek token di user)
onMounted(async () => {
    // Di backend user.githubAccessToken tidak dikirim di getMe demi keamanan full, 
    // tapi kita bisa cek dengan try fetch repos.
    fetchRepos();
});

const connectGithub = () => {
    // Redirect ke endpoint backend untuk OAuth
    const userId = auth.user._id;
    window.open(`${API}/github/auth?userId=${userId}`, '_blank', 'width=600,height=700');
    // Polling cek koneksi
    const interval = setInterval(() => {
        fetchRepos(true); // Silent check
        // Jika berhasil stop interval
    }, 3000);
};

const fetchRepos = async (silent = false) => {
    if(!silent) loading.value = true;
    try {
        const res = await axios.get(`${API}/github/repos`, headers);
        repos.value = res.data;
        isConnected.value = true;
        loading.value = false;
    } catch(e) {
        isConnected.value = false;
        loading.value = false;
    }
};

const selectRepo = (repo) => {
    selectedRepo.value = repo;
    step.value = 2;
    currentPath.value = '';
    fetchFiles();
};

const fetchFiles = async (path = '') => {
    loadingFiles.value = true;
    try {
        const res = await axios.post(`${API}/github/content`, { 
            owner: selectedRepo.value.owner, 
            repo: selectedRepo.value.name, 
            path 
        }, headers);
        files.value = res.data.sort((a,b) => (a.type === b.type ? 0 : a.type === 'dir' ? -1 : 1));
        currentPath.value = path;
    } catch(e) { alert('Error fetching files'); }
    loadingFiles.value = false;
};

const enterDir = (path) => fetchFiles(path);
const goUp = () => {
    const parts = currentPath.value.split('/');
    parts.pop();
    fetchFiles(parts.join('/'));
};

const toggleSelect = (file) => {
    if(file.type === 'dir') return;
    if(selectedFiles.value.includes(file)) {
        selectedFiles.value = selectedFiles.value.filter(f => f !== file);
    } else {
        selectedFiles.value.push(file);
    }
};

const processFiles = async () => {
    let result = `[GITHUB REPO: ${selectedRepo.value.full_name}]\n`;
    for(const file of selectedFiles.value) {
        try {
            const res = await axios.post(`${API}/github/raw`, { downloadUrl: file.download_url }, headers);
            result += `\nFile: ${file.path}\n\`\`\`${file.name.split('.').pop()}\n${res.data}\n\`\`\`\n`;
        } catch(e) { console.error('Skip file', file.name); }
    }
    emit('import', result);
    emit('close');
};
</script>

<style scoped>
.modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.9); display: flex; justify-content: center; align-items: center; z-index: 2000; backdrop-filter: blur(5px); }
.modal-card { background: #050a14; border: 1px solid var(--primary); width: 600px; max-width: 95%; height: 500px; border-radius: 8px; display: flex; flex-direction: column; }
.modal-header { background: var(--primary); padding: 15px; display: flex; justify-content: space-between; align-items: center; color: white; font-weight: bold; }
.btn-close { background: none; border: none; color: white; font-size: 1.2rem; cursor: pointer; }
.modal-body { padding: 20px; flex: 1; overflow-y: auto; display: flex; flex-direction: column; }

/* CONNECT UI */
.connect-box { text-align: center; margin-top: 50px; }
.btn-github { background: #24292e; border: 1px solid white; margin-top: 20px; padding: 15px 30px; font-size: 1rem; }
.btn-github:hover { background: #000; border-color: var(--accent); }

/* REPO LIST */
.step-title { font-family: 'Press Start 2P'; color: var(--accent); margin-bottom: 15px; text-align: center; font-size: 0.8rem; }
.repo-list { display: flex; flex-direction: column; gap: 5px; }
.repo-item { background: #0f172a; padding: 12px; border: 1px solid #1e293b; cursor: pointer; display: flex; justify-content: space-between; color: #ccc; font-family: 'Fira Code'; font-size: 0.9rem; }
.repo-item:hover { border-color: var(--accent); color: white; }

/* FILE LIST */
.file-list-header { display: flex; justify-content: space-between; margin-bottom: 10px; font-family: 'Courier New'; color: var(--success); border-bottom: 1px solid #333; padding-bottom: 5px; }
.file-item { padding: 8px; border-bottom: 1px solid #111; display: flex; justify-content: space-between; cursor: pointer; font-family: 'Fira Code'; font-size: 0.85rem; color: #aaa; }
.file-item:hover { background: #111; }
.text-blue { color: #3b82f6; }
.text-gray { color: #666; }
.up-dir { color: var(--accent); font-weight: bold; }

.action-footer { margin-top: auto; padding-top: 15px; border-top: 1px solid #333; display: flex; justify-content: space-between; align-items: center; }
.btn-dir { background: #1e293b; color: white; border: none; font-size: 0.6rem; padding: 3px 6px; cursor: pointer; }
.btn-sm { background: #333; border: 1px solid #555; color: white; padding: 2px 8px; cursor: pointer; }
</style>
