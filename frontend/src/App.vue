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

// ----- Helpers -----
function showToast(message, type = 'success') {
  clearTimeout(toastTimer);
  toast.value = { message, type };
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
    <header class="flex flex-col gap-6 py-8 sm:flex-row sm:items-end sm:justify-between sm:py-12">
      <div>
        <div class="mb-2 inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-medium text-indigo-700 shadow-sm ring-1 ring-indigo-100">
          📂 Simple File Management System
        </div>
        <h1 class="bg-gradient-to-r from-indigo-700 via-violet-600 to-fuchsia-600 bg-clip-text text-4xl font-bold tracking-tight text-transparent sm:text-5xl">My Notes</h1>
        <p class="mt-2 text-slate-500">
          {{ noteCount }} {{ noteCount === 1 ? 'note' : 'notes' }}{{ search ? ` matching "${search}"` : '' }}
        </p>
      </div>
      <button
        type="button"
        class="inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-indigo-600 to-violet-600 px-5 py-3 font-semibold text-white shadow-lg shadow-indigo-200 transition hover:-translate-y-0.5 hover:brightness-110 active:scale-95"
        @click="openCreate"
      >
        <svg class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="2.5" viewBox="0 0 24 24"><path stroke-linecap="round" d="M12 5v14M5 12h14" /></svg>
        New note
      </button>
    </header>

    <!-- Search -->
    <div class="relative mb-8">
      <svg class="pointer-events-none absolute left-4 z-10 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><circle cx="11" cy="11" r="7" /><path stroke-linecap="round" d="m20 20-3.5-3.5" /></svg>
      <input
        v-model="search"
        type="search"
        placeholder="Search notes by title or content..."
        aria-label="Search notes"
        class="w-full rounded-2xl border border-slate-200 bg-white/80 py-3 pl-12 pr-4 shadow-sm outline-none backdrop-blur transition focus:border-indigo-300 focus:ring-4 focus:ring-indigo-100"
      />
    </div>

    <!-- Loading skeletons -->
    <div v-if="loading && !notes.length" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <div v-for="i in 6" :key="i" class="h-48 animate-pulse rounded-2xl bg-white/70 ring-1 ring-slate-200"></div>
    </div>

    <!-- Error -->
    <div v-else-if="loadError" class="rounded-2xl border border-rose-200 bg-rose-50 p-8 text-center">
      <p class="mb-4 font-medium text-rose-700">⚠️ {{ loadError }}</p>
      <button type="button" class="rounded-xl bg-rose-600 px-4 py-2 font-medium text-white hover:bg-rose-700" @click="loadNotes">Try again</button>
    </div>

    <!-- Empty state -->
    <div v-else-if="!notes.length" class="rounded-3xl border-2 border-dashed border-slate-200 bg-white/50 px-6 py-16 text-center">
      <div class="mb-4 text-5xl">{{ search ? '🔍' : '📝' }}</div>
      <h2 class="mb-2 text-xl font-semibold text-slate-800">{{ search ? 'No matching notes' : 'No notes yet' }}</h2>
      <p class="mb-6 text-slate-500">{{ search ? 'Try a different search term.' : 'Create your first note to get started.' }}</p>
      <button v-if="!search" type="button" class="rounded-xl bg-indigo-600 px-5 py-2.5 font-medium text-white shadow-md shadow-indigo-200 hover:bg-indigo-700" @click="openCreate">Create a note</button>
    </div>

    <!-- Notes grid -->
    <TransitionGroup v-else name="list" tag="div" class="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      <NoteCard v-for="note in notes" :key="note.id" :note="note" @edit="openEdit" @delete="askDelete" />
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

    <!-- Toast -->
    <Transition name="toast">
      <div
        v-if="toast"
        role="status"
        class="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-xl px-5 py-3 font-medium text-white shadow-xl"
        :class="toast.type === 'error' ? 'bg-rose-600' : 'bg-slate-900'"
      >
        {{ toast.type === 'error' ? '⚠️' : '✅' }} {{ toast.message }}
      </div>
    </Transition>
  </div>
</template>
