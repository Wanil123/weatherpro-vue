<template>
  <section class="decision-page" aria-labelledby="decision-title">
    <p class="empty-kicker">{{ t('decisionKicker') }}</p>
    <h2 id="decision-title" class="empty-title">{{ t('decisionTitle') }}</h2>
    <p class="empty-text">{{ t('decisionText') }}</p>

    <q-linear-progress v-if="loading" indeterminate color="info" class="q-mt-md" :aria-label="t('decisionLoading')" />

    <q-banner v-else-if="best" rounded class="decision-banner q-mt-md">
      {{ t('decisionBest', { city: best.city }) }}
      <template #action>
        <q-btn flat color="info" :label="t('decisionRetry')" @click="load" />
      </template>
    </q-banner>

    <q-card v-if="!loading && rows.length" flat bordered class="decision-card q-mt-md">
      <q-card-section>
        <q-table
          flat
          dense
          dark
          :rows="rows"
          :columns="columns"
          row-key="city"
          hide-pagination
          :rows-per-page-options="[0]"
        >
          <template #body-cell-score="cell">
            <q-td :props="cell">
              <q-badge :color="cell.row.city === best?.city ? 'positive' : 'grey-8'">
                {{ cell.row.score }}
              </q-badge>
            </q-td>
          </template>
        </q-table>
      </q-card-section>
    </q-card>

    <p v-if="!loading && !rows.length" class="empty-text" role="status">{{ t('decisionEmpty') }}</p>
  </section>
</template>

<script setup>
import { computed, getCurrentInstance, onMounted, ref, watch } from 'vue'
import { QBadge, QBanner, QBtn, QCard, QCardSection, QLinearProgress, QTable, QTd, Quasar } from 'quasar'
import 'quasar/dist/quasar.css'
import { useI18n } from '../i18n/useI18n'
import { useFavoritesStore } from '../stores/favorites'
import { getWeatherByCity, createRequestGroup } from '../services/weatherApi'
import { formatCurrent, formatForecastList } from '../utils/formatters'
import { outdoorScore } from '../utils/decision'

const app = getCurrentInstance()?.appContext.app
if (app && !app.config.globalProperties.$q) {
  app.use(Quasar, { plugins: {} })
}

const { t, lang } = useI18n()
const favorites = useFavoritesStore()
const loading = ref(false)
const rows = ref([])

const FALLBACK = ['Montréal, CA', 'Paris, FR', 'Lyon, FR', 'Québec, CA']

const columns = computed(() => [
  { name: 'city', label: t('decisionColCity'), field: 'city', align: 'left' },
  { name: 'temp', label: t('decisionColTemp'), field: 'temp', align: 'right' },
  { name: 'wind', label: t('decisionColWind'), field: 'wind', align: 'right' },
  { name: 'rain', label: t('decisionColRain'), field: 'rain', align: 'right' },
  { name: 'score', label: t('decisionColScore'), field: 'score', align: 'right' }
])

const best = computed(() => {
  if (!rows.value.length) return null
  return rows.value.reduce((top, row) => (row.score > top.score ? row : top), rows.value[0])
})

async function load() {
  const names = favorites.favorites.length
    ? favorites.favorites.map((fav) => fav.name).slice(0, 6)
    : FALLBACK

  loading.value = true
  rows.value = []
  const signal = createRequestGroup()

  const settled = await Promise.all(names.map(async (name) => {
    try {
      const raw = await getWeatherByCity(name, signal, lang.value)
      const current = formatCurrent(raw, lang.value)
      const forecast = formatForecastList(raw, lang.value)
      const rain = forecast[0]?.precipitation ?? 0
      return {
        city: current.countryCode ? `${current.city}, ${current.countryCode}` : current.city,
        temp: current.temperature == null ? '—' : `${Math.round(current.temperature)}°C`,
        wind: `${Math.round(current.windSpeed)} km/h`,
        rain: `${rain}%`,
        score: outdoorScore({
          temperature: current.temperature,
          windSpeed: current.windSpeed,
          precipitation: rain,
          main: current.main
        })
      }
    } catch {
      return null
    }
  }))

  rows.value = settled.filter(Boolean).sort((a, b) => b.score - a.score)
  loading.value = false
}

function setTitle() {
  document.title = `${t('navDecision')} — WeatherPro`
}

onMounted(() => {
  setTitle()
  load()
})

watch(lang, () => {
  setTitle()
  load()
})
</script>

<style scoped>
.decision-page {
  padding: 1.25rem;
  border-radius: 1rem;
  background: rgba(8, 12, 28, 0.72);
  border: 1px solid rgba(255, 255, 255, 0.1);
}

.decision-card {
  background: transparent;
}

.decision-banner {
  background: rgba(14, 165, 233, 0.15);
  color: #f8fafc;
  border: 1px solid rgba(125, 211, 252, 0.35);
}
</style>
