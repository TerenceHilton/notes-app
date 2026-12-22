<script setup>
import { ref, computed, onMounted, watch } from 'vue';
import { notesApi } from './api.js';
import NoteCard from './components/NoteCard.vue';
import NoteFormModal from './components/NoteFormModal.vue';
import ConfirmDialog from './components/ConfirmDialog.vue';

// ----- State -----
const notes = ref([]);
const loading = ref(true);
const loadError = ref('');
const search = ref('');

const formOpen = ref(false);
const editingNote = ref(null);
const saving = ref(false);
const serverErrors = ref({});

const deleteTarget = ref(null);
const deleting = ref(false);

const toast = ref(null);
let toastTimer;
let toastId = 0;

// ----- Helpers -----
function showToast(message, type = 'success') {
  clearTimeout(toastTimer);
  toast.value = { id: ++toastId, message, type };
  toastTimer = setTimeout(() => (toast.value = null), 3000);
}

const noteCount = computed(() => notes.value.length);

// ----- Read -----
async function loadNotes() {
  loading.value = true;
  loadError.value = '';
  try {
    notes.value = await notesApi.list(search.value.trim());
  } catch (err) {
    loadError.value = err.message || 'Could not load notes.';
  } finally {
    loading.value = false;
  }
}

// Debounced search (waits until the user stops typing)
let searchTimer;
watch(search, () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(loadNotes, 300);
});

onMounted(loadNotes);

// ----- Create / Update -----
function openCreate() {
  editingNote.value = null;
  serverErrors.value = {};
  formOpen.value = true;
}

function openEdit(note) {
  editingNote.value = note;
  serverErrors.value = {};
  formOpen.value = true;
}

async function saveNote(payload) {
  saving.value = true;
  serverErrors.value = {};
  try {
    if (editingNote.value) {
      const updated = await notesApi.update(editingNote.value.id, payload);
      // Move the updated note to the top (list is sorted by last updated)
      notes.value = [updated, ...notes.value.filter((n) => n.id !== updated.id)];
      showToast('Note updated');
    } else {
      const created = await notesApi.create(payload);
      notes.value = [created, ...notes.value];
      showToast('Note created');
    }
    formOpen.value = false;
  } catch (err) {
    if (err.details) serverErrors.value = err.details;
    else showToast(err.message || 'Could not save note.', 'error');
  } finally {
    saving.value = false;
  }
}

// ----- Delete (with confirmation) -----
function askDelete(note) {
  deleteTarget.value = note;
}

async function confirmDelete() {
  if (!deleteTarget.value) return;
  deleting.value = true;
  try {
    await notesApi.remove(deleteTarget.value.id);
    notes.value = notes.value.filter((n) => n.id !== deleteTarget.value.id);
    showToast('Note deleted');
    deleteTarget.value = null;
  } catch (err) {
    showToast(err.message || 'Could not delete note.', 'error');
  } finally {
    deleting.value = false;
  }
}
</script>

<template>
  <div class="mx-auto max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
    <!-- Header -->
    <header class="flex flex-col gap-6 py-8 sm:flex-row sm:items-end sm:justify-between sm:py-14">
      <div>
        <div
          class="fade-up mb-3 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium tracking-wide text-neutral-300"
          style="--delay: 0ms"
        >
          <span class="relative flex h-2 w-2">
            <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-white opacity-60"></span>
            <span class="relative inline-flex h-2 w-2 rounded-full bg-white"></span>
          </span>
          SIMPLE FILE MANAGEMENT SYSTEM
        </div>
        <h1 class="fade-up text-5xl font-bold tracking-tight sm:text-6xl" style="--delay: 100ms">
          <span class="shine-text">My Notes</span><span class="cursor-blink ml-1 font-light text-white">_</span>
        </h1>
        <p class="fade-up mt-2 text-neutral-500" style="--delay: 200ms">
          <Transition name="pop" mode="out-in">
            <span :key="noteCount" class="inline-block tabular-nums text-white">{{ noteCount }}</span>
          </Transition>
          {{ noteCount === 1 ? 'note' : 'notes' }}{{ search ? ` matching "${search}"` : '' }}
        </p>
      </div>
      <button
        type="button"
        class="fade-up group inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-5 py-3 font-semibold text-black transition duration-300 hover:-translate-y-1 hover:shadow-[0_10px_40px_-8px_rgba(255,255,255,0.6)] active:scale-95"
        style="--delay: 300ms"
        @click="openCreate"
      >
        <svg class="h-5 w-5 transition-transform duration-300 group-hover:rotate-90" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" d="M12 5v14M5 12h14" /></svg>
        New note
      </button>
    </header>

    <!-- Search -->
    <div class="fade-up group relative mb-10" style="--delay: 400ms">
      <svg class="pointer-events-none absolute left-4 top-1/2 z-10 h-5 w-5 -translate-y-1/2 text-neutral-500 transition-all duration-300 group-focus-within:scale-110 group-focus-within:text-white" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path stroke-linecap="round" d="m20 20-3.5-3.5" /></svg>
      <input
        v-model="search"
        type="search"
        placeholder="Search notes by title or content..."
        aria-label="Search notes"
        class="w-full rounded-2xl border border-white/15 bg-neutral-950 py-3.5 pl-12 pr-4 text-white placeholder-neutral-600 outline-none transition duration-300 focus:border-white focus:shadow-[0_0_0_4px_rgba(255,255,255,0.08)]"
      />
      <!-- Loading bar under the search box -->
      <div class="absolute inset-x-4 -bottom-px h-px overflow-hidden">
        <div v-if="loading" class="skeleton h-px w-full"></div>
      </div>
    </div>

    <!-- Loading skeletons -->
    <div v-if="loading && !notes.length" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="i in 6" :key="i" class="skeleton h-48 rounded-2xl border border-white/5"></div>
    </div>

    <!-- Error -->
    <div v-else-if="loadError" class="fade-up rounded-2xl border border-white/20 bg-neutral-950 p-8 text-center">
      <p class="mb-4 font-medium text-white">⚠ {{ loadError }}</p>
      <button type="button" class="rounded-xl bg-white px-4 py-2 font-semibold text-black transition hover:-translate-y-0.5 active:scale-95" @click="loadNotes">Try again</button>
    </div>

    <!-- Empty state -->
    <div v-else-if="!notes.length" class="fade-up rounded-3xl border border-dashed border-white/15 px-6 py-20 text-center">
      <div class="float mb-5 inline-flex h-16 w-16 items-center justify-center rounded-2xl border border-white/20 bg-white/5 text-white">
        <svg v-if="search" class="h-8 w-8" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path stroke-linecap="round" d="m20 20-3.5-3.5" /></svg>
        <svg v-else class="h-8 w-8" fill="none" stroke="currentColor" stroke-width="1.5" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M19 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h4M16.862 3.487a2.1 2.1 0 1 1 2.97 2.97L11 15.3l-4 1 1-4 8.862-8.813Z" /></svg>
      </div>
      <h2 class="mb-2 text-xl font-semibold text-white">{{ search ? 'No matching notes' : 'No notes yet' }}</h2>
      <p class="mb-6 text-neutral-500">{{ search ? 'Try a different search term.' : 'Create your first note to get started.' }}</p>
      <button
        v-if="!search"
        type="button"
        class="rounded-xl bg-white px-5 py-2.5 font-semibold text-black transition duration-300 hover:-translate-y-1 hover:shadow-[0_10px_40px_-8px_rgba(255,255,255,0.6)] active:scale-95"
        @click="openCreate"
      >
        Create a note
      </button>
    </div>

    <!-- Notes grid (cards animate in one after another) -->
    <TransitionGroup v-else name="list" tag="div" appear class="relative grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <NoteCard
        v-for="(note, index) in notes"
        :key="note.id"
        :note="note"
        :style="{ '--i': Math.min(index, 12) }"
        @edit="openEdit"
        @delete="askDelete"
      />
    </TransitionGroup>

    <!-- Modals -->
    <NoteFormModal :open="formOpen" :note="editingNote" :saving="saving" :server-errors="serverErrors" @close="formOpen = false" @save="saveNote" />

    <ConfirmDialog
      :open="!!deleteTarget"
      title="Delete this note?"
      :message="deleteTarget ? `“${deleteTarget.title}” will be permanently deleted. This cannot be undone.` : ''"
      :loading="deleting"
      @cancel="deleteTarget = null"
      @confirm="confirmDelete"
    />

    <!-- Toast with a shrinking progress bar -->
    <Transition name="toast">
      <div
        v-if="toast"
        :key="toast.id"
        role="status"
        class="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 overflow-hidden rounded-xl border px-5 py-3 font-medium shadow-2xl"
        :class="toast.type === 'error' ? 'border-white bg-black text-white' : 'border-white/20 bg-white text-black'"
      >
        {{ toast.type === 'error' ? '⚠' : '✓' }} {{ toast.message }}
        <span class="toast-bar absolute inset-x-0 bottom-0 h-0.5" :class="toast.type === 'error' ? 'bg-white' : 'bg-black'"></span>
      </div>
    </Transition>
  </div>
</template>
