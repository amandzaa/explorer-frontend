<template>
  <div class="explorer-container">
    <!-- Left Panel - Folder Tree -->
    <div class="left-panel">
      <div class="panel-header">Folder Structure</div>

      <!-- Toolbar -->
      <Toolbar
        :selected-folder-name="selectedFolderName"
        @refresh="loadFolderStructure"
        @expand-all="expandAllFolders"
        @collapse-all="collapseAllFolders"
        @new-folder="handleNewFolderClick"
        @new-file="handleNewFileClick"
      />

      <!-- Search Bar -->
      <SearchBar v-model="searchTerm" @search="handleSearch" />

      <div v-if="loading" class="loading">
        <div class="spinner"></div>
        Loading folders...
      </div>
      <div v-else-if="error" class="empty-state">
        Error loading folders: {{ error }}
      </div>
      <div v-else class="folder-tree">
        <FolderTreeItem
          v-for="folder in filteredFolderStructure"
          :key="folder.id"
          :folder="folder"
          :selected-folder-id="selectedFolderId"
          :search-term="searchTerm"
          :expanded-folders="expandedFolders"
          :is-deleting="deletingFolder && folderToDelete?.id === folder.id"
          @select-folder="selectFolder"
          @toggle-expanded="toggleFolderExpanded"
          @delete-folder="handleDeleteFolder"
        />
      </div>
    </div>

    <!-- Right Panel - Folder Contents -->
    <div class="right-panel">
      <div class="panel-header">
        {{ selectedFolderName || "Select a folder to view contents" }}
      </div>
      <div v-if="selectedFolderId" class="content-container">
        <FolderContents
          :folder-id="selectedFolderId"
          :search-term="searchTerm"
          :selected-folder-id="selectedFolderId"
          :selected-file-id="selectedFileId"
          :expanded-folders="expandedFolders"
          :is-deleting-folder="deletingFolder"
          :is-deleting-file="deletingFile"
          :deleting-folder-id="folderToDelete?.id"
          :deleting-file-id="fileToDelete?.id"
          @select-subfolder="selectSubfolder"
          @select-file="selectFile"
          @toggle-expanded="toggleFolderExpanded"
          @delete-subfolder="handleDeleteFolder"
          @delete-file="handleDeleteFile"
        />
      </div>
      <div v-else class="empty-state">
        Select a folder from the left panel to view its contents
      </div>
    </div>

    <!-- New Folder Modal -->
    <Modal
      :is-open="showNewFolderModal"
      title="Create New Folder"
      :loading="creatingFolder"
      @close="closeNewFolderModal"
      @confirm="handleFolderModalConfirm"
    >
      <NewFolderForm
        ref="newFolderFormRef"
        :available-parents="allFolders"
        :default-parent-id="selectedFolderId"
        @submit="handleNewFolderSubmit"
        @cancel="closeNewFolderModal"
      />
    </Modal>

    <!-- New File Modal -->
    <Modal
      :is-open="showNewFileModal"
      title="Create New File"
      :loading="creatingFile"
      @close="closeNewFileModal"
      @confirm="handleFileModalConfirm"
    >
      <NewFileForm
        ref="newFileFormRef"
        :available-parents="allFolders"
        :default-parent-id="selectedFolderId"
        @submit="handleNewFileSubmit"
        @cancel="closeNewFileModal"
      />
    </Modal>

    <!-- Delete Folder Confirmation Modal -->
    <DeleteConfirmationModal
      :is-open="showDeleteModal"
      :folder-name="folderToDelete?.name || ''"
      :loading="deletingFolder"
      :error="deleteError"
      @confirm="deleteFolder"
      @cancel="closeDeleteModal"
    />

    <!-- Delete File Confirmation Modal -->
    <DeleteFileConfirmationModal
      :is-open="showDeleteFileModal"
      :file-name="fileToDelete?.name || ''"
      :loading="deletingFile"
      :error="deleteFileError"
      @confirm="deleteFile"
      @cancel="closeDeleteFileModal"
    />
  </div>
</template>

<script setup>
import { ref, onMounted, computed, watch } from "vue";
import { folderService, fileService } from "./services/api.js";
import FolderTreeItem from "./components/FolderTreeItem.vue";
import SubfolderTree from "./components/SubfolderTree.vue";
import FileList from "./components/FileList.vue";
import FolderContents from "./components/FolderContents.vue";
import SearchBar from "./components/SearchBar.vue";
import Toolbar from "./components/Toolbar.vue";
import Modal from "./components/Modal.vue";
import NewFolderForm from "./components/NewFolderForm.vue";
import NewFileForm from "./components/NewFileForm.vue";
import DeleteConfirmationModal from "./components/DeleteConfirmationModal.vue";
import DeleteFileConfirmationModal from "./components/DeleteFileConfirmationModal.vue";

// Reactive data
const folderStructure = ref([]);
const selectedFolderId = ref(null);
const selectedFolderName = ref("");
const selectedFileId = ref(null);
const selectedFileName = ref("");
const loading = ref(false);
const creatingFolder = ref(false);
const creatingFile = ref(false);
const deletingFolder = ref(false);
const deletingFile = ref(false);
const deleteError = ref("");
const deleteFileError = ref("");
const error = ref(null);
const searchTerm = ref("");
const showNewFolderModal = ref(false);
const showNewFileModal = ref(false);
const showDeleteModal = ref(false);
const showDeleteFileModal = ref(false);

const newFolderData = ref(null);
const newFileData = ref(null);
const newFolderFormRef = ref(null);
const newFileFormRef = ref(null);
const folderToDelete = ref(null);
const fileToDelete = ref(null);

// Global expanded state tracking
const expandedFolders = ref(new Set());

// Methods
const loadFolderStructure = async () => {
  loading.value = true;
  error.value = null;

  try {
    const response = await folderService.getAllFolders();
    console.log("Loaded folder structure:", response);

    // Handle the API response format: {success: true, data: Array}
    let data;
    if (response && typeof response === "object" && "data" in response) {
      data = response.data;
    } else {
      data = response; // Fallback for direct array response
    }

    // Ensure we have a valid array
    if (Array.isArray(data)) {
      // Filter out "Root Folder" if you don't want it displayed
      const filteredData = data.filter(
        (folder) => folder.name !== "Root Folder"
      );
      folderStructure.value = filteredData;
      console.log("Folder structure set:", data);
      console.log(
        "Folders with subfolders:",
        data.filter(
          (f) =>
            (f.subfolders && f.subfolders.length > 0) ||
            (f.children && f.children.length > 0)
        )
      );
      console.log(
        "All folder names:",
        data.map((f) => f.name)
      );
    } else {
      console.error("API returned non-array data:", data);
      folderStructure.value = [];
      error.value = "Invalid folder structure received from server";
    }
  } catch (err) {
    console.error("Error loading folder structure:", err);
    error.value = err.message || "Failed to load folder structure";
    folderStructure.value = [];
  } finally {
    loading.value = false;
  }
};

const selectFolder = async (folder) => {
  selectedFolderId.value = folder.id;
  selectedFolderName.value = folder.name;
};

const selectSubfolder = (subfolder) => {
  // Update the selected folder to show this subfolder's contents in the right panel
  selectedFolderId.value = subfolder.id;
  selectedFolderName.value = subfolder.name;
  selectedFileId.value = null;
  selectedFileName.value = "";
  console.log("Selected subfolder:", subfolder);
};

const selectFile = (file) => {
  selectedFileId.value = file.id;
  selectedFileName.value = file.name;
  console.log("Selected file:", file);
};

// Search functionality
const handleSearch = (term) => {
  searchTerm.value = term;
};

// Computed properties
const allFolders = computed(() => {
  const flattenFolders = (folders) => {
    let result = [];
    if (!folders || !Array.isArray(folders)) {
      return result;
    }
    folders.forEach((folder) => {
      result.push(folder);
      const children = folder.subfolders || folder.children;
      if (children && children.length > 0) {
        result = result.concat(flattenFolders(children));
      }
    });
    return result;
  };
  return flattenFolders(folderStructure.value);
});

const filteredFolderStructure = computed(() => {
  if (!searchTerm.value) {
    return folderStructure.value || [];
  }

  const filterFolders = (folders) => {
    if (!folders || !Array.isArray(folders)) {
      return [];
    }
    return folders
      .filter((folder) => {
        const matchesSearch = folder.name
          .toLowerCase()
          .includes(searchTerm.value.toLowerCase());
        const children = folder.subfolders || folder.children;
        const hasMatchingChildren =
          children && children.length > 0 && filterFolders(children).length > 0;
        return matchesSearch || hasMatchingChildren;
      })
      .map((folder) => {
        const children = folder.subfolders || folder.children;
        return {
          ...folder,
          subfolders: children ? filterFolders(children) : [],
        };
      });
  };

  return filterFolders(folderStructure.value);
});

// Toolbar actions
const expandAllFolders = () => {
  const allFolderIds = new Set();

  const collectFolderIds = (folders) => {
    if (!folders || !Array.isArray(folders)) return;
    folders.forEach((folder) => {
      allFolderIds.add(folder.id);
      const children = folder.subfolders || folder.children;
      if (children && children.length > 0) {
        collectFolderIds(children);
      }
    });
  };

  collectFolderIds(folderStructure.value);
  expandedFolders.value = allFolderIds;
  console.log("Expanded all folders:", expandedFolders.value);
};

const collapseAllFolders = () => {
  expandedFolders.value.clear();
  console.log("Collapsed all folders");
};

const toggleFolderExpanded = (folderId) => {
  if (expandedFolders.value.has(folderId)) {
    expandedFolders.value.delete(folderId);
  } else {
    expandedFolders.value.add(folderId);
  }
};

// New folder functionality
const handleNewFolderClick = () => {
  showNewFolderModal.value = true;
};

const handleNewFolderSubmit = (data) => {
  console.log("Form submitted with data:", data);
  // Convert null parentId to undefined or remove it entirely
  const requestData = {
    name: data.name,
    ...(data.parentId ? { parentId: data.parentId } : {}),
  };
  newFolderData.value = requestData;
  createNewFolder();
};

const handleFolderModalConfirm = () => {
  console.log("Folder modal confirm clicked");
  // Trigger form submission
  if (newFolderFormRef.value) {
    console.log("Calling folder form handleSubmit");
    newFolderFormRef.value.handleSubmit();
  } else {
    console.log("newFolderFormRef is null");
  }
};

const closeNewFolderModal = () => {
  showNewFolderModal.value = false;
  newFolderData.value = null;
};

// New file functionality
const handleNewFileClick = () => {
  showNewFileModal.value = true;
};

const handleNewFileSubmit = (data) => {
  console.log("File form submitted with data:", data);
  newFileData.value = data;
  createNewFile();
};

const handleFileModalConfirm = () => {
  console.log("File modal confirm clicked");
  // Trigger form submission
  if (newFileFormRef.value) {
    console.log("Calling file form handleSubmit");
    newFileFormRef.value.handleSubmit();
  } else {
    console.log("newFileFormRef is null");
  }
};

const closeNewFileModal = () => {
  showNewFileModal.value = false;
  newFileData.value = null;
};

const closeDeleteModal = () => {
  showDeleteModal.value = false;
  folderToDelete.value = null;
  deleteError.value = "";
};

const createNewFolder = async () => {
  console.log("createNewFolder called with data:", newFolderData.value);
  if (!newFolderData.value) {
    console.log("No folder data, returning");
    return;
  }

  creatingFolder.value = true;
  try {
    console.log(
      "Calling folderService.createFolder with:",
      newFolderData.value
    );
    const result = await folderService.createFolder(newFolderData.value);
    console.log("Folder creation API response:", result);
    console.log("Folder created successfully");
    closeNewFolderModal();

    // Add a small delay to ensure backend has processed the creation
    setTimeout(async () => {
      await loadFolderStructure(); // Refresh the folder structure
    }, 1000); // Increased delay to 1 second
  } catch (err) {
    console.error("Error creating folder:", err);
    // You could add error handling here
  } finally {
    creatingFolder.value = false;
  }
};

const createNewFile = async () => {
  console.log("createNewFile called with data:", newFileData.value);
  if (!newFileData.value) {
    console.log("No file data, returning");
    return;
  }

  creatingFile.value = true;
  try {
    console.log("Calling fileService.createFile with:", newFileData.value);
    const result = await fileService.createFile(newFileData.value);
    console.log("File creation API response:", result);
    console.log("File created successfully");
    closeNewFileModal();

    // Add a small delay to ensure backend has processed the creation
    setTimeout(async () => {
      // Refresh the folder structure to show the new file
      await loadFolderStructure();
    }, 1000);
  } catch (err) {
    console.error("Error creating file:", err);
    // You could add error handling here
  } finally {
    creatingFile.value = false;
  }
};

const handleDeleteFolder = (folder) => {
  folderToDelete.value = folder;
  showDeleteModal.value = true;
};

const deleteFolder = async () => {
  if (!folderToDelete.value) return;

  deletingFolder.value = true;
  deleteError.value = "";
  try {
    console.log("Deleting folder:", folderToDelete.value);
    await folderService.deleteFolder(folderToDelete.value.id);
    console.log("Folder deleted successfully");

    // Close the modal
    closeDeleteModal();

    // Clear selection if the deleted folder was selected
    if (selectedFolderId.value === folderToDelete.value.id) {
      selectedFolderId.value = null;
      selectedFolderName.value = "";
      selectedFileId.value = null;
      selectedFileName.value = "";
    }

    // Refresh the folder structure
    await loadFolderStructure();
  } catch (err) {
    console.error("Error deleting folder:", err);

    // Handle different types of errors
    let errorMessage = "Failed to delete folder";

    if (err.response && err.response.data && err.response.data.error) {
      // Backend returned a specific error message
      errorMessage = err.response.data.error;
    } else if (err.message) {
      // Network or other error
      errorMessage = err.message;
    }

    deleteError.value = errorMessage;
  } finally {
    deletingFolder.value = false;
  }
};

const handleDeleteFile = (file) => {
  fileToDelete.value = file;
  showDeleteFileModal.value = true;
};

const closeDeleteFileModal = () => {
  showDeleteFileModal.value = false;
  fileToDelete.value = null;
  deleteFileError.value = "";
};

const deleteFile = async () => {
  if (!fileToDelete.value) return;

  deletingFile.value = true;
  deleteFileError.value = "";
  try {
    console.log("Deleting file:", fileToDelete.value);
    await fileService.deleteFile(fileToDelete.value.id);
    console.log("File deleted successfully");

    // Close the modal
    closeDeleteFileModal();

    // Clear selection if the deleted file was selected
    if (selectedFileId.value === fileToDelete.value.id) {
      selectedFileId.value = null;
      selectedFileName.value = "";
    }

    // Refresh the folder structure
    await loadFolderStructure();
  } catch (err) {
    console.error("Error deleting file:", err);

    // Handle different types of errors
    let errorMessage = "Failed to delete file";

    if (err.response && err.response.data && err.response.data.error) {
      // Backend returned a specific error message
      errorMessage = err.response.data.error;
    } else if (err.message) {
      // Network or other error
      errorMessage = err.message;
    }

    deleteFileError.value = errorMessage;
  } finally {
    deletingFile.value = false;
  }
};

// Lifecycle
onMounted(() => {
  loadFolderStructure();
});
</script>

<style scoped>
.folder-list {
  padding: 8px 0;
}

.content-container {
  height: calc(100% - 50px); /* Subtract header height */
  overflow: hidden;
}
</style>
