<template>
    <div class="view-name">
      <div class="header">
        <h2 class="editor-title">Presentation Editor</h2>
        <button class="button is-danger close-button" @click="$emit('closed')">
          <span class="close-icon"></span>
          <span>CLOSE WITHOUT SAVING</span>
        </button>
      </div>
    </div>
    <div class="modal" :class="showPreview ? 'is-active' : undefined">
      <div class="modal-background"></div>
      <div class="modal-card">
        <header class="modal-card-head">
          <p class="modal-card-title">Preview de la présentation</p>
          <button class="delete" aria-label="close" @click="showPreview = false"></button>
        </header>
        <section class="modal-card-body">
          <iframe 
            ref="previewIframe"
            width="90%" 
            height="90%" 
            src="http://localhost:5174/#presentation">
          </iframe>
        </section>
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
      <input @change="edited = true" id="title" class="input form-elem" v-model="presentation.title"
        placeholder="ex: 'Maître Vitte'" />
      <label for="quote">Légende</label>
      <input @change="edited = true" id="quote" class="input form-elem" v-model="presentation.quote"
        placeholder="ex: 'Je suis le meilleur avocat ed Paris (juste après Laurène bien sûr)'" />
      <div id="editor"></div>
      <div class="buttons">
        <label for="presentationImageInput" class="button">
          <a v-if="presentation.image.name.length > 0"> {{ presentation.image.name }}</a>
          <a v-else>Ajouter une illustration</a>
        </label>
        <input type="file" @change="
          edited = true;
        imageUploaded = true;
        " id="presentationImageInput" hidden />
        <button class="button form-elem" @click="showPreviewModal">
          Show preview
        </button>
        <button class="button is-primary form-elem" @click="save">Save</button>
      </div>
    </div>
  </template>
  <style scoped>
  :deep(body) {
    background-color: #E5DED6;
  }
  
  :deep(.ql-editor) {
    min-height: 300px;
    padding: 1rem;
    background: #FFFFFF;
    border: 1px solid #D6CEC7;
    font-size: 1rem;
  }
  
  :deep(.ql-editor):focus {
    border-color: #B8AFA8;
    outline: none;
    box-shadow: 0 0 0 3px rgba(214, 206, 199, 0.2);
  }
  
  .view-name {
    margin-bottom: 2rem;
    padding: 1rem 2rem;
    background: #F3EEE8;
    border-bottom: 1px solid #D6CEC7;
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.05);
  }
  
  .header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    max-width: 1200px;
    margin: 0 auto;
  }
  
  .editor-title {
    font-size: 1.5rem;
    font-weight: 500;
    color: #363636;
    margin: 0;
  }
  
  .close-button {
    font-size: 0.8rem;
    padding: 0.5rem 1rem;
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  
  .close-icon {
    position: relative;
    display: inline-block;
    width: 16px;
    height: 16px;
  }
  
  .close-icon::before,
  .close-icon::after {
    content: '';
    position: absolute;
    top: 50%;
    left: 0;
    width: 100%;
    height: 2px;
    background-color: currentColor;
  }
  
  .close-icon::before {
    transform: rotate(45deg);
  }
  
  .close-icon::after {
    transform: rotate(-45deg);
  }
  
  /* Optional hover effect for the icon */
  .close-button:hover .close-icon::before,
  .close-button:hover .close-icon::after {
    background-color: rgba(255, 255, 255, 0.9);
  }
  
  .view-name {
    margin-bottom: 2rem;
  }
  
  .form {
    max-width: 800px;
    margin: 0 auto;
    padding: 2rem;
    background: #ffffff;
    border-radius: 8px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  }
  
  .form label {
    display: block;
    margin-bottom: 0.5rem;
    color: #363636;
    font-weight: 500;
    font-size: 0.9rem;
  }
  
  .form .input {
    width: 100%;
    padding: 0.75rem;
    border: 2px solid #e0e0e0;
    border-radius: 4px;
    transition: border-color 0.2s ease;
    margin-bottom: 1.5rem;
    font-size: 1rem;
    background: #fff;
  }
  
  .form .input:focus {
    outline: none;
    border-color: #3273dc;
    box-shadow: 0 2px 4px rgba(50, 115, 220, 0.1);
  }
  
  .button {
    padding: 0.75rem 1.5rem;
    border: none;
    border-radius: 4px;
    font-weight: 500;
    transition: all 0.2s ease;
    cursor: pointer;
  }
  
  .button.is-primary {
    background: #3273dc;
    color: white;
  }
  
  .button.is-primary:hover {
    background: #2366d1;
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(50, 115, 220, 0.2);
  }
  
  .button.is-danger {
    background: #ff3860;
    color: white;
  }
  
  .button.is-danger:hover {
    background: #ff1443;
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(255, 56, 96, 0.2);
  }
  
  .button:not(.is-primary):not(.is-danger) {
    background: #f5f5f5;
    color: #363636;
  }
  
  .button:not(.is-primary):not(.is-danger):hover {
    background: #e8e8e8;
    transform: translateY(-1px);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
  
  .modal-card {
    border-radius: 8px;
    overflow: hidden;
    width: 90vw;
    height: 90vh;
    max-width: 90vw;
    max-height: 90vh;
  }
  
  .modal-card-head {
    background: #fff;
    border-bottom: 1px solid #e0e0e0;
  }
  
  .modal-card-body {
    padding: 2rem;
    flex: 1;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .modal-card-body iframe {
    width: 100%;
    height: 100%;
    border: none;
  }
  
  .modal-card-foot {
    background: #fff;
    border-top: 1px solid #e0e0e0;
  }
  
  #editor {
    margin-bottom: 1.5rem;
    border: 2px solid black;
    border-radius: 4px;
  }
  
  .ql-toolbar {
    border: none !important;
    border-bottom: 1px solid #e0e0e0 !important;
  }
  
  .ql-container {
    border: none !important;
    font-size: 1rem !important;
  }
  </style>
  <script lang="ts">
  import { defineComponent, markRaw, ref } from "vue";
  import { _PresentationService } from "@/services";
  import Quill, { Delta, type QuillOptions } from 'quill';
  import "@/assets/quill-snow.css";
  import type { IPresentation } from "@/interfaces/IPresentation";
  
  const quillRef = ref<Quill | null>(null);
  
  /**
   * TODO:
   * MAYBE LATER FOUND A BETTER SOLUTION TO THE EDITED STATUS THAN USING A SIMPLE BOOLEAN
   * WITH CHANGES EVENTS
   */
  
  export default defineComponent({
    emits: ["closed"],
    props: {
      presentationToEdit: Object,
    },
    data() {
      let file: File = {} as File;
      let presentation: IPresentation = {
        title: '',
        content: '',
        quote: '',
        image: {
          name: '',
          content: '',
        },
      };
      return {
        presentation,
        showPreview: false,
        editMode: false,
        edited: false,
        imageUploaded: false,
        file,
      };
    },
    mounted() {
      const fileInput = document.getElementById(
        "presentationImageInput"
      ) as HTMLInputElement;
      fileInput.addEventListener("change", () => {
        if (fileInput.files) {
          if (fileInput.files.length > 0) {
            if (fileInput.files.item(0) !== null) {
              this.file = fileInput.files.item(0) as File;
              this.presentation.image = {
                name: this.file.name,
                content: '',
              };
            }
          }
        }
      });
      if (this.presentationToEdit) {
        if (this.presentationToEdit.id) {
          this.editMode = true;
          this.presentation = this.presentationToEdit as IPresentation;
          console.log(this.presentation)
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
          placeholder: 'Contenu de la présentation',
          theme: 'snow',
        }
        quillRef.value = markRaw(new Quill(editorContainer, options));
        const delta = this.htmlToDelta(this.presentation.content);
        quillRef.value.setContents(delta);
        quillRef.value.on('text-change', (delta, oldDelta) => {
          this.presentation.content = quillRef.value!.getSemanticHTML(0);
          this.edited = true;
        })
      },
      validate(): boolean {
        return (
          this.presentation.title !== "" &&
          this.presentation.content !== ""
        );
      },
      editing() {
        return this.edited;
      },
      async save(): Promise<boolean | undefined> {
        if (!this.edited) return true;
        if (this.validate()) {
          if (this.imageUploaded && this.file !== null) {
            const buff = await this.file.arrayBuffer();
            const arr = new Uint8Array(buff);
            this.presentation.image.content = Array.from(arr);
          }
          if (this.editMode) {
            _PresentationService.updateOrCreate(this.presentation);
            return true;
          }
          this.editMode = true;
          const res = await _PresentationService.updateOrCreate(this.presentation);
          res !== undefined ? (this.presentation.id = (res as any).id) : undefined;
          this.editMode = false;
          this.imageUploaded = false;
          return true;
        }
        return false;
      },
      showPreviewModal() {
        this.showPreview = true;
        this.$nextTick(() => {
          const iframeEl = this.$refs.previewIframe as HTMLIFrameElement | undefined;
          if (iframeEl && iframeEl.contentWindow) {
            iframeEl.contentWindow.postMessage(JSON.parse(JSON.stringify(this.presentation)), "*");
          }
        });
      },
    },
  });
  </script>