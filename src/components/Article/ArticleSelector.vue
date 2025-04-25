<template>
  <div class="grid" v-if="ready">
    <div class="box" v-for="a in articles" :key="a.id">
      <div class="box-content" @click="$emit('articleSelected', a)">
        <div class="image">
          <img :src="a.imageBlob as string" alt="Illustration" />
        </div>
        <p class="title is-5">{{ a.title }}</p>
        <p class="summary">{{ a.summary }}</p>
        <p class="subtitle">{{ a.author }}</p>
        <button class="delete-button" @click.stop="openDeleteModal(a)">
          <span class="trash-icon"></span>
          Delete
        </button>
      </div>
    </div>
  </div>
  <div v-else>
    LOADING...
  </div>
  <!-- Confirmation Modal -->
  <div class="modal" :class="{ 'is-active': showDeleteModal }">
    <div class="modal-background" @click="closeDeleteModal"></div>
    <div class="modal-card">
      <header class="modal-card-head">
        <p class="modal-card-title">Confirm Deletion</p>
        <button class="delete" @click="closeDeleteModal"></button>
      </header>
      <section class="modal-card-body">
        Are you sure you want to delete "{{ selectedArticle?.title }}"?
      </section>
      <footer class="modal-card-foot">
        <button class="button is-danger" @click="confirmDelete">Delete</button>
        <button class="button" @click="closeDeleteModal">Cancel</button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.trash-icon {
  display: inline-block;
  width: 16px;
  height: 16px;
  background: url('/trash-solid.svg') no-repeat center center;
  background-size: contain;
  margin-right: 5px;
  vertical-align: middle;
}

.box {
  border-radius: 0px !important;
  width: 300px;
  height: 350px;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 16px;
  position: relative;
  /* Add this */
  margin: 10px;
  /* Add this for spacing between cards */
}

.box-content {
  cursor: pointer;
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  /* Add this */
  margin-bottom: 40px;
  /* Add space for delete button */
}

.delete-button {
  position: absolute;
  /* Change to absolute */
  bottom: 16px;
  /* Position from bottom */
  left: 50%;
  /* Center horizontally */
  transform: translateX(-50%);
  /* Center horizontally */
  background-color: #ff3860;
  color: white;
  border: none;
  padding: 8px 16px;
  border-radius: 4px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 0.9em;
  transition: background-color 0.3s ease;
  width: calc(100% - 32px);
  /* Make button width match content width */
}

.delete-button:hover {
  background-color: #ff1443;
}

.grid {
  display: inline-flex;
  justify-content: center;
}

.image {
  width: 100%;
  height: 150px;
  overflow: hidden;
  border-radius: 8px;
  margin-bottom: 8px;
}

.image img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.title.is-5 {
  font-size: 1.2em;
  margin: 8px 0;
}

.subtitle {
  font-size: 1em;
  color: #666;
  margin: 0;
}

.summary {
  font-size: 0.9em;
  color: #555;
  margin: 8px 0;
}

.modal-card {
  max-width: 400px;
}

.modal-card-foot {
  justify-content: flex-end;
}
</style>

<script lang="ts">
import { defineComponent, ref } from "vue";
import { _ArticleService } from "@/services";
import { type IArticle } from "@/interfaces/IArticle";
import type { IFile } from "@/interfaces/IFile";

export default defineComponent({
  emits: ["articleSelected"],
  data() {
    return {
      articles: ref<IArticle[]>([]),
      ready: false,
      showDeleteModal: false,
      selectedArticle: null as IArticle | null,
    };
  },
  methods: {
    openDeleteModal(article: IArticle): void {
      this.selectedArticle = article;
      this.showDeleteModal = true;
    },

    closeDeleteModal(): void {
      this.showDeleteModal = false;
      this.selectedArticle = null;
    },
    toImage(file: IFile): string {
      const arrayBuffer = new Uint8Array((file.content as any).data);
      const filenameSplit = file.name.split('.');
      const imageFormat = filenameSplit[filenameSplit.length - 1];
      const blob = new Blob([arrayBuffer], { type: `image/${imageFormat}` });
      return URL.createObjectURL(blob);
    },
    async fetchArticles(): Promise<void> {
      this.articles = await _ArticleService.fetchAll();
      for (const a of this.articles) {
        a.imageBlob = this.toImage(a.image);
      }
      this.ready = true;
    },
    async confirmDelete(): Promise<void> {
      if (this.selectedArticle) {
        if (this.selectedArticle.id !== undefined) {
          await _ArticleService.delete(this.selectedArticle.id);
          this.articles = this.articles.filter(a => a.id !== this.selectedArticle!.id);
          this.closeDeleteModal();
        }
      }
    },
  },
  created() {
    this.fetchArticles();
  },
});
</script>
