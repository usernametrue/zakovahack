<script setup lang="ts">
import { state } from './store'
import Landing from './views/Landing.vue'
import Workspace from './views/Workspace.vue'
import Login from './views/Login.vue'
import Cabinet from './views/Cabinet.vue'
</script>

<template>
  <Landing v-if="state.view === 'landing'" />
  <Login v-else-if="state.view === 'login'" />
  <Cabinet v-else-if="state.view === 'cabinet' && state.user" />
  <Workspace v-else-if="state.case" />
</template>
