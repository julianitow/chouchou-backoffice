<template>
  <div class="article-view">
    <div v-if="!creatorMode" class="article-controls">
      <div class="header">
        <h2 class="title">Articles</h2>
        <button class="create-button" @click="switchToCreatorMode(true, true)">
          <span class="plus-icon"></span>
          <span>Nouvel article</span>
        </button>
      </div>
      <ArticleSelector @article-selected="editArticle" v-if="!creatorMode" class="article-selector" />
    </div>
    <ArticleEditor @closed="switchToCreatorMode(false)" :ref="(e) => { editor = e }" :article-to-edit="articleToEdit"
      v-if="creatorMode" class="article-editor" />
  </div>
</template>

<script lang="ts">
import ArticleSelector from "./ArticleSelector.vue";
import ArticleEditor from "./ArticleEditor.vue";

import { defineComponent, ref } from "vue";
import type { IArticle } from "@/interfaces/IArticle";

let editor = ref();

export default defineComponent({
  emits: ["articleSelected", "creatorModeEnabled"],
  created() {
    window.addEventListener("beforeunload", this.preventRefresh);
  },
  components: {
    ArticleSelector,
    ArticleEditor,
  },
  data() {
    return {
      creatorMode: false,
      articleToEdit: {},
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
      if (this.articleToEdit) this.articleToEdit = {};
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
    editArticle(article: IArticle) {
      this.articleToEdit = article;
      this.switchToCreatorMode(true, false);
    },
    switchToCreatorMode(enabled: boolean = true, newArticle: boolean = false) {
      this.creatorMode = enabled;
      if (newArticle && this.articleToEdit) {
        this.articleToEdit = {};
      }
      // this.$emit("creatorModeEnabled", enabled);
    },
  },
});
</script>
<style lang="scss" scoped>
.article-view {
  padding: 24px;

  .article-controls {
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

  .article-selector {
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    transition: box-shadow 0.2s ease;

    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
    }
  }

  .article-editor {
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    padding: 24px;
  }
}
</style>