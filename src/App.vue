<template>
  <BootLoader />
  <div class="app-layout">
    <Navbar />
    <!-- Router View dengan padding bawah agar tidak tertutup ticker -->
    <div class="content-wrapper">
        <router-view />
    </div>
    <NewsTicker />
  </div>
</template>

<script setup>
import BootLoader from './components/BootLoader.vue';
import Navbar from './components/Navbar.vue';
import NewsTicker from './components/NewsTicker.vue'; // Import Ticker
</script>

<style>
/* Pastikan konten tidak tertutup navbar atas dan ticker bawah */
.content-wrapper {
    padding-bottom: 40px; /* Space untuk ticker */
    min-height: calc(100vh - 65px);
}
</style>
