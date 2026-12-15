<template>
  <div class="space-y-5 sm:space-y-8">
    <SearchBar :loading="loading" @search="handleSearch" @geolocate="searchCurrentLocation" />

    <Transition name="slide-fade">
      <WeatherGreeting
        v-if="current"
        :key="(current?.city ?? 'pending') + '-' + lang"
        :city="current.city"
        :isNight="current.isNight"
        :temperature="current.temperature"
      />
    </Transition>

    <template v-if="booting || (loading && !current)">
      <div class="grid md:grid-cols-2 gap-4 sm:gap-5">
        <SkeletonLoader type="current" />
        <SkeletonLoader type="details" />
      </div>
      <SkeletonLoader type="forecast" />
    </template>

    <section v-else-if="!current" class="empty-card" role="status">
      <p class="empty-kicker">{{ t('emptyKicker') }}</p>
      <h2 class="empty-title">{{ t('emptyTitle') }}</h2>
      <p class="empty-text">{{ error === 'CITY_NOT_FOUND' ? t('cityNotFound') : t('emptyText') }}</p>
      <div class="empty-actions">
        <button type="button" class="btn-primary" @click="handleSearch('Montréal, CA')">{{ t('tryMontreal') }}</button>
        <button type="button" class="btn-secondary" @click="handleSearch('Paris, FR')">{{ t('tryParis') }}</button>
        <button type="button" class="btn-secondary" @click="searchCurrentLocation">{{ t('geolocateBtn') }}</button>
      </div>
    </section>

    <template v-else>
      <Transition name="slide-fade">
        <div v-if="current" :key="current.city + '-main'" class="grid md:grid-cols-2 gap-4 sm:gap-5">
          <CurrentWeather :data="current" />
          <WeatherDetails :data="current" />
        </div>
      </Transition>

      <Transition name="slide-fade">
        <ForecastList v-if="forecast.length" :key="(current?.city ?? 'pending') + '-forecast'" :items="forecast" />
      </Transition>
    </template>

    <div class="grid md:grid-cols-2 gap-4 sm:gap-5">
      <FavoritesPanel @select="handleSearch" />
      <SearchHistory :items="history" @select="handleSearch" @clear="clearHistory" />
    </div>

    <LoadingSpinner v-if="loading && current" />
  </div>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'
import SearchBar from '../components/SearchBar.vue'
import CurrentWeather from '../components/CurrentWeather.vue'
import ForecastList from '../components/ForecastList.vue'
import WeatherDetails from '../components/WeatherDetails.vue'
import SearchHistory from '../components/SearchHistory.vue'
import FavoritesPanel from '../components/FavoritesPanel.vue'
import LoadingSpinner from '../components/LoadingSpinner.vue'
import SkeletonLoader from '../components/SkeletonLoader.vue'
import WeatherGreeting from '../components/WeatherGreeting.vue'
import { useWeather } from '../composables/useWeather'
import { useGeolocation } from '../composables/useGeolocation'
import { useLocalStorage } from '../composables/useLocalStorage'
import { useI18n } from '../i18n/useI18n'

const DEFAULT_CITY = 'Montréal, CA'

const { t, lang } = useI18n()
const { current, forecast, fetchByCity, fetchByCoords, loading, error } = useWeather()
const { getCoords } = useGeolocation()
const { value: history, push: pushHistory, clear: clearHistory } = useLocalStorage('wp_history', [])
const booting = ref(true)

async function handleSearch(city) {
  if (!city?.trim()) return
  try {
    const ok = await fetchByCity(city.trim())
    if (ok) pushHistory(city.trim())
  } catch {
    // useWeather affiche déjà le toast
  }
}

async function searchCurrentLocation() {
  try {
    const coords = await getCoords()
    if (!coords) return
    await fetchByCoords(coords.lat, coords.lon)
  } catch {
    // toast géré dans les composables
  }
}

// Recharge par coordonnées : « Paris, France » n'est pas un nom pour le géocodeur.
watch(lang, async () => {
  const place = current.value
  if (place?.lat == null || place?.lon == null) return
  try {
    await fetchByCoords(place.lat, place.lon, { silent: true })
  } catch { /* on garde l'affichage précédent */ }
})

onMounted(async () => {
  document.title = current.value?.city ? `${current.value.city} — WeatherPro` : 'WeatherPro'
  try {
    const coords = await getCoords({ silent: true })
    if (coords) {
      const ok = await fetchByCoords(coords.lat, coords.lon)
      if (!ok) await handleSearch(DEFAULT_CITY)
    } else {
      await handleSearch(DEFAULT_CITY)
    }
  } catch {
    await handleSearch(DEFAULT_CITY)
  } finally {
    booting.value = false
  }
})

watch(current, (val) => {
  if (typeof document === 'undefined') return
  document.title = val?.city ? `${val.city} — WeatherPro` : 'WeatherPro'
})
</script>
