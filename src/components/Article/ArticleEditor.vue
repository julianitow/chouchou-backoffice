<template>
  <div class="view-name">
    <div class="buttons">
      <button class="button is-danger form-elem" @click="$emit('closed')">
        CLOSE WITHOUT SAVING
      </button>
    </div>
  </div>
  <div class="modal" :class="showPreview ? 'is-active' : undefined">
    <div class="modal-background"></div>
    <div class="modal-card">
      <header class="modal-card-head">
        <p class="modal-card-title">Preview du contenu de l'article</p>
        <button
          class="delete"
          aria-label="close"
          @click="showPreview = false"
        ></button>
      </header>
      <section class="modal-card-body" v-html="article.content"></section>
      <footer class="modal-card-foot">
        <div class="buttons">
          <button class="button is-success">Save changes</button>
          <button class="button" @click="showPreview = false">Cancel</button>
        </div>
      </footer>
    </div>
  </div>
  <div class="form">
    <label for="title">Titre</label>
    <input
      @change="edited = true"
      id="title"
      class="input form-elem"
      v-model="article.title"
      placeholder="Titre de l'article"
    />
    <label for="keywords">Mots-clefs</label>
    <input
      @change="edited = true"
      id="keywords"
      class="input form-elem"
      v-model="article.keywords"
      placeholder="Sous la forme: penal,droit... j'y connais rien."
    />
    <QuillEditor
      @update:content="edited = true"
      v-model:content="article.content"
      content-type="html"
      theme="snow"
      toolbar="full"
    />
    <div class="buttons">
      <label for="articleImageInput" class="button">
        <a v-if="article.image"> {{ article.image.name }}</a>
        <a v-else>Ajouter une illustration</a>
      </label>
      <input
        type="file"
        @change="
          edited = true;
          imageUploaded = true;
        "
        id="articleImageInput"
        hidden
      />
      <button class="button form-elem" @click="showPreview = true">
        Show preview
      </button>
      <button class="button is-primary form-elem" @click="save">Save</button>
    </div>
  </div>
</template>
<style scoped>
.view-name {
  margin-bottom: 20px;
}
.form-elem {
  margin: 10px;
}
</style>
<script lang="ts">
import type { IArticle } from "@/interfaces/IArticle";
import { defineComponent } from "vue";
import { QuillEditor } from "@vueup/vue-quill";
import "@vueup/vue-quill/dist/vue-quill.snow.css";
import { _ArticleService } from "@/services";

/**
 * TODO:
 * MAYBE LATER FOUND A BETTER SOLUTION TO THE EDITED STATUS THAN USING A SIMPLE BOOLEAN
 * WITH CHANGES EVENTS
 */

export default defineComponent({
  emits: ["closed"],
  props: {
    articleToEdit: Object,
  },
  components: {
    QuillEditor,
  },
  data() {
    const fileReader = new FileReader();
    let imageContent = '';
    let article: IArticle = {
      title: "",
      keywords: [],
      author: "DEFAULT",
      content: "",
      image: {
        name: '',
        content: '',
      },
    };
    return {
      article,
      fileReader,
      showPreview: false,
      editMode: false,
      edited: false,
      imageUploaded: false,
      imageContent,
    };
  },
  mounted() {
    this.initReader();
    const fileInput = document.getElementById(
      "articleImageInput"
    ) as HTMLInputElement;
    fileInput.addEventListener("change", () => {
      if (fileInput.files) {
        if (fileInput.files.length > 0) {
          const file = fileInput.files.item(0);
          if (file) {
            this.fileReader.readAsArrayBuffer(file);
            this.article.image = {
              name: file.name,
              content: '',
            };
          }
        }
      }
    });
    if (this.articleToEdit) {
      if (this.articleToEdit.id) {
        this.editMode = true;
        this.article = this.articleToEdit as IArticle;
      }
    }
  },
  methods: {
    validateArticle(): boolean {
      return (
        this.article.title !== "" &&
        this.article.content !== "" &&
        this.article.keywords.length > 0
      );
    },
    editing() {
      return this.edited;
    },
    initReader() {
      this.fileReader.onerror = (e) => {
        console.error(e);
      };
      this.fileReader.onload = (e) => {
        const target = e.target;
        if (!target) {
          throw new Error("Invalid fileReader");
        }
        const buff = target.result as ArrayBuffer;
        const arr = new Uint8Array(buff).reduce((data, byte) => data + String.fromCharCode(byte), '');
        const base64String = btoa(arr); // Encodage en Base64
        const payload = base64String;
        this.article.image.content = payload;
      };
    },
    async save(): Promise<boolean | undefined> {
      if (!this.edited) return true;
      if (this.validateArticle()) {
        if (typeof this.article.keywords === "string") {
          const keywords = (this.article.keywords as unknown as string).split(
            ","
          );
          this.article.keywords = keywords;
        }
        if (this.imageUploaded && this.article.image.content.length === 0) {
          this.fileReader.onloadend = () => {
            this.save();
          };
          return;
        }
        if (this.editMode) {
          console.log(this.article)
          _ArticleService.update(this.article);
          return true;
        }
        this.editMode = true;
        const res = await _ArticleService.create(this.article);
        res !== undefined ? (this.article.id = res.id) : undefined;
        this.editMode = false;
        this.imageUploaded = false;
        return true;
      }
      return false;
    },
  },
});
</script>
<style>
.modal-card {
  width: 100%;
}
</style>
