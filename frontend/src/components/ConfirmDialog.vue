<script setup>
import { ref, watch, nextTick } from 'vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  title: { type: String, default: 'Are you sure?' },
  message: { type: String, default: '' },
  confirmText: { type: String, default: 'Delete' },
  loading: { type: Boolean, default: false },
});
const emit = defineEmits(['confirm', 'cancel']);

const cancelBtn = ref(null);
watch(
  () => props.open,
  async (open) => {
    if (open) {
      await nextTick();
      cancelBtn.value?.focus(); // safer default focus for a destructive action
    }
  }
);
</script>

<template>
  <Transition name="modal">
    <div
      v-if="open"
      class="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-md"
      @click.self="emit('cancel')"
      @keydown.esc="emit('cancel')"
    >
      <div
        class="modal-panel w-full max-w-sm rounded-3xl border border-white/15 bg-neutral-950 p-6 text-center shadow-[0_0_80px_-20px_rgba(255,255,255,0.25)]"
        role="alertdialog"
        aria-modal="true"
        :aria-label="title"
      >
        <div class="relative mx-auto mb-4 flex h-12 w-12 items-center justify-center">
          <span class="absolute inset-0 animate-ping rounded-full bg-white/20"></span>
          <span class="relative flex h-12 w-12 items-center justify-center rounded-full bg-white text-black">
            <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
          </span>
        </div>
        <h2 class="mb-2 text-lg font-semibold text-white">{{ title }}</h2>
        <p class="mb-6 break-words text-sm text-neutral-400">{{ message }}</p>
        <div class="flex gap-3">
          <button
            ref="cancelBtn"
            type="button"
            class="flex-1 rounded-xl border border-white/20 px-4 py-2.5 font-medium text-white transition hover:bg-white/10 focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
            @click="emit('cancel')"
          >
            Cancel
          </button>
          <button
            type="button"
            :disabled="loading"
            class="flex-1 rounded-xl bg-white px-4 py-2.5 font-semibold text-black transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_-6px_rgba(255,255,255,0.5)] active:scale-95 disabled:opacity-60"
            @click="emit('confirm')"
          >
            {{ loading ? 'Deleting...' : confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
