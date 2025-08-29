<template>
  <div class="folder-tree-item" :class="{ 'search-match': isSearchMatch }">
    <div
      class="folder-item"
      :class="{
        selected: isSelected,
        'search-highlight': isSearchMatch,
        deleting: isDeleting,
      }"
    >
      <span
        v-if="hasSubfolders"
        class="expand-icon"
        :class="{ expanded: isExpanded }"
        @click.stop="toggleExpanded"
        :title="isExpanded ? 'Collapse' : 'Expand'"
      >
        {{ isExpanded ? "▼" : "▶" }}
      </span>
      <span v-else class="expand-icon-placeholder"></span>
      <span class="folder-icon">📁</span>
      <span
        class="folder-name"
        v-html="highlightedName"
        @click="handleFolderClick"
      ></span>
      <button
        class="delete-btn"
        @click.stop="handleDelete"
        :title="isDeleting ? 'Deleting...' : 'Delete folder'"
        :disabled="isDeleting"
      >
        {{ isDeleting ? "⏳" : "🗑️" }}
      </button>
    </div>

    <div
      v-if="hasSubfolders && (isExpanded || isSearchMatch || shouldAutoExpand)"
      class="subfolders"
    >
      <FolderTreeItem
        v-for="subfolder in folder.subfolders || folder.children || []"
        :key="subfolder.id"
        :folder="subfolder"
        :selected-folder-id="selectedFolderId"
        :search-term="searchTerm"
        :expanded-folders="expandedFolders"
        :is-deleting="isDeleting"
        @select-folder="$emit('select-folder', $event)"
        @toggle-expanded="$emit('toggle-expanded', $event)"
        @delete-folder="$emit('delete-folder', $event)"
      />
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from "vue";

// Props
const props = defineProps({
  folder: {
    type: Object,
    required: true,
  },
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
});

// Emits
const emit = defineEmits(["select-folder", "toggle-expanded", "delete-folder"]);

// Reactive data
// Remove local isExpanded since we're using global state

// Computed properties
const isSelected = computed(() => {
  return props.selectedFolderId === props.folder.id;
});

const hasSubfolders = computed(() => {
  return (
    (props.folder.subfolders && props.folder.subfolders.length > 0) ||
    (props.folder.children && props.folder.children.length > 0)
  );
});

const isExpanded = computed(() => {
  return props.expandedFolders.has(props.folder.id);
});

const isSearchMatch = computed(() => {
  if (!props.searchTerm) return false;
  return props.folder.name
    .toLowerCase()
    .includes(props.searchTerm.toLowerCase());
});

// Auto-expand folders that have matching children
const shouldAutoExpand = computed(() => {
  const children = props.folder.subfolders || props.folder.children;
  if (!props.searchTerm || !children) return false;

  const hasMatchingChild = children.some((subfolder) =>
    subfolder.name.toLowerCase().includes(props.searchTerm.toLowerCase())
  );

  return hasMatchingChild;
});

const highlightedName = computed(() => {
  if (!props.searchTerm) return props.folder.name;

  const regex = new RegExp(`(${props.searchTerm})`, "gi");
  return props.folder.name.replace(regex, "<mark>$1</mark>");
});

// Methods
const handleFolderClick = () => {
  emit("select-folder", props.folder);
};

const toggleExpanded = () => {
  emit("toggle-expanded", props.folder.id);
};

const handleDelete = () => {
  emit("delete-folder", props.folder);
};
</script>

<style scoped>
.expand-icon-placeholder {
  width: 20px;
  margin-right: 4px;
  display: inline-block;
}

.expand-icon {
  cursor: pointer;
  user-select: none;
  font-family: monospace;
  font-weight: bold;
  color: #64748b;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  min-width: 24px;
  display: inline-block;
  text-align: center;
  font-size: 14px;
  padding: 4px;
  border-radius: 6px;
  background: rgba(102, 126, 234, 0.05);
  border: 1px solid transparent;
}

.expand-icon:hover {
  color: #667eea;
  background: rgba(102, 126, 234, 0.1);
  border-color: rgba(102, 126, 234, 0.2);
  transform: scale(1.1);
}

.expand-icon.expanded {
  color: #667eea;
  background: rgba(102, 126, 234, 0.15);
  border-color: rgba(102, 126, 234, 0.3);
}

.search-highlight {
  background: linear-gradient(
    135deg,
    rgba(255, 193, 7, 0.1) 0%,
    rgba(255, 235, 59, 0.1) 100%
  ) !important;
  border: 1px solid rgba(255, 193, 7, 0.3) !important;
  box-shadow: 0 2px 8px rgba(255, 193, 7, 0.1);
}

.search-highlight:hover {
  background: linear-gradient(
    135deg,
    rgba(255, 193, 7, 0.2) 0%,
    rgba(255, 235, 59, 0.2) 100%
  ) !important;
  box-shadow: 0 4px 12px rgba(255, 193, 7, 0.2);
}

.search-match .folder-item {
  border-left: 4px solid #fbbf24;
  box-shadow: 0 2px 8px rgba(251, 191, 36, 0.2);
}

mark {
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: #000;
  padding: 2px 4px;
  border-radius: 4px;
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(251, 191, 36, 0.3);
}

.delete-btn {
  background: none;
  border: none;
  cursor: pointer;
  padding: 2px 6px;
  margin-left: auto;
  opacity: 0;
  transition: opacity 0.2s ease;
  font-size: 14px;
  border-radius: 3px;
}

.delete-btn:hover {
  background-color: #ffebee;
  opacity: 1;
}

.folder-item:hover .delete-btn {
  opacity: 0.7;
}

.folder-item:hover .delete-btn:hover {
  opacity: 1;
}

.delete-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.folder-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  cursor: pointer;
  padding: 2px 4px;
  border-radius: 2px;
  transition: background-color 0.2s ease;
}

.folder-name:hover {
  background-color: rgba(33, 150, 243, 0.1);
}

.folder-item.deleting {
  opacity: 0.6;
  pointer-events: none;
}

.folder-item.deleting .delete-btn {
  opacity: 1;
}
</style>
