<template>
  <form class="new-file-form" @submit.prevent="handleSubmit">
    <div class="form-group">
      <label for="fileName" class="form-label">File Name</label>
      <input
        id="fileName"
        v-model="fileName"
        type="text"
        class="form-input"
        placeholder="Enter file name"
        @keyup.esc="$emit('cancel')"
        ref="nameInput"
        required
      />
      <div v-if="error" class="form-error">{{ error }}</div>
    </div>

    <div class="form-group">
      <label for="fileSize" class="form-label">File Size (bytes)</label>
      <input
        id="fileSize"
        v-model="fileSize"
        type="number"
        class="form-input"
        placeholder="Enter file size in bytes"
        min="0"
        required
      />
    </div>

    <div class="form-group">
      <label for="fileExtension" class="form-label"
        >File Extension (optional)</label
      >
      <input
        id="fileExtension"
        v-model="fileExtension"
        type="text"
        class="form-input"
        placeholder="e.g., txt, pdf, jpg"
        maxlength="10"
      />
    </div>

    <div class="form-group">
      <label for="parentFolder" class="form-label">Parent Folder</label>
      <select
        id="parentFolder"
        v-model="selectedParentId"
        class="form-select"
        required
      >
        <option value="">Select a folder</option>
        <option
          v-for="folder in availableParents"
          :key="folder.id"
          :value="folder.id"
        >
          {{ folder.name }}
        </option>
      </select>
      <div v-if="selectedParentId" class="form-help">
        File will be created inside: <strong>{{ getParentName() }}</strong>
      </div>
      <div v-else class="form-help">
        Please select a parent folder for the file.
      </div>
    </div>
  </form>
</template>

<script setup>
import { ref, onMounted, computed, watch } from "vue";

const props = defineProps({
  availableParents: {
    type: Array,
    default: () => [],
  },
  defaultParentId: {
    type: [String, Number],
    default: null,
  },
});

const emit = defineEmits(["submit", "cancel"]);

const fileName = ref("");
const fileSize = ref("");
const fileExtension = ref("");
const selectedParentId = ref(props.defaultParentId || "");
const error = ref("");
const nameInput = ref(null);

const getParentName = () => {
  if (!selectedParentId.value) return "";
  const parent = props.availableParents.find(
    (folder) => folder.id == selectedParentId.value
  );
  return parent ? parent.name : "";
};

const handleSubmit = () => {
  error.value = "";

  if (!fileName.value.trim()) {
    error.value = "File name is required";
    return;
  }

  if (fileName.value.length > 255) {
    error.value = "File name must be less than 255 characters";
    return;
  }

  if (!fileSize.value || fileSize.value < 0) {
    error.value = "File size must be a positive number";
    return;
  }

  if (!selectedParentId.value) {
    error.value = "Please select a parent folder";
    return;
  }

  // Check for invalid characters in file name
  const invalidChars = /[<>:"/\\|?*]/;
  if (invalidChars.test(fileName.value)) {
    error.value = "File name contains invalid characters";
    return;
  }

  // Check for invalid characters in extension
  if (fileExtension.value && invalidChars.test(fileExtension.value)) {
    error.value = "File extension contains invalid characters";
    return;
  }

  emit("submit", {
    name: fileName.value.trim(),
    size: parseInt(fileSize.value),
    extension: fileExtension.value.trim() || null,
    folderId: selectedParentId.value,
  });
};

// Watch for changes in defaultParentId
watch(
  () => props.defaultParentId,
  (newValue) => {
    selectedParentId.value = newValue || "";
  }
);

// Expose the handleSubmit method for external access
defineExpose({
  handleSubmit,
});

onMounted(() => {
  nameInput.value?.focus();
});
</script>

<style scoped>
.new-file-form {
  min-width: 300px;
}

.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  margin-bottom: 6px;
  font-weight: 500;
  color: #333;
  font-size: 14px;
}

.form-input,
.form-select {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid rgba(102, 126, 234, 0.2);
  border-radius: 8px;
  font-size: 14px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #667eea;
  box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
  background: rgba(255, 255, 255, 0.95);
  transform: translateY(-1px);
}

.form-error {
  color: #ef4444;
  font-size: 13px;
  margin-top: 6px;
  padding: 8px 12px;
  background: rgba(239, 68, 68, 0.1);
  border-radius: 6px;
  border-left: 3px solid #ef4444;
}

.form-help {
  color: #64748b;
  font-size: 13px;
  margin-top: 6px;
  padding: 8px 12px;
  background: rgba(102, 126, 234, 0.05);
  border-radius: 6px;
  border-left: 3px solid rgba(102, 126, 234, 0.3);
}
</style>
