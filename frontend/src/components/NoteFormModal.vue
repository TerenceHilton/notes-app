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
  }
);

function validate() {
  errors.title = !form.title.trim() ? 'Title is required.' : form.title.length > TITLE_MAX ? `Max ${TITLE_MAX} characters.` : '';
  errors.content = !form.content.trim() ? 'Content is required.' : '';
  return !errors.title && !errors.content;
}

function submit() {
  if (!validate()) return;
  emit('save', { title: form.title.trim(), content: form.content.trim() });
}
</script>

<template>
  <Transition name="modal">
    <div
      v-if="open"
      class="fixed inset-0 z-40 flex items-end justify-center bg-slate-900/40 p-0 backdrop-blur-sm sm:items-center sm:p-4"
      @click.self="emit('close')"
      @keydown.esc="emit('close')"
    >
      <form
        class="modal-panel w-full max-w-xl rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
        role="dialog"
        aria-modal="true"
        :aria-label="isEdit ? 'Edit note' : 'New note'"
        novalidate
        @submit.prevent="submit"
      >
        <div class="mb-5 flex items-center justify-between">
          <h2 class="text-xl font-semibold text-slate-900">{{ isEdit ? 'Edit note' : 'New note' }}</h2>
          <button type="button" class="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600" aria-label="Close" @click="emit('close')">
            <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" d="M6 6l12 12M18 6 6 18" /></svg>
          </button>
        </div>

        <label class="mb-1.5 block text-sm font-medium text-slate-700" for="note-title">Title</label>
        <input
          id="note-title"
          ref="titleInput"
          v-model="form.title"
          type="text"
          :maxlength="TITLE_MAX"
          placeholder="e.g. Meeting notes"
          class="w-full rounded-xl border bg-slate-50 px-4 py-2.5 text-slate-900 outline-none transition focus:bg-white focus:ring-4"
          :class="errors.title ? 'border-rose-300 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'"
        />
        <div class="mt-1 flex justify-between text-xs">
          <span class="text-rose-500">{{ errors.title }}</span>
          <span class="text-slate-400">{{ form.title.length }}/{{ TITLE_MAX }}</span>
        </div>

        <label class="mb-1.5 mt-3 block text-sm font-medium text-slate-700" for="note-content">Content</label>
        <textarea
          id="note-content"
          v-model="form.content"
          rows="8"
          placeholder="Write your note..."
          class="w-full resize-y rounded-xl border bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:bg-white focus:ring-4"
          :class="errors.content ? 'border-rose-300 focus:ring-rose-100' : 'border-slate-200 focus:border-indigo-400 focus:ring-indigo-100'"
        ></textarea>
        <p class="mt-1 h-4 text-xs text-rose-500">{{ errors.content }}</p>

        <div class="mt-5 flex justify-end gap-3">
          <button type="button" class="rounded-xl px-4 py-2.5 font-medium text-slate-600 transition hover:bg-slate-100" @click="emit('close')">Cancel</button>
          <button
            type="submit"
            :disabled="saving"
            class="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-2.5 font-medium text-white shadow-md shadow-indigo-200 transition hover:brightness-110 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <svg v-if="saving" class="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none"><circle cx="12" cy="12" r="10" stroke="currentColor" stroke-width="3" class="opacity-25" /><path d="M22 12a10 10 0 0 0-10-10" stroke="currentColor" stroke-width="3" /></svg>
            {{ saving ? 'Saving...' : isEdit ? 'Save changes' : 'Create note' }}
          </button>
        </div>
      </form>
    </div>
  </Transition>
</template>
