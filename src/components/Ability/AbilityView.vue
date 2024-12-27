<template>
  <div>
    <div v-if="!creatorMode">
      <div class="buttons">
        <a class="button is-primary" @click="switchToCreatorMode(true, true)">
          <strong>Nouvelle compétence</strong>
        </a>
      </div>
      <AbilitySelector @ability-selected="editAbility" v-if="!creatorMode" />
    </div>
    <AbilityEditor @closed="switchToCreatorMode(false)" :ref="(e) => {
      editor = e;
    }
      " :ability-to-edit="abilityToEdit" v-if="creatorMode" />
  </div>
</template>

<script lang="ts">
import AbilitySelector from "./AbilitySelector.vue";
import AbilityEditor from "./AbilityEditor.vue";
import { defineComponent, ref } from "vue";
import type { IAbility } from "@/interfaces/IAbility";

let editor = ref();

export default defineComponent({
  emits: ["abilitySelected", "creatorModeEnabled"],
  created() {
    window.addEventListener("beforeunload", this.preventRefresh);
  },
  components: {
    AbilitySelector,
    AbilityEditor,
  },
  data() {
    return {
      creatorMode: false,
      abilityToEdit: {},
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
      if (this.abilityToEdit) this.abilityToEdit = {};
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
    editAbility(ability: IAbility) {
      this.abilityToEdit = ability;
      this.switchToCreatorMode(true, false);
    },
    switchToCreatorMode(enabled: boolean = true, newAbility: boolean = false) {
      this.creatorMode = enabled;
      if (newAbility && this.abilityToEdit) {
        this.abilityToEdit = {};
      }
      // this.$emit("creatorModeEnabled", enabled);
    },
  },
});
</script>
