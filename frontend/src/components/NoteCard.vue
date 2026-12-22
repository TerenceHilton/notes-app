<script setup>
import { computed } from 'vue';

const props = defineProps({
  note: { type: Object, required: true },
});
const emit = defineEmits(['edit', 'delete']);

const updated = computed(() =>
  new Date(props.note.updated_at).toLocaleString(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
);
</script>

<template>
  <article
    class="group relative flex h-full flex-col rounded-2xl border border-slate-200/80 bg-white/80 p-5 shadow-sm backdrop-blur transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-lg hover:shadow-indigo-100"
  >
    <div class="absolute inset-x-0 top-0 h-1 rounded-t-2xl bg-gradient-to-r from-indigo-500 via-violet-500 to-fuchsia-500 opacity-0 transition group-hover:opacity-100"></div>

    <h3 class="mb-2 line-clamp-2 break-words text-lg font-semibold text-slate-900">{{ note.title }}</h3>
    <p class="mb-4 line-clamp-5 flex-1 whitespace-pre-line break-words text-sm leading-relaxed text-slate-600">{{ note.content }}</p>

    <div class="flex items-center justify-between border-t border-slate-100 pt-3">
      <span class="text-xs text-slate-400" :title="`Created ${new Date(note.created_at).toLocaleString()}`">
        {{ updated }}
      </span>
      <div class="flex gap-1">
        <button
          type="button"
          class="rounded-lg p-2 text-slate-500 transition hover:bg-indigo-50 hover:text-indigo-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-indigo-400"
          :aria-label="`Edit ${note.title}`"
          title="Edit"
          @click="emit('edit', note)"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487a2.1 2.1 0 1 1 2.97 2.97L7.5 19.79l-4 1 1-4 12.362-12.303Z" /></svg>
        </button>
        <button
          type="button"
          class="rounded-lg p-2 text-slate-500 transition hover:bg-rose-50 hover:text-rose-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-rose-400"
          :aria-label="`Delete ${note.title}`"
          title="Delete"
          @click="emit('delete', note)"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M10 11v6M14 11v6M5 7l1 12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2l1-12M9 7V4h6v3" /></svg>
        </button>
      </div>
    </div>
  </article>
</template>
