<script setup>
import { reactive, ref, watch, nextTick, computed } from 'vue';

const props = defineProps({
  open: { type: Boolean, default: false },
  note: { type: Object, default: null }, // null = create mode
  saving: { type: Boolean, default: false },
  serverErrors: { type: Object, default: () => ({}) },
});
const emit = defineEmits(['close', 'save']);

const TITLE_MAX = 255;
const form = reactive({ title: '', content: '' });
const errors = reactive({ title: '', content: '' });
const titleInput = ref(null);
const shaking = ref(false);
const isEdit = computed(() => !!props.note);

// Reset the form whenever the modal opens
watch(
  () => props.open,
  async (open) => {
    if (!open) return;
    form.title = props.note?.title ?? '';
    form.content = props.note?.content ?? '';
    errors.title = '';
    errors.content = '';
    await nextTick();
    titleInput.value?.focus();
  }
);

// Show validation errors coming back from the API
watch(
  () => props.serverErrors,
  (val) => {
    errors.title = val?.title || '';
    errors.content = val?.content || '';
    if (errors.title || errors.content) shake();
  }
);

function shake() {
  shaking.value = false;
  requestAnimationFrame(() => (shaking.value = true));
}

function validate() {
  errors.title = !form.title.trim() ? 'Title is required.' : form.title.length > TITLE_MAX ? `Max ${TITLE_MAX} characters.` : '';
  errors.content = !form.content.trim() ? 'Content is required.' : '';
  return !errors.title && !errors.content;
}

function submit() {
  if (!validate()) return shake();
  emit('save', { title: form.title.trim(), content: form.content.trim() });
}

const inputClass = (hasError) => [
  'w-full rounded-xl border bg-black px-4 text-white placeholder-neutral-600 outline-none transition duration-200 focus:ring-4',
  hasError ? 'border-white ring-white/20 focus:ring-white/20' : 'border-white/15 focus:border-white focus:ring-white/10',
];
</script>

<template>
  <Transition name="modal">
    <div
      v-if="open"
      class="fixed inset-0 z-40 flex items-end justify-center bg-black/70 p-0 backdrop-blur-md sm:items-center sm:p-4"
      @click.self="emit('close')"
      @keydown.esc="emit('close')"
    >
      <form
        class="modal-panel w-full max-w-xl rounded-t-3xl border border-white/15 bg-neutral-950 p-6 shadow-[0_0_80px_-20px_rgba(255,255,255,0.25)] sm:rounded-3xl"
        :class="{ shake: shaking }"
        role="dialog"
        aria-modal="true"
        :aria-label="isEdit ? 'Edit note' : 'New note'"
        novalidate
        @animationend="shaking = false"
        @submit.prevent="submit"
      >
        <div class="mb-5 flex items-center justify-between">
          <h2 class="text-xl font-semibold text-white">{{ isEdit ? 'Edit note' : 'New note' }}</h2>
          <button
            type="button"
            class="rounded-lg p-1.5 text-neutral-500 transition duration-300 hover:rotate-90 hover:bg-white/10 hover:text-white"
            aria-label="Close"
            @click="emit('close')"
          >
            <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <label class="mb-1.5 block text-sm font-medium text-neutral-300" for="note-title">Title</label>
        <input
          id="note-title"
          ref="titleInput"
          v-model="form.title"
          type="text"
          :maxlength="TITLE_MAX"
          placeholder="e.g. Meeting notes"
          class="py-2.5"
          :class="inputClass(errors.title)"
        />
        <div class="mt-1 flex justify-between text-xs">
          <span class="text-white">{{ errors.title ? `⚠ ${errors.title}` : '' }}</span>
          <span class="tabular-nums text-neutral-500">{{ form.title.length }}/{{ TITLE_MAX }}</span>
        </div>

        <label class="mb-1.5 mt-3 block text-sm font-medium text-neutral-300" for="note-content">Content</label>
        <textarea
          id="note-content"
          v-model="form.content"
          rows="8"
          placeholder="Write your note..."
          class="resize-y py-3"
          :class="inputClass(errors.content)"
        ></textarea>
        <p class="mt-1 h-4 text-xs text-white">{{ errors.content ? `⚠ ${errors.content}` : '' }}</p>

        <div class="mt-5 flex justify-end gap-3">
          <button type="button" class="rounded-xl px-4 py-2.5 font-medium text-neutral-400 transition hover:bg-white/10 hover:text-white" @click="emit('close')">Cancel</button>
          <button
            type="submit"
            :disabled="saving"
            class="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 font-semibold text-black transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_8px_30px_-6px_rgba(255,255,255,0.5)] active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg v-if="saving" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" class="opacity-25" /><path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" stroke-width="3" /></svg>
            {{ saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create note' }}
          </button>
        </div>
      </form>
    </div>
  </Transition>
</template>
