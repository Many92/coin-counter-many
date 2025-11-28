<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated class="bg-primary text-white">
      <q-toolbar>
        <q-btn flat dense round icon="menu" aria-label="Menu" @click="toggleLeftDrawer" />

        <q-toolbar-title class="text-center">
          💰 <span v-if="!store.nameSession"> Contador de Monedas </span>
          <span v-else>CM {{ store.nameSession }} </span>
        </q-toolbar-title>

        <q-btn flat dense round icon="settings" @click="showSettings = true" />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" show-if-above bordered class="bg-grey-1">
      <q-scroll-area class="fit">
        <q-list>
          <q-item-label header class="text-primary text-weight-bold">
            <q-icon name="account_balance_wallet" class="q-mr-sm" />
            Menú Principal
          </q-item-label>

          <q-item
            clickable
            v-ripple
            @click="currentView = 'counter'"
            :class="{ 'bg-primary text-white': currentView === 'counter' }"
          >
            <q-item-section avatar>
              <q-icon name="calculate" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Contador</q-item-label>
              <q-item-label caption>Contar monedas</q-item-label>
            </q-item-section>
          </q-item>

          <q-item
            clickable
            v-ripple
            @click="currentView = 'sessions'"
            :class="{ 'bg-primary text-white': currentView === 'sessions' }"
          >
            <q-item-section avatar>
              <q-icon name="history" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Sesiones</q-item-label>
              <q-item-label caption>Ver guardadas</q-item-label>
            </q-item-section>
          </q-item>

          <q-item
            clickable
            v-ripple
            @click="currentView = 'currencies'"
            :class="{ 'bg-primary text-white': currentView === 'currencies' }"
          >
            <q-item-section avatar>
              <q-icon name="attach_money" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Monedas</q-item-label>
              <q-item-label caption>Gestionar monedas</q-item-label>
            </q-item-section>
          </q-item>

          <q-separator spaced />

          <q-item clickable v-ripple @click="showSettings = true">
            <q-item-section avatar>
              <q-icon name="settings" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Configuración</q-item-label>
              <q-item-label caption>Ajustes de la app</q-item-label>
            </q-item-section>
          </q-item>

          <q-item clickable v-ripple @click="showAbout = true">
            <q-item-section avatar>
              <q-icon name="info" />
            </q-item-section>
            <q-item-section>
              <q-item-label>Acerca de</q-item-label>
              <q-item-label caption>Información</q-item-label>
            </q-item-section>
          </q-item>
        </q-list>
      </q-scroll-area>
    </q-drawer>

    <q-page-container>
      <router-view :current-view="currentView" @update-view="currentView = $event" />
    </q-page-container>

    <q-dialog v-model="showSettings" persistent>
      <q-card style="min-width: 400px">
        <q-card-section class="row items-center">
          <q-icon name="settings" size="md" class="q-mr-md" />
          <div class="text-h6">Configuración</div>
          <q-space />
          <q-btn icon="close" flat round dense v-close-popup />
        </q-card-section>

        <q-separator />

        <q-card-section>
          <div class="q-gutter-md">
            <q-input v-model="currentName" label="Nombre" filled @keypress.enter="saveName" />

            <q-select
              v-model="settings.theme"
              :options="themeOptions"
              label="Tema"
              filled
              emit-value
              map-options
            />

            <q-toggle v-model="settings.autoSave" label="Autoguardado" left-label />

            <q-toggle v-model="settings.showTutorial" label="Mostrar tutorial" left-label />
          </div>
        </q-card-section>

        <q-separator />

        <q-card-actions align="right">
          <q-btn flat label="Cancelar" color="grey" v-close-popup />
          <q-btn flat label="Guardar" color="primary" @click="saveSettings" />
        </q-card-actions>
      </q-card>
    </q-dialog>

    <q-dialog v-model="showAbout">
      <q-card style="min-width: 350px">
        <q-card-section class="text-center">
          <div class="text-h4 q-mb-md">💰</div>
          <div class="text-h6">Contador de Monedas</div>
          <div class="text-caption text-grey-6 q-mt-sm">v1.0.0</div>
        </q-card-section>

        <q-card-section>
          <p>Aplicación moderna para contar diferentes denominaciones de dinero.</p>
          <p class="text-caption text-grey-7 text-center">
            Desarrollado con Vue 3 + Quasar Framework por <span class="text-bold">many@code</span>
          </p>
        </q-card-section>

        <q-card-actions align="right">
          <q-btn flat label="Cerrar" color="primary" v-close-popup />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </q-layout>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useQuasar } from 'quasar';
import { useCounterStore } from 'src/stores/counter-store';
import { onMounted } from 'vue';

const $q = useQuasar();
const leftDrawerOpen = ref(false);
const currentView = ref('counter');
const showSettings = ref(false);
const showAbout = ref(false);
const currentName = ref('');
const store = useCounterStore();

const settings = ref({
  theme: 'auto',
  autoSave: true,
  showTutorial: true,
});

const themeOptions = [
  { label: 'Auto', value: 'auto' },
  { label: 'Claro', value: 'light' },
  { label: 'Oscuro', value: 'dark' },
];

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

function saveSettings() {
  console.log('Settings saved');
  switch (settings.value.theme) {
    case 'auto':
      $q.dark.set('auto');
      break;
    case 'dark':
      $q.dark.set(true);
      break;
    default:
      $q.dark.set(false);
      break;
  }
  localStorage.setItem('settings', JSON.stringify(settings.value));
  saveName();
  showSettings.value = false;
}

const saveName = () => {
  store.saveNameSession(currentName.value);
};
onMounted(() => {
  store.loadStoredData();
  console.log('Mounted ', store.nameSession);
});
</script>
