<template>
  <div
    class="file-item"
    :class="{ selected: isSelected, deleting: isDeleting }"
  >
    <span class="file-icon">{{ getFileIcon() }}</span>
    <span
      class="file-name"
      v-html="highlightedName"
      @click="handleFileClick"
    ></span>
    <span class="file-size">{{ formatFileSize(file.size) }}</span>
    <button
      class="delete-btn"
      @click.stop="handleDelete"
      :title="isDeleting ? 'Deleting...' : 'Delete file'"
      :disabled="isDeleting"
    >
      {{ isDeleting ? "⏳" : "🗑️" }}
    </button>
  </div>
</template>

<script setup>
import { computed } from "vue";

// Props
const props = defineProps({
  file: {
    type: Object,
    required: true,
  },
  selectedFileId: {
    type: [String, Number],
    default: null,
  },
  searchTerm: {
    type: String,
    default: "",
  },
  isDeleting: {
    type: Boolean,
    default: false,
  },
});

// Emits
const emit = defineEmits(["select-file", "delete-file"]);

// Computed properties
const isSelected = computed(() => {
  return props.selectedFileId === props.file.id;
});

const highlightedName = computed(() => {
  if (!props.searchTerm) return props.file.name;

  const regex = new RegExp(`(${props.searchTerm})`, "gi");
  return props.file.name.replace(regex, "<mark>$1</mark>");
});

// Methods
const getFileIcon = () => {
  const extension = props.file.extension?.toLowerCase() || "";

  // Common file type icons
  const iconMap = {
    // Documents
    pdf: "📄",
    doc: "📝",
    docx: "📝",
    txt: "📄",
    rtf: "📄",

    // Images
    jpg: "🖼️",
    jpeg: "🖼️",
    png: "🖼️",
    gif: "🖼️",
    bmp: "🖼️",
    svg: "🖼️",

    // Videos
    mp4: "🎥",
    avi: "🎥",
    mov: "🎥",
    wmv: "🎥",
    mkv: "🎥",

    // Audio
    mp3: "🎵",
    wav: "🎵",
    flac: "🎵",
    aac: "🎵",

    // Archives
    zip: "📦",
    rar: "📦",
    "7z": "📦",
    tar: "📦",
    gz: "📦",

    // Code
    js: "📜",
    ts: "📜",
    html: "🌐",
    css: "🎨",
    json: "📋",
    xml: "📋",
    py: "🐍",
    java: "☕",
    cpp: "⚙️",
    c: "⚙️",
    php: "🐘",
    rb: "💎",
    go: "🐹",
    rs: "🦀",
    swift: "🍎",
    kt: "☕",

    // Data
    csv: "📊",
    xlsx: "📊",
    xls: "📊",
    db: "🗄️",
    sql: "🗄️",
  };

  return iconMap[extension] || "📄";
};

const formatFileSize = (bytes) => {
  if (bytes === 0) return "0 B";

  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + " " + sizes[i];
};

const handleFileClick = () => {
  emit("select-file", props.file);
};

const handleDelete = () => {
  emit("delete-file", props.file);
};
</script>

<style scoped>
.file-item {
  display: flex;
  align-items: center;
  padding: 10px 16px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  width: 100%;
  font-size: 14px;
  border-radius: 8px;
  margin: 2px 8px;
  gap: 12px;
  border: 1px solid transparent;
  position: relative;
  background: rgba(255, 255, 255, 0.6);
  backdrop-filter: blur(10px);
}

.file-item:hover {
  background: linear-gradient(
    135deg,
    rgba(102, 126, 234, 0.1) 0%,
    rgba(118, 75, 162, 0.1) 100%
  );
  transform: translateX(4px);
  border-color: rgba(102, 126, 234, 0.2);
  box-shadow: 0 4px 12px rgba(102, 126, 234, 0.15);
}

.file-item.selected {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
  border-color: rgba(255, 255, 255, 0.2);
}

.file-item.selected:hover {
  background: linear-gradient(135deg, #5a6fd8 0%, #6a4190 100%);
  transform: translateX(4px);
  box-shadow: 0 8px 25px rgba(102, 126, 234, 0.5);
}

.file-icon {
  font-size: 18px;
  filter: drop-shadow(0 1px 2px rgba(0, 0, 0, 0.1));
  transition: transform 0.2s ease;
  flex-shrink: 0;
}

.file-item:hover .file-icon {
  transform: scale(1.1);
}

.file-name {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  font-weight: 500;
  letter-spacing: 0.3px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.file-name:hover {
  background: rgba(102, 126, 234, 0.1);
  transform: translateX(2px);
}

.file-size {
  font-size: 12px;
  color: #64748b;
  font-weight: 400;
  flex-shrink: 0;
  min-width: 60px;
  text-align: right;
}

.file-item.selected .file-size {
  color: rgba(255, 255, 255, 0.8);
}

.delete-btn {
  background: rgba(239, 68, 68, 0.1);
  border: 1px solid rgba(239, 68, 68, 0.2);
  cursor: pointer;
  padding: 6px 8px;
  opacity: 0;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  font-size: 14px;
  border-radius: 6px;
  backdrop-filter: blur(10px);
  flex-shrink: 0;
}

.delete-btn:hover {
  background: rgba(239, 68, 68, 0.2);
  border-color: rgba(239, 68, 68, 0.4);
  opacity: 1;
  transform: scale(1.1);
  box-shadow: 0 2px 8px rgba(239, 68, 68, 0.2);
}

.file-item:hover .delete-btn {
  opacity: 0.8;
}

.file-item:hover .delete-btn:hover {
  opacity: 1;
}

.delete-btn:disabled {
  cursor: not-allowed;
  opacity: 0.5;
  transform: none;
  box-shadow: none;
}

.file-item.deleting {
  opacity: 0.6;
  pointer-events: none;
}

.file-item.deleting .delete-btn {
  opacity: 1;
}

mark {
  background: linear-gradient(135deg, #fbbf24 0%, #f59e0b 100%);
  color: #000;
  padding: 2px 4px;
  border-radius: 4px;
  font-weight: 600;
  box-shadow: 0 1px 3px rgba(251, 191, 36, 0.3);
}
</style>
