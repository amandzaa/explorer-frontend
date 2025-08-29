<template>
  <form class="new-folder-form" @submit.prevent="handleSubmit">
    <div class="form-group">
      <label for="folderName" class="form-label">Folder Name</label>
      <input
        id="folderName"
        v-model="folderName"
        type="text"
        class="form-input"
        placeholder="Enter folder name"
        @keyup.esc="$emit('cancel')"
        ref="nameInput"
        required
      />
      <div v-if="error" class="form-error">{{ error }}</div>
    </div>

    <div class="form-group">
      <label for="parentFolder" class="form-label">Parent Folder</label>
      <select id="parentFolder" v-model="selectedParentId" class="form-select">
        <option value="">Root (No Parent)</option>
        <option
          v-for="folder in availableParents"
          :key="folder.id"
          :value="folder.id"
        >
          {{ folder.name }}
        </option>
      </select>
      <div v-if="selectedParentId" class="form-help">
        New folder will be created inside:
        <strong>{{ getParentName() }}</strong>
      </div>
      <div v-else class="form-help">
        No parent folder selected. New folder will be created at root level.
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

const folderName = ref("");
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

  if (!folderName.value.trim()) {
    error.value = "Folder name is required";
    return;
  }

  if (folderName.value.length > 50) {
    error.value = "Folder name must be less than 50 characters";
    return;
  }

  // Check for invalid characters
  const invalidChars = /[<>:"/\\|?*]/;
  if (invalidChars.test(folderName.value)) {
    error.value = "Folder name contains invalid characters";
    return;
  }

  emit("submit", {
    name: folderName.value.trim(),
    parentId: selectedParentId.value || null,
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
.new-folder-form {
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
