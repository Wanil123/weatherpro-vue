<template>
  <!-- Skip-link a11y -->
  <a href="#main-content" class="skip-link">{{ t('skipToContent') }}</a>

  <!-- Background layers -->
  <WeatherBackground :theme="themeKey" />
  <ParticleCanvas :theme="themeKey" :mouseX="mouseX" :mouseY="mouseY" />
  <ToastNotifications />

  <main id="main-content" class="min-h-screen min-h-[100dvh] relative z-10" @mousemove="onMouseMove">
    <div class="max-w-5xl mx-auto px-3 sm:px-6 py-6 sm:py-8 md:py-12">

      <!-- Header -->
      <header class="flex flex-wrap items-center justify-between gap-x-3 gap-y-2 mb-6 sm:mb-10">
        <div class="flex items-center gap-3 sm:gap-4">
          <div class="relative logo-float">
            <div class="w-9 h-9 sm:w-11 sm:h-11 rounded-xl sm:rounded-2xl flex items-center justify-center border-gradient"
                 style="background: rgba(255,255,255,0.04);">
              <svg class="w-5 h-5 sm:w-6 sm:h-6 text-sky-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.5" aria-hidden="true" focusable="false">
                <path stroke-linecap="round" stroke-linejoin="round" d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
              </svg>
            </div>
            <div class="absolute -bottom-0.5 -right-0.5 w-2 h-2 sm:w-2.5 sm:h-2.5 bg-emerald-400 rounded-full ring-2 ring-[#050510]" aria-hidden="true" />
          </div>
          <div>
            <h1 class="text-lg sm:text-xl md:text-2xl font-bold tracking-tight text-gradient-brand">
              {{ t('appTitle') }}
            </h1>
            <p class="text-[11px] sm:text-xs text-slate-300 tracking-wider uppercase hidden sm:block">{{ t('appSubtitle') }}</p>
          </div>
        </div>

        <div class="flex flex-wrap items-center justify-end gap-2 sm:gap-3">
          <nav class="main-nav" :aria-label="t('mainNav')">
            <RouterLink to="/" class="nav-link">{{ t('navForecast') }}</RouterLink>
            <RouterLink to="/decision" class="nav-link">{{ t('navDecision') }}</RouterLink>
          </nav>
          <button
            type="button"
            @click="toggleLang"
            class="lang-toggle"
            :aria-label="t('langSwitchAria', { to: lang === 'fr' ? 'English' : 'Français' })"
          >
            <span class="lang-flag" aria-hidden="true">{{ lang === 'fr' ? '🇫🇷' : '🇬🇧' }}</span>
            <span class="lang-code">{{ t('langLabel') }}</span>
          </button>
        </div>
      </header>

      <RouterView />

      <!-- Footer -->
      <footer class="mt-12 sm:mt-16 pt-6 sm:pt-8 border-t border-white/5 text-center">
        <p class="text-xs text-slate-300">
          {{ t('footerData') }}
          <a href="https://open-meteo.com/" target="_blank" rel="noopener noreferrer"
             class="text-slate-100 hover:text-sky-300 transition-colors duration-300 underline-offset-2 hover:underline">
            Open-Meteo
          </a>
          · {{ t('footerBuilt') }}
        </p>
      </footer>
    </div>

  </main>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount, watch } from 'vue'
import { RouterLink, RouterView } from 'vue-router'
import WeatherBackground from './components/WeatherBackground.vue'
import ToastNotifications from './components/ToastNotifications.vue'
import ParticleCanvas from './components/ParticleCanvas.vue'
import { useWeather } from './composables/useWeather'
import { themeFromCondition } from './utils/themes'
import { useI18n } from './i18n/useI18n'
import { useFavoritesStore } from './stores/favorites'

const { t, lang, toggleLang } = useI18n()
const { current } = useWeather()
const favorites = useFavoritesStore()

onMounted(() => {
  favorites.pull()
})

// Mousemove throttle via rAF (au lieu d'écrire sur chaque pixel)
const mouseX = ref(0)
const mouseY = ref(0)
let pendingMouse = null
let mouseRaf = null

function onMouseMove(e) {
  pendingMouse = { x: e.clientX, y: e.clientY }
  if (mouseRaf == null) {
    mouseRaf = requestAnimationFrame(() => {
      if (pendingMouse) {
        mouseX.value = pendingMouse.x
        mouseY.value = pendingMouse.y
      }
      mouseRaf = null
    })
  }
}

onBeforeUnmount(() => {
  if (mouseRaf != null) cancelAnimationFrame(mouseRaf)
})

const themeKey = computed(() =>
  themeFromCondition(current.value?.main ?? 'Clear', current.value?.isNight)
)

// Met à jour <meta name="theme-color"> dynamiquement selon le thème météo
const THEME_COLORS = {
  Clear: '#0c1445',
  Clouds: '#0d1117',
  Rain: '#0c1a3a',
  Snow: '#121d33',
  Thunderstorm: '#150020',
  Night: '#050510',
  Fog: '#1a1a2e'
}
watch(themeKey, (val) => {
  if (typeof document === 'undefined') return
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', THEME_COLORS[val] || THEME_COLORS.Night)
})
</script>

<style>
.slide-fade-enter-active { transition: opacity 0.5s cubic-bezier(0.22, 1, 0.36, 1), transform 0.5s cubic-bezier(0.22, 1, 0.36, 1); }
.slide-fade-leave-active { transition: opacity 0.3s cubic-bezier(0.4, 0, 0.2, 1), transform 0.3s cubic-bezier(0.4, 0, 0.2, 1); }
.slide-fade-enter-from { opacity: 0; transform: translateY(24px); }
.slide-fade-leave-to { opacity: 0; transform: translateY(-12px); }

.fade-enter-active, .fade-leave-active { transition: opacity 0.25s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }

.logo-float { animation: logo-float 4s ease-in-out infinite; }
@keyframes logo-float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-3px); }
}

.empty-card {
  padding: 1.5rem 1.25rem;
  border-radius: 1rem;
  background: rgba(8, 12, 28, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(16px);
}

.empty-kicker {
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: #7dd3fc;
  font-weight: 600;
}

.empty-title {
  margin-top: 0.4rem;
  font-size: 1.35rem;
  font-weight: 700;
  color: #f8fafc;
}

.empty-text {
  margin-top: 0.55rem;
  max-width: 38rem;
  color: #cbd5e1;
  font-size: 0.95rem;
  line-height: 1.5;
}

.empty-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
  margin-top: 1.1rem;
}

.lang-toggle {
  display: flex;
  align-items: center;
  gap: 0.4rem;
  padding: 0.5rem 0.75rem;
  min-height: 44px;
  border-radius: 0.75rem;
  background: rgba(255, 255, 255, 0.05);
  border: 1px solid rgba(255, 255, 255, 0.1);
  cursor: pointer;
  transition: background-color 0.25s ease, border-color 0.25s ease, color 0.25s ease, transform 0.25s ease;
  font-size: 0.75rem;
  color: #e2e8f0;
}

.lang-toggle:hover {
  background: rgba(255, 255, 255, 0.1);
  border-color: rgba(255, 255, 255, 0.18);
  color: white;
  transform: translateY(-1px);
}

.lang-toggle:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px rgba(14, 165, 233, 0.5);
}

.main-nav {
  display: flex;
  gap: 0.35rem;
}

.nav-link {
  display: inline-flex;
  align-items: center;
  min-height: 44px;
  padding: 0.4rem 0.75rem;
  border-radius: 0.75rem;
  color: #e2e8f0;
  font-size: 0.8rem;
  font-weight: 600;
  text-decoration: none;
  border: 1px solid transparent;
}

.nav-link:hover {
  background: rgba(255, 255, 255, 0.06);
}

.nav-link.router-link-active {
  background: rgba(14, 165, 233, 0.16);
  border-color: rgba(125, 211, 252, 0.35);
  color: #f0f9ff;
}

.lang-flag { font-size: 0.875rem; line-height: 1; }
.lang-code { font-weight: 700; font-size: 0.65rem; letter-spacing: 0.08em; text-transform: uppercase; }

/* Skip-link a11y */
.skip-link {
  position: absolute;
  top: -100px;
  left: 8px;
  z-index: 999;
  padding: 0.5rem 1rem;
  background: #0ea5e9;
  color: white;
  border-radius: 0.5rem;
  font-weight: 600;
  font-size: 0.8125rem;
  transition: top 0.2s ease;
}
.skip-link:focus { top: 8px; }

@media (prefers-reduced-motion: reduce) {
  .logo-float { animation: none; }
  .lang-toggle { transition: none; }
}
</style>
