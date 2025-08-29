<template>
  <div class="file-list">
    <div v-if="loading" class="loading">
      <div class="spinner"></div>
      Loading files...
    </div>
    <div v-else-if="error" class="empty-state">
      Error loading files: {{ error }}
    </div>
    <div v-else-if="files.length === 0" class="empty-state">
      No files in this folder
    </div>
    <div v-else class="files-container">
      <FileItem
        v-for="file in filteredFiles"
        :key="file.id"
        :file="file"
        :selected-file-id="selectedFileId"
        :search-term="searchTerm"
        :is-deleting="isDeleting && deletingFileId === file.id"
        @select-file="handleFileSelect"
        @delete-file="handleFileDelete"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, watch, computed } from "vue";
import { fileService } from "../services/api.js";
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
  selectedFileId: {
    type: [String, Number],
    default: null,
  },
  isDeleting: {
    type: Boolean,
    default: false,
  },
  deletingFileId: {
    type: [String, Number],
    default: null,
  },
});

// Emits
const emit = defineEmits(["select-file", "delete-file"]);

// Reactive data
const files = ref([]);
const loading = ref(false);
const error = ref(null);

// Computed properties
const filteredFiles = computed(() => {
  if (!props.searchTerm) {
    return files.value;
  }

  return files.value.filter((file) =>
    file.name.toLowerCase().includes(props.searchTerm.toLowerCase())
  );
});

// Methods
const loadFiles = async () => {
  if (!props.folderId) {
    files.value = [];
    return;
  }

  loading.value = true;
  error.value = null;

  try {
    const response = await fileService.getFilesByFolder(props.folderId);

    // Handle the API response format: {success: true, data: Array}
    let data;
    if (response && typeof response === "object" && "data" in response) {
      data = response.data;
    } else {
      data = response; // Fallback for direct array response
    }

    if (Array.isArray(data)) {
      files.value = data;
    } else {
      console.error("API returned non-array data:", data);
      files.value = [];
      error.value = "Invalid file data received from server";
    }
  } catch (err) {
    console.error("Error loading files:", err);
    error.value = err.message || "Failed to load files";
    files.value = [];
  } finally {
    loading.value = false;
  }
};

const handleFileSelect = (file) => {
  emit("select-file", file);
};

const handleFileDelete = (file) => {
  emit("delete-file", file);
};

// Watch for changes in folderId
watch(
  () => props.folderId,
  () => {
    loadFiles();
  },
  { immediate: true }
);
</script>

<style scoped>
.file-list {
  height: 100%;
  overflow-y: auto;
}

.files-container {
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
