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
    <QuillEditor @update:content="edited = true" v-model:content="ability.content" content-type="html" theme="snow"
      toolbar="full" />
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
import { defineComponent } from "vue";
import { QuillEditor } from "@vueup/vue-quill";
import "@vueup/vue-quill/dist/vue-quill.snow.css";
import { _AbilityService } from "@/services";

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
  components: {
    QuillEditor,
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
  },
  methods: {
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