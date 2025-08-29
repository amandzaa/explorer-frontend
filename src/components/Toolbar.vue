<template>
  <div class="toolbar">
    <div class="toolbar-left">
      <button class="toolbar-button" @click="$emit('refresh')" title="Refresh">
        🔄
      </button>
      <button
        class="toolbar-button"
        @click="$emit('expand-all')"
        title="Expand All"
      >
        📂
      </button>
      <button
        class="toolbar-button"
        @click="$emit('collapse-all')"
        title="Collapse All"
      >
        📁
      </button>
    </div>

    <div class="toolbar-right">
      <button
        class="toolbar-button"
        @click="$emit('new-file')"
        :title="
          props.selectedFolderName
            ? `New File in '${props.selectedFolderName}'`
            : 'New File'
        "
      >
        📄
      </button>
      <button
        class="toolbar-button"
        @click="$emit('new-folder')"
        :title="
          props.selectedFolderName
            ? `New Folder in '${props.selectedFolderName}'`
            : 'New Folder'
        "
      >
        ➕
      </button>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  selectedFolderName: {
    type: String,
    default: "",
  },
});

defineEmits([
  "refresh",
  "expand-all",
  "collapse-all",
  "new-folder",
  "new-file",
]);
</script>

<style scoped>
.toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 12px 16px;
  background: linear-gradient(
    135deg,
    rgba(248, 250, 252, 0.9) 0%,
    rgba(241, 245, 249, 0.9) 100%
  );
  border-bottom: 1px solid rgba(0, 0, 0, 0.08);
  font-size: 14px;
  backdrop-filter: blur(10px);
}

.toolbar-left,
.toolbar-right {
  display: flex;
  gap: 4px;
}

.toolbar-button {
  background: rgba(255, 255, 255, 0.7);
  border: 1px solid rgba(102, 126, 234, 0.1);
  border-radius: 8px;
  padding: 8px 10px;
  cursor: pointer;
  font-size: 16px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  display: flex;
  align-items: center;
  justify-content: center;
  min-width: 36px;
  height: 36px;
  backdrop-filter: blur(10px);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.toolbar-button:hover {
  background: linear-gradient(
    135deg,
    rgba(102, 126, 234, 0.1) 0%,
    rgba(118, 75, 162, 0.1) 100%
  );
  border-color: rgba(102, 126, 234, 0.3);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.2);
}

.toolbar-button:active {
  transform: translateY(0);
  box-shadow: 0 2px 4px rgba(102, 126, 234, 0.3);
}
</style>
