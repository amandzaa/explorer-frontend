<template>
  <div class="folder-contents">
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      Loading contents...
    </div>
    <div v-else-if="error" class="empty-state">
      Error loading contents: {{ error }}
    </div>
    <div v-else-if="allItems.length === 0" class="empty-state">
      This folder is empty
    </div>
    <div v-else class="contents-list">
      <!-- Folders first -->
      <div v-for="folder in filteredFolders" :key="`folder-${folder.id}`">
        <FolderTreeItem
          :folder="folder"
          :selected-folder-id="selectedFolderId"
          :search-term="searchTerm"
          :expanded-folders="expandedFolders"
          :is-deleting="isDeletingFolder && deletingFolderId === folder.id"
          @select-folder="handleSubfolderSelect"
          @toggle-expanded="handleToggleExpanded"
          @delete-folder="handleDeleteSubfolder"
        />
      </div>

      <!-- Files after folders -->
      <div v-for="file in filteredFiles" :key="`file-${file.id}`">
        <FileItem
          :file="file"
          :selected-file-id="selectedFileId"
          :search-term="searchTerm"
          :is-deleting="isDeletingFile && deletingFileId === file.id"
          @select-file="handleFileSelect"
          @delete-file="handleFileDelete"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from "vue";
import { folderService, fileService } from "../services/api.js";
import FolderTreeItem from "./FolderTreeItem.vue";
import FileItem from "./FileItem.vue";

// Props
const props = defineProps({
  folderId: {
    type: [String, Number],
    default: null,
  },
  searchTerm: {
    type: String,
    default: "",
  },
  selectedFolderId: {
    type: [String, Number],
    default: null,
  },
  selectedFileId: {
    type: [String, Number],
    default: null,
  },
  expandedFolders: {
    type: Set,
    default: () => new Set(),
  },
  isDeletingFolder: {
    type: Boolean,
    default: false,
  },
  isDeletingFile: {
    type: Boolean,
    default: false,
  },
  deletingFolderId: {
    type: [String, Number],
    default: null,
  },
  deletingFileId: {
    type: [String, Number],
    default: null,
  },
});

// Emits
const emit = defineEmits([
  "select-subfolder",
  "select-file",
  "toggle-expanded",
  "delete-subfolder",
  "delete-file",
]);

// Reactive data
const folders = ref([]);
const files = ref([]);
const loading = ref(false);
const error = ref(null);

// Computed properties
const filteredFolders = computed(() => {
  if (!props.searchTerm) {
    return folders.value;
  }

  return folders.value.filter((folder) =>
    folder.name.toLowerCase().includes(props.searchTerm.toLowerCase())
  );
});

const filteredFiles = computed(() => {
  if (!props.searchTerm) {
    return files.value;
  }

  return files.value.filter((file) =>
    file.name.toLowerCase().includes(props.searchTerm.toLowerCase())
  );
});

const allItems = computed(() => {
  return [...filteredFolders.value, ...filteredFiles.value];
});

// Methods
const loadContents = async () => {
  if (!props.folderId) {
    folders.value = [];
    files.value = [];
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    // Load subfolders
    const subfoldersResponse = await folderService.getSubfolders(
      props.folderId
    );
    let subfoldersData;
    if (
      subfoldersResponse &&
      typeof subfoldersResponse === "object" &&
      "data" in subfoldersResponse
    ) {
      subfoldersData = subfoldersResponse.data;
    } else {
      subfoldersData = subfoldersResponse;
    }
    folders.value = Array.isArray(subfoldersData) ? subfoldersData : [];

    // Load files
    const filesResponse = await fileService.getFilesByFolder(props.folderId);
    let filesData;
    if (
      filesResponse &&
      typeof filesResponse === "object" &&
      "data" in filesResponse
    ) {
      filesData = filesResponse.data;
    } else {
      filesData = filesResponse;
    }
    files.value = Array.isArray(filesData) ? filesData : [];
  } catch (err) {
    console.error("Error loading folder contents:", err);
    error.value = err.message || "Failed to load folder contents";
    folders.value = [];
    files.value = [];
  } finally {
    loading.value = false;
  }
};

const handleSubfolderSelect = (subfolder) => {
  emit("select-subfolder", subfolder);
};

const handleFileSelect = (file) => {
  emit("select-file", file);
};

const handleToggleExpanded = (folderId) => {
  emit("toggle-expanded", folderId);
};

const handleDeleteSubfolder = (subfolder) => {
  emit("delete-subfolder", subfolder);
};

const handleFileDelete = (file) => {
  emit("delete-file", file);
};

// Watch for changes in folderId
watch(
  () => props.folderId,
  () => {
    loadContents();
  },
  { immediate: true }
);
</script>

<style scoped>
.folder-contents {
  height: 100%;
  overflow-y: auto;
}

.contents-list {
  padding: 8px 0;
}

.loading {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100px;
  color: #64748b;
  font-size: 15px;
  background: linear-gradient(
    135deg,
    rgba(248, 250, 252, 0.8) 0%,
    rgba(241, 245, 249, 0.8) 100%
  );
  border-radius: 12px;
  margin: 16px;
}

.empty-state {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 200px;
  color: #64748b;
  font-style: italic;
  font-size: 15px;
  background: linear-gradient(
    135deg,
    rgba(248, 250, 252, 0.8) 0%,
    rgba(241, 245, 249, 0.8) 100%
  );
  border-radius: 12px;
  margin: 16px;
  border: 1px dashed rgba(102, 126, 234, 0.2);
}

.spinner {
  border: 3px solid rgba(102, 126, 234, 0.1);
  border-top: 3px solid #667eea;
  border-radius: 50%;
  width: 24px;
  height: 24px;
  animation: spin 1s linear infinite;
  margin-right: 12px;
  box-shadow: 0 2px 8px rgba(102, 126, 234, 0.2);
}

@keyframes spin {
  0% {
    transform: rotate(0deg);
  }
  100% {
    transform: rotate(360deg);
  }
}
</style>
