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
      class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm"
      @click.self="emit('cancel')"
      @keydown.esc="emit('cancel')"
    >
      <div class="modal-panel w-full max-w-sm rounded-3xl bg-white p-6 text-center shadow-2xl" role="alertdialog" aria-modal="true" :aria-label="title">
        <div class="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-600">
          <svg class="h-6 w-6" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
        </div>
        <h2 class="mb-2 text-lg font-semibold text-slate-900">{{ title }}</h2>
        <p class="mb-6 break-words text-sm text-slate-500">{{ message }}</p>
        <div class="flex gap-3">
          <button ref="cancelBtn" type="button" class="flex-1 rounded-xl border border-slate-200 px-4 py-2.5 font-medium text-slate-700 transition hover:bg-slate-50" @click="emit('cancel')">Cancel</button>
          <button
            type="button"
            :disabled="loading"
            class="flex-1 rounded-xl bg-rose-600 px-4 py-2.5 font-medium text-white shadow-md shadow-rose-200 transition hover:bg-rose-700 active:scale-95 disabled:opacity-60"
            @click="emit('confirm')"
          >
            {{ loading ? 'Deleting...' : confirmText }}
          </button>
        </div>
      </div>
    </div>
  </Transition>
</template>
