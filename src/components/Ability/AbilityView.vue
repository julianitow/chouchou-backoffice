<template>
  <div class="ability-view">
    <div v-if="!creatorMode" class="ability-controls">
      <div class="header">
        <h2 class="title">Compétences</h2>
        <button class="create-button" @click="switchToCreatorMode(true, true)">
          <span class="plus-icon"></span>
          <span>Nouvelle compétence</span>
        </button>
      </div>
      <AbilitySelector @ability-selected="editAbility" v-if="!creatorMode" class="ability-selector" />
    </div>
    <AbilityEditor @closed="switchToCreatorMode(false)" :ref="(e) => { editor = e }" :ability-to-edit="abilityToEdit"
      v-if="creatorMode" class="ability-editor" />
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

<style lang="scss" scoped>
.ability-view {
  padding: 24px;

  .ability-controls {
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

  .ability-selector {
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    transition: box-shadow 0.2s ease;

    &:hover {
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
    }
  }

  .ability-editor {
    background-color: white;
    border-radius: 8px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
    padding: 24px;
  }
}
</style>
