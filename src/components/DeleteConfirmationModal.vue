<template>
  <Modal
    :is-open="isOpen"
    title="Confirm Deletion"
    :loading="loading"
    @close="handleCancel"
    @confirm="handleConfirm"
  >
    <div class="delete-confirmation">
      <div class="warning-icon">⚠️</div>
      <div class="message">
        <p class="main-text">
          Are you sure you want to delete <strong>"{{ folderName }}"</strong>?
        </p>
        <p class="warning-text">
          This action cannot be undone. The folder and all its contents will be
          permanently deleted.
        </p>
        <div v-if="error" class="error-message">
          {{ error }}
        </div>
      </div>
    </div>

    <template #footer>
      <button class="btn btn-secondary" @click="handleCancel">Cancel</button>
      <button class="btn btn-danger" @click="handleConfirm" :disabled="loading">
        {{ loading ? "Deleting..." : "Delete" }}
      </button>
    </template>
  </Modal>
</template>

<script setup>
import Modal from "./Modal.vue";

// Props
const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false,
  },
  folderName: {
    type: String,
    default: "",
  },
  loading: {
    type: Boolean,
    default: false,
  },
  error: {
    type: String,
    default: "",
  },
});

// Emits
const emit = defineEmits(["confirm", "cancel"]);

// Methods
const handleConfirm = () => {
  emit("confirm");
};

const handleCancel = () => {
  emit("cancel");
};
</script>

<style scoped>
.delete-confirmation {
  display: flex;
  align-items: flex-start;
  gap: 20px;
  padding: 12px 0;
}

.warning-icon {
  font-size: 36px;
  flex-shrink: 0;
  margin-top: 4px;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
  animation: pulse 2s infinite;
}

@keyframes pulse {
  0%,
  100% {
    transform: scale(1);
  }
  50% {
    transform: scale(1.05);
  }
}

.message {
  flex: 1;
}

.main-text {
  margin: 0 0 16px 0;
  font-size: 17px;
  line-height: 1.5;
  color: #2c3e50;
  font-weight: 500;
}

.warning-text {
  margin: 0;
  font-size: 15px;
  line-height: 1.5;
  color: #64748b;
  font-style: italic;
  background: rgba(239, 68, 68, 0.05);
  padding: 12px;
  border-radius: 8px;
  border-left: 3px solid rgba(239, 68, 68, 0.3);
}

strong {
  color: #ef4444;
  font-weight: 600;
}

.error-message {
  margin-top: 16px;
  padding: 12px 16px;
  background: linear-gradient(
    135deg,
    rgba(239, 68, 68, 0.1) 0%,
    rgba(220, 38, 38, 0.1) 100%
  );
  border: 1px solid rgba(239, 68, 68, 0.2);
  border-radius: 8px;
  color: #dc2626;
  font-size: 14px;
  font-weight: 500;
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.1);
}
</style>
