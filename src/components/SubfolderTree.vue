<template>
  <div class="subfolder-tree">
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      Loading subfolders...
    </div>
    <div v-else-if="error" class="empty-state">
      Error loading subfolders: {{ error }}
    </div>
    <div v-else-if="subfolders.length === 0" class="empty-state">
      No subfolders found in this folder
    </div>
    <div v-else class="folder-tree">
      <FolderTreeItem
        v-for="subfolder in subfolders"
        :key="subfolder.id"
        :folder="subfolder"
        :selected-folder-id="selectedFolderId"
        :search-term="searchTerm"
        :expanded-folders="expandedFolders"
        :is-deleting="isDeleting && deletingFolderId === subfolder.id"
        @select-folder="handleSubfolderSelect"
        @toggle-expanded="handleToggleExpanded"
        @delete-folder="handleDeleteSubfolder"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch } from "vue";
import { folderService } from "../services/api.js";
import FolderTreeItem from "./FolderTreeItem.vue";

// Props
const props = defineProps({
  selectedFolderId: {
    type: [String, Number],
    default: null,
  },
  searchTerm: {
    type: String,
    default: "",
  },
  expandedFolders: {
    type: Set,
    default: () => new Set(),
  },
  isDeleting: {
    type: Boolean,
    default: false,
  },
  deletingFolderId: {
    type: [String, Number],
    default: null,
  },
});

// Emits
const emit = defineEmits([
  "select-subfolder",
  "toggle-expanded",
  "delete-subfolder",
]);

// Reactive data
const subfolders = ref([]);
const loading = ref(false);
const error = ref(null);

// Methods
const loadSubfolders = async (folderId) => {
  if (!folderId) {
    subfolders.value = [];
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    const response = await folderService.getSubfolders(folderId);

    // Handle the API response format: {success: true, data: Array}
    let data;
    if (response && typeof response === "object" && "data" in response) {
      data = response.data;
    } else {
      data = response; // Fallback for direct array response
    }

    subfolders.value = data || [];
  } catch (err) {
    console.error("Error loading subfolders:", err);
    error.value = err.message || "Failed to load subfolders";
    subfolders.value = [];
  } finally {
    loading.value = false;
  }
};

const handleSubfolderSelect = (subfolder) => {
  // If this subfolder has subfolders, load them in the right panel
  // Otherwise, just emit the selection
  emit("select-subfolder", subfolder);
};

const handleToggleExpanded = (folderId) => {
  emit("toggle-expanded", folderId);
};

const handleDeleteSubfolder = (subfolder) => {
  emit("delete-subfolder", subfolder);
};

// Watch for changes in selected folder
watch(
  () => props.selectedFolderId,
  (newFolderId) => {
    if (newFolderId) {
      loadSubfolders(newFolderId);
    } else {
      subfolders.value = [];
    }
  },
  { immediate: true }
);
</script>

<style scoped>
.subfolder-tree {
  height: 100%;
  overflow-y: auto;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  color: #666;
}

.spinner {
  width: 20px;
  height: 20px;
  border: 2px solid #f3f3f3;
  border-top: 2px solid #3498db;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-right: 10px;
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}

.empty-state {
  padding: 20px;
  text-align: center;
  color: #666;
  font-style: italic;
}

.folder-tree {
  padding: 8px 0;
}
</style>
