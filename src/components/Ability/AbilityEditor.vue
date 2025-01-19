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
        <p class="modal-card-title">Preview du contenu de la compétence</p>
        <button class="delete" aria-label="close" @click="showPreview = false"></button>
      </header>
      <section class="modal-card-body" v-html="ability.content"></section>
      <footer class="modal-card-foot">
        <div class="buttons">
          <button class="button is-success">Save changes</button>
          <button class="button" @click="showPreview = false">Cancel</button>
        </div>
      </footer>
    </div>
  </div>
  <div class="form">
    <label for="title">Nom</label>
    <input @change="edited = true" id="title" class="input form-elem" v-model="ability.name"
      placeholder="Nom de la compétence" />
    <div id="editor"></div>
    <div class="buttons">
      <label for="abilityImageInput" class="button">
        <a v-if="ability.image.name.length > 0"> {{ ability.image.name }}</a>
        <a v-else>Ajouter une illustration</a>
      </label>
      <input type="file" @change="
        edited = true;
      imageUploaded = true;
      " id="abilityImageInput" hidden />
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

.modal-card {
  width: 100%;
}
</style>
<script lang="ts">
import type { IAbility } from "@/interfaces/IAbility";
import { defineComponent, markRaw, ref } from "vue";
import { _AbilityService } from "@/services";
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
    abilityToEdit: Object,
  },
  data() {
    let file: File = {} as File;
    let ability: IAbility = {
      name: '',
      content: '',
      image: {
        name: '',
        content: '',
      },
    };
    return {
      ability,
      showPreview: false,
      editMode: false,
      edited: false,
      imageUploaded: false,
      file,
    };
  },
  mounted() {
    const fileInput = document.getElementById(
      "abilityImageInput"
    ) as HTMLInputElement;
    fileInput.addEventListener("change", () => {
      if (fileInput.files) {
        if (fileInput.files.length > 0) {
          if (fileInput.files.item(0) !== null) {
            this.file = fileInput.files.item(0) as File;
            this.ability.image = {
              name: this.file.name,
              content: '',
            };
          }
        }
      }
    });
    if (this.abilityToEdit) {
      if (this.abilityToEdit.id) {
        this.editMode = true;
        this.ability = this.abilityToEdit as IAbility;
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
        placeholder: 'Contenu de la compétence',
        theme: 'snow',
      }
      quillRef.value = markRaw(new Quill(editorContainer, options));
      const delta = this.htmlToDelta(this.ability.content);
      quillRef.value.setContents(delta);
      quillRef.value.on('text-change', (delta, oldDelta) => {
        if (delta !== oldDelta) {
          this.ability.content = quillRef.value!.getSemanticHTML(0);
          this.edited = true;
        }
      })
    },
    validateAbility(): boolean {
      return (
        this.ability.name !== "" &&
        this.ability.content !== ""
      );
    },
    editing() {
      return this.edited;
    },
    async save(): Promise<boolean | undefined> {
      if (!this.edited) return true;
      if (this.validateAbility()) {
        if (this.imageUploaded && this.file !== null) {
          const buff = await this.file.arrayBuffer();
          const arr = new Uint8Array(buff);
          this.ability.image.content = Array.from(arr);
        }
        if (this.editMode) {
          _AbilityService.update(this.ability);
          return true;
        }
        this.editMode = true;
        const res = await _AbilityService.create(this.ability);
        res !== undefined ? (this.ability.id = res.id) : undefined;
        this.editMode = false;
        this.imageUploaded = false;
        return true;
      }
      return false;
    },
  },
});
</script>