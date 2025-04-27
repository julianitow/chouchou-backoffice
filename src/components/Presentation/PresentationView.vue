<template>
    <div class="presentation-view">
      <div v-if="!creatorMode" class="presentation-controls">
        <div class="header">
          <h2 class="title">Présentation</h2>
          <button class="create-button" @click="switchToCreatorMode(true)">Editer la presentation</button>
        </div>
      </div>
      <PresentationEditor @closed="switchToCreatorMode(false)" :ref="(e) => { editor = e }" :presentation-to-edit="presentationToEdit"
        v-if="creatorMode" class="presentation-editor" />
    </div>
  </template>
  
  <script lang="ts">
  import { defineComponent, ref } from "vue";
  import type { IPresentation } from "@/interfaces/IPresentation";
  import PresentationEditor from "./PresentationEditor.vue";
  import { _PresentationService } from "@/services";
  import type { IFile } from "@/interfaces/IFile";
  
  let editor = ref();
  
  export default defineComponent({
    emits: ["presentationSelected", "creatorModeEnabled"],
    created() {
      this.fetchPresentation();
      window.addEventListener("beforeunload", this.preventRefresh);
    },
    components: {
      PresentationEditor,
    },
    data() {
      return {
        creatorMode: false,
        presentationToEdit: {} as any,
      };
    },
    setup() {
      return {
        editor,
      };
    },
    methods: {
      async save(): Promise<boolean> {
        if (!editor.value) return false; // TODO Hmmm not sure about that.
        if (!(await (editor.value as any).save())) return false;
        if (this.presentationToEdit) this.presentationToEdit = {};
        this.creatorMode = false;
        return true;
      },
      editing(): boolean {
        if (!editor.value) return false;
        return (editor.value as any).editing();
      },
      preventRefresh(event: Event) {
        if (this.creatorMode) {
          if (editor.value) {
            if ((editor.value as any).edited) {
              event.preventDefault();
            }
          }
        }
      },
      editPresentation(presentation: IPresentation) {
        this.presentationToEdit = presentation;
        this.switchToCreatorMode(true);
      },
      switchToCreatorMode(enabled: boolean = true) {
        this.creatorMode = enabled;
        // this.$emit("creatorModeEnabled", enabled);
      },
      toImage(file: IFile): string {
        const arrayBuffer = new Uint8Array((file.content as any).data);
        const filenameSplit = file.name.split('.');
        const imageFormat = filenameSplit[filenameSplit.length - 1];
        const blob = new Blob([arrayBuffer], { type: `image/${imageFormat}` });
        return URL.createObjectURL(blob);
      },
      async fetchPresentation(): Promise<void> {
        this.presentationToEdit = await _PresentationService.fetch();
        // this.presentationToEdit.imageBlob = this.toImage(this.presentationToEdit.image);
      },
    },
  });
  </script>
  
  <style lang="scss" scoped>
  .presentation-view {
    padding: 24px;
  
    .presentation-controls {
      margin-bottom: 24px;
    }
  
    .header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 24px;
  
      .title {
        font-size: 24px;
        font-weight: 500;
        color: #2c3e50;
        margin: 0;
      }
    }
  
    .create-button {
      display: inline-flex;
      align-items: center;
      padding: 8px 16px;
      background-color: #1976d2;
      color: white;
      border: none;
      border-radius: 4px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s ease;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  
      .plus-icon {
        position: relative;
        width: 14px;
        height: 14px;
        margin-right: 8px;
  
        &::before,
        &::after {
          content: '';
          position: absolute;
          background-color: white;
        }
  
        &::before {
          width: 14px;
          height: 2px;
          top: 6px;
          left: 0;
        }
  
        &::after {
          width: 2px;
          height: 14px;
          left: 6px;
          top: 0;
        }
      }
  
      &:hover {
        background-color: #1565c0;
        box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
        transform: translateY(-1px);
      }
  
      &:active {
        transform: translateY(0);
        box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      }
    }
  
    .presentation-selector {
      background-color: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      transition: box-shadow 0.2s ease;
  
      &:hover {
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
      }
    }
  
    .presentation-editor {
      background-color: white;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
      padding: 24px;
    }
  }
  </style>
  