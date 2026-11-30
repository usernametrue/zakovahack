<template>
  <span class="logo">
    <svg viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="8" fill="var(--ink)" /><path d="M6 22h7a4 4 0 0 0 4-4v-4a4 4 0 0 1 4-4h5" fill="none" stroke="var(--alimony)" stroke-width="3" stroke-linecap="round" /><circle cx="17" cy="16" r="3" fill="var(--paper)" /></svg>
    <span class="word">Huquqim<span class="tld">.uz</span></span>
  </span>
</template>

<style scoped>
.logo {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  font-weight: 750;
  font-size: 1.15rem;
  letter-spacing: -0.03em;
}
svg {
  width: 30px;
  height: 30px;
}
.tld {
  color: var(--ink-faint);
  font-weight: 500;
}
</style>
