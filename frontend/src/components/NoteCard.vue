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
    class="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-white/10 bg-neutral-950 p-5 transition duration-300 ease-out hover:-translate-y-1.5 hover:border-white/40 hover:shadow-[0_20px_50px_-15px_rgba(255,255,255,0.15)]"
  >
    <!-- White line that grows across the top on hover -->
    <span class="absolute left-0 top-0 h-px w-0 bg-white transition-all duration-500 ease-out group-hover:w-full"></span>

    <h3 class="mb-2 line-clamp-2 break-words text-lg font-semibold text-white">{{ note.title }}</h3>
    <p class="mb-4 line-clamp-5 flex-1 whitespace-pre-line break-words text-sm leading-relaxed text-neutral-400 transition-colors duration-300 group-hover:text-neutral-300">{{ note.content }}</p>

    <div class="flex items-center justify-between border-t border-white/10 pt-3">
      <span class="text-xs text-neutral-500" :title="`Created ${new Date(note.created_at).toLocaleString()}`">
        {{ updated }}
      </span>
      <!-- Buttons slide in on hover (always visible on touch screens) -->
      <div class="flex gap-1 transition duration-300 sm:translate-x-2 sm:opacity-60 sm:group-hover:translate-x-0 sm:group-hover:opacity-100">
        <button
          type="button"
          class="rounded-lg p-2 text-neutral-400 transition duration-200 hover:rotate-[-8deg] hover:scale-110 hover:bg-white hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
          :aria-label="`Edit ${note.title}`"
          title="Edit"
          @click="emit('edit', note)"
        >
          <svg class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M16.862 4.487a2.1 2.1 0 1 1 2.97 2.97L7.5 19.79l-4 1 1-4 12.362-12.303Z" /></svg>
        </button>
        <button
          type="button"
          class="rounded-lg p-2 text-neutral-400 transition duration-200 hover:rotate-[8deg] hover:scale-110 hover:bg-white hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-white"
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
