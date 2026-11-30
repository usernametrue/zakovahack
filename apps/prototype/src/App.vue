<script setup lang="ts">
import { state } from './store'
import Landing from './views/Landing.vue'
import Workspace from './views/Workspace.vue'
</script>

<template>
  <Landing v-if="state.view === 'landing'" />
  <Workspace v-else-if="state.case" />
</template>
