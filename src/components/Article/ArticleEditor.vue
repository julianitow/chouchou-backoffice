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
        <button class="delete" aria-label="close" @click="showPreview = false"></button>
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
    <input @change="edited = true" id="title" class="input form-elem" v-model="article.title"
      placeholder="Titre de l'article" />
    <label for="summary">Résumé</label>
    <input @change="edited = true" id="summary" class="input form-elem" v-model="article.summary"
      placeholder="Résumé de l'article" />
    <label for="keywords">Keywords</label>
    <input @change="edited = true" id="keywords" class="input form-elem" v-model="article.keywords"
      placeholder="Sous la forme: penal,droit... j'y connais rien." />
    <div id="editor"></div>
    <div class="buttons">
      <label for="articleImageInput" class="button">
        <a v-if="article.image.name.length > 0"> {{ article.image.name }}</a>
        <a v-else>Ajouter une illustration</a>
      </label>
      <input type="file" @change="
        edited = true;
      imageUploaded = true;
      " id="articleImageInput" hidden />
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
import { defineComponent, markRaw, ref } from "vue";
import { _ArticleService } from "@/services";
import Quill, { Delta, type QuillOptions } from 'quill';
import "@/assets/quill-snow.css";
const quillRef = ref<Quill | null>(null);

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
  data() {
    let file: File = {} as File;
    let article: IArticle = {
      title: '',
      summary: '',
      keywords: [],
      author: 'DEFAULT',
      content: '',
      image: {
        name: '',
        content: '',
      },
    };
    return {
      article,
      showPreview: false,
      editMode: false,
      edited: false,
      imageUploaded: false,
      file,
    };
  },
  mounted() {
    const fileInput = document.getElementById(
      "articleImageInput"
    ) as HTMLInputElement;
    fileInput.addEventListener("change", () => {
      if (fileInput.files) {
        if (fileInput.files.length > 0) {
          if (fileInput.files.item(0) !== null) {
            this.file = fileInput.files.item(0) as File;
            this.article.image = {
              name: this.file.name,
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
    this.createQuilleEditor();
  },
  methods: {
    htmlToDelta(html: string): Delta {
      const div = document.createElement('div');
      div.setAttribute('id', 'htmlToDelta');
      div.innerHTML = `<div id="quillEditor" style="display:none">${html}</div>`;
      document.body.appendChild(div);
      const quill = new Quill('#quillEditor', {
        theme: 'snow',
      });
      const delta = quill.getContents();
      document.getElementById('htmlToDelta')!.remove();
      return delta;
    },
    createQuilleEditor(): void {
      const editorContainer = document.getElementById('editor')
      if (editorContainer === null) {
        console.error('Editor container undefined');
        return;
      }
      const toolbarOptions = [
        ['bold', 'italic', 'underline', 'strike'],        // toggled buttons
        ['blockquote', 'code-block'],
        ['link', 'image', 'video', 'formula'],

        [{ 'header': 1 }, { 'header': 2 }],               // custom button values
        [{ 'list': 'ordered' }, { 'list': 'bullet' }, { 'list': 'check' }],
        [{ 'script': 'sub' }, { 'script': 'super' }],      // superscript/subscript
        [{ 'indent': '-1' }, { 'indent': '+1' }],          // outdent/indent
        [{ 'direction': 'rtl' }],                         // text direction

        [{ 'size': ['small', false, 'large', 'huge'] }],  // custom dropdown
        [{ 'header': [1, 2, 3, 4, 5, 6, false] }],

        [{ 'color': [] }, { 'background': [] }],          // dropdown with defaults from theme
        [{ 'font': [] }],
        [{ 'align': [] }],

        ['clean']                                         // remove formatting button
      ];

      const options: QuillOptions = {
        modules: {
          toolbar: toolbarOptions,
        },
        placeholder: 'Contenu de l\'article',
        theme: 'snow',
      }
      quillRef.value = markRaw(new Quill(editorContainer, options));
      const delta = this.htmlToDelta(this.article.content);
      quillRef.value.setContents(delta);
      quillRef.value.on('text-change', (delta, oldDelta) => {
        if (delta !== oldDelta) {
          this.article.content = quillRef.value!.getSemanticHTML(0);
          this.edited = true;
        }
      })
    },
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
    async save(): Promise<boolean | undefined> {
      if (!this.edited) return true;
      if (this.validateArticle()) {
        if (typeof this.article.keywords === "string") {
          const keywords = (this.article.keywords as unknown as string).split(
            ","
          );
          this.article.keywords = keywords;
        }
        if (this.imageUploaded && this.file !== null) {
          const buff = await this.file.arrayBuffer();
          const arr = new Uint8Array(buff);
          this.article.image.content = Array.from(arr);
        }
        if (this.editMode) {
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
