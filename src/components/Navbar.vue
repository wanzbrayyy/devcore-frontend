<template>
  <nav class="navbar" v-if="!configStore.loadingBoot">
    <div class="nav-container">
      
      <!-- BRAND LOGO (Compact) -->
      <div class="brand">
        <div class="logo retro-font">DevCORE <span class="ver">v2.3</span></div>
        <div class="status-indicator online"></div>
      </div>
      
      <!-- HAMBURGER BUTTON (Mobile Only) -->
      <button class="menu-toggle" @click="toggleMenu" :class="{ 'is-active': isOpen }">
        <span class="bar"></span>
        <span class="bar"></span>
        <span class="bar"></span>
      </button>

      <!-- NAVIGATION MENU -->
      <div :class="['nav-menu', { 'active': isOpen }]">
        
        <!-- GROUP 1: SPECIAL ACTIONS (Reward & Upgrade) -->
        <div class="nav-group special">
            <router-link to="/reward" class="btn-reward retro-font" @click="closeMenu">
                <i class="fas fa-gift"></i> DAILY
            </router-link>
            <router-link to="/pricing" class="btn-upgrade retro-font" @click="closeMenu">
                <i class="fas fa-rocket"></i> UPGRADE
            </router-link>
        </div>

        <!-- GROUP 2: MAIN NAVIGATION -->
        <div class="nav-group main">
            <router-link to="/" @click="closeMenu" class="nav-item retro-font">HOME</router-link>
            
            <template v-if="authStore.isAuthenticated">
                <!-- DEMON MENU -->
                <router-link 
                    v-if="isDemonOrAdmin" 
                    to="/demon" 
                    @click="closeMenu" 
                    class="nav-item retro-font demon-link"
                >
                    <i class="fas fa-skull"></i> DEMON
                </router-link>

                <router-link to="/terminal" @click="closeMenu" class="nav-item retro-font">TERMINAL</router-link>
                <router-link to="/global-chat" @click="closeMenu" class="nav-item retro-font">IRC</router-link>
                <router-link to="/leaderboard" @click="closeMenu" class="nav-item retro-font">RANK</router-link>
            </template>
            
            <router-link v-else to="/about" @click="closeMenu" class="nav-item retro-font">ABOUT</router-link>
        </div>

        <!-- GROUP 3: UTILS & PROFILE -->
        <div v-if="authStore.isAuthenticated" class="nav-group utils">
            <!-- Icons Only for Desktop to save space -->
            <router-link to="/history" @click="closeMenu" class="icon-link" title="History"><i class="fas fa-history"></i></router-link>
            <router-link to="/quotes" @click="closeMenu" class="icon-link" title="Quotes"><i class="fas fa-quote-right"></i></router-link>
            <router-link to="/docs" @click="closeMenu" class="icon-link" title="Documentation"><i class="fas fa-book"></i></router-link>

            <!-- PROFILE DROPDOWN / LINK -->
            <div class="profile-wrapper">
                <router-link to="/profile" @click="closeMenu" class="profile-pill">
                    <img :src="authStore.user?.avatarUrl" class="nav-avatar" />
                    <span class="p-name">{{ authStore.user?.username }}</span>
                </router-link>
                
                <div class="mini-actions">
                    <router-link v-if="authStore.isAdmin" to="/admin" @click="closeMenu" class="mini-btn gold" title="Admin Panel"><i class="fas fa-user-shield"></i></router-link>
                    <a @click="handleLogout" class="mini-btn danger" title="Logout"><i class="fas fa-power-off"></i></a>
                </div>
            </div>
        </div>

      </div>
    </div>
  </nav>
</template>

<script setup>
import { ref, computed } from 'vue';
import { useAuthStore } from '../stores/authStore';
import { useConfigStore } from '../stores/configStore';
import { useRouter } from 'vue-router';

const authStore = useAuthStore();
const configStore = useConfigStore();
const router = useRouter();
const isOpen = ref(false);

const isDemonOrAdmin = computed(() => {
    const role = authStore.user?.role;
    return role === 'demon' || role === 'admin';
});

const toggleMenu = () => isOpen.value = !isOpen.value;
const closeMenu = () => isOpen.value = false;

const handleLogout = () => {
  closeMenu();
  authStore.logout();
  router.push('/login');
};
</script>

<style scoped>
/* --- COMPACT NAVBAR STYLING --- */
.navbar { 
    background: rgba(2, 6, 23, 0.98); 
    border-bottom: 1px solid var(--primary); /* Border lebih tipis */
    position: sticky; top: 0; z-index: 1000; 
    backdrop-filter: blur(8px);
    height: 50px; /* TINGGI DIPERKECIL AGAR LEBIH RAMPING */
}

.nav-container { 
    max-width: 1400px; margin: 0 auto; padding: 0 15px; 
    display: flex; justify-content: space-between; align-items: center; 
    height: 100%;
}

/* BRAND */
.brand { display: flex; align-items: center; gap: 8px; }
.logo { color: white; font-size: 0.9rem; white-space: nowrap; text-shadow: 0 0 5px var(--primary); }
.ver { font-size: 0.5rem; color: var(--accent); position: relative; top: -2px; }
.status-indicator { width: 6px; height: 6px; border-radius: 50%; background: #10b981; box-shadow: 0 0 5px #10b981; }

/* HAMBURGER */
.menu-toggle { display: none; flex-direction: column; justify-content: space-between; width: 24px; height: 16px; background: none; border: none; cursor: pointer; }
.bar { height: 2px; width: 100%; background-color: var(--primary); transition: 0.3s; border-radius: 2px; }
.menu-toggle.is-active .bar:nth-child(1) { transform: translateY(7px) rotate(45deg); }
.menu-toggle.is-active .bar:nth-child(2) { opacity: 0; }
.menu-toggle.is-active .bar:nth-child(3) { transform: translateY(-7px) rotate(-45deg); }

/* DESKTOP MENU LAYOUT */
.nav-menu { display: flex; align-items: center; gap: 15px; height: 100%; }
.nav-group { display: flex; align-items: center; gap: 15px; }

/* NAV ITEMS (Compact Font) */
.nav-item { 
    color: var(--text-dim); font-size: 0.65rem; text-decoration: none; 
    transition: 0.2s; white-space: nowrap; display: flex; align-items: center; gap: 5px;
}
.nav-item:hover, .nav-item.router-link-active { color: var(--accent); text-shadow: 0 0 5px var(--accent); }

/* BUTTONS */
.btn-upgrade { 
    background: linear-gradient(45deg, #7f1d1d, #ef4444); color: white !important; 
    padding: 4px 10px; border-radius: 3px; font-weight: bold; border: 1px solid #fca5a5; 
    font-size: 0.55rem; text-decoration: none;
}
.btn-reward { 
    background: linear-gradient(45deg, #059669, #10b981); color: white !important; 
    padding: 4px 10px; border-radius: 3px; font-weight: bold; border: 1px solid #a7f3d0; 
    font-size: 0.55rem; text-decoration: none; animation: bounce 2s infinite;
}
.demon-link { color: #ef4444 !important; font-weight: bold; animation: glow 2s infinite; }

/* UTILS & PROFILE */
.icon-link { color: #666; font-size: 0.8rem; transition: 0.2s; }
.icon-link:hover { color: white; }

.profile-wrapper { display: flex; align-items: center; gap: 8px; border-left: 1px solid #333; padding-left: 15px; margin-left: 5px; }
.profile-pill { 
    display: flex; align-items: center; gap: 6px; text-decoration: none;
    background: rgba(255,255,255,0.05); padding: 3px 8px; border-radius: 20px; border: 1px solid #333;
}
.profile-pill:hover { border-color: var(--accent); background: rgba(59,130,246,0.1); }
.nav-avatar { width: 20px; height: 20px; border-radius: 50%; }
.p-name { font-size: 0.65rem; color: #ccc; font-weight: bold; font-family: 'Roboto'; }

.mini-actions { display: flex; gap: 5px; }
.mini-btn { 
    font-size: 0.7rem; color: #666; cursor: pointer; padding: 4px; transition: 0.2s;
}
.mini-btn:hover { color: white; }
.mini-btn.danger:hover { color: var(--danger); }
.mini-btn.gold:hover { color: #fbbf24; }

/* ANIMATIONS */
@keyframes bounce { 0%, 20%, 50%, 80%, 100% {transform: translateY(0);} 40% {transform: translateY(-2px);} 60% {transform: translateY(-1px);} }
@keyframes glow { 0%, 100% { text-shadow: 0 0 5px #ef4444; } 50% { text-shadow: 0 0 10px #ef4444; } }

/* ================= MOBILE RESPONSIVE ================= */
@media (max-width: 1024px) {
    .menu-toggle { display: flex; }

    /* MOBILE DRAWER (SCROLLABLE & FULL WIDTH) */
    .nav-menu {
        position: absolute;
        top: 50px; /* Sesuai tinggi navbar */
        left: 0; width: 100%;
        background: rgba(2, 6, 23, 0.98);
        flex-direction: column;
        align-items: stretch;
        padding: 0;
        gap: 0;
        max-height: 0;
        overflow-y: auto; /* SCROLL ENABLED */
        overflow-x: hidden;
        transition: max-height 0.4s ease-in-out;
        border-bottom: 1px solid var(--primary);
        box-shadow: 0 10px 30px rgba(0,0,0,0.9);
    }

    .nav-menu.active {
        max-height: 85vh; /* Max height for scroll */
        padding-bottom: 20px;
    }

    /* MOBILE GROUPS */
    .nav-group { 
        flex-direction: column; align-items: stretch; gap: 0; width: 100%; 
    }
    .special { 
        flex-direction: row; gap: 10px; padding: 15px 20px; 
        border-bottom: 1px solid #1e293b; 
    }
    .btn-upgrade, .btn-reward { flex: 1; text-align: center; padding: 8px; font-size: 0.7rem; }

    /* MOBILE ITEMS */
    .nav-item {
        padding: 15px 20px;
        background: transparent;
        border-bottom: 1px solid #1e1e1e;
        justify-content: flex-start;
        font-size: 0.8rem;
        width: 100%;
    }
    .nav-item:active { background: rgba(59, 130, 246, 0.1); }

    /* UTILS & PROFILE MOBILE */
    .utils { 
        flex-direction: row; flex-wrap: wrap; padding: 10px 20px; 
        border-left: none; justify-content: space-around; background: #050a14;
    }
    .icon-link { 
        font-size: 1rem; padding: 10px; border: 1px solid #333; 
        border-radius: 6px; width: 30%; text-align: center;
    }

    .profile-wrapper { 
        border-left: none; padding: 15px 20px; margin: 0; 
        flex-direction: row; justify-content: space-between; width: 100%;
        background: #0f172a; border-top: 1px solid var(--primary);
    }
    .profile-pill { background: none; border: none; padding: 0; }
    .nav-avatar { width: 35px; height: 35px; }
    .p-name { font-size: 0.9rem; }
    .mini-actions { gap: 20px; }
    .mini-btn { font-size: 1.2rem; }
}
</style>
