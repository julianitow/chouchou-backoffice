<template>
  <div
    class="grid"
    v-if="ready"
    @drop="onDrop($event)"
    @dragover.prevent
    @dragenter.prevent
  >
    <div
      :id="`box-${a.id}`"
      class="box" 
      v-for="a in abilities" :key="a.id"
      @dragstart="onDrag($event, a)"
      @dragover="onDragOver($event)"
      @dragexit="onDragExit($event)"
      @dragleave="onDragExit($event)"
      draggable="true"
    >
      <div>
        <div class="image">
          <img :src="a.imageBlob as string" alt="Illustration" />
        </div>
        <p class="title is-5">{{ a.name }}</p>
        <p class="subtitle">{{ a.updatedAt?.toString() }}</p>
      </div>
      <div class="actions">
        <button class="button view-selected" @click="$emit('abilitySelected', a)">
          <span class="eye-icon"></span>
          Consulter
        </button>
        <button class="button delete-selected" @click.stop="openDeleteModal(a)">
          <span class="trash-icon"></span>
          Supprimer
        </button>
      </div>
    </div>
  </div>
  <div v-else>
    CHARGEMENT...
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
        Are you sure you want to delete "{{ selectedAbillity?.name }}"?
      </section>
      <footer class="modal-card-foot">
        <button class="button is-danger" @click="confirmDelete">Delete</button>
        <button class="button" @click="closeDeleteModal">Cancel</button>
      </footer>
    </div>
  </div>
</template>
<style scoped>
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

.actions {
  width: 100%;
  margin-top: calc(5% - 1px);
}

.button {
  margin: 10px;
  bottom: 16px;
  /* Position from bottom */
  left: 50%;
  /* Center horizontally */
  transform: translateX(-50%);
  /* Center horizontally */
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

  &:hover {
    box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
  }

  &:active {
    transform: translateY(0);
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  }
}

.view-selected {
  background-color: #1976d2;
  color: white;
}

.delete-selected {
  background-color: #ff3860;
  color: white;
}

.trash {
  width: 40px;
  height: 40px;
  background: url('/trash-solid.svg') no-repeat center center;
  background-size: contain;
}


.grid {
  display: inline-flex;
  justify-content: center;
}

.image {
  user-select: none;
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

.content {
  font-size: 0.9em;
  color: #555;
  margin: 8px 0;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 3;
  -webkit-box-orient: vertical;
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
import { _AbilityService } from "@/services";
import type { IAbility } from "@/interfaces/IAbility";
import type { IFile } from "@/interfaces/IFile";

export default defineComponent({
  emits: ["abilitySelected"],
  data() {
    return {
      abilities: ref<IAbility[]>([]),
      ready: false,
      showDeleteModal: false,
      selectedAbillity: null as IAbility | null,
    };
  },
  methods: {
    openDeleteModal(article: IAbility): void {
      this.selectedAbillity = article;
      this.showDeleteModal = true;
    },
    closeDeleteModal(): void {
      this.showDeleteModal = false;
      this.selectedAbillity = null;
    },
    toImage(file: IFile): string {
      const arrayBuffer = new Uint8Array((file.content as any).data);
      const filenameSplit = file.name.split('.');
      const imageFormat = filenameSplit[filenameSplit.length - 1];
      const blob = new Blob([arrayBuffer], { type: `image/${imageFormat}` });
      return URL.createObjectURL(blob);
    },
    async reorderAbilities(): Promise<void> {
      await _AbilityService.reorder(this.abilities);
    },
    async fetchAbilities(): Promise<void> {
      this.abilities = await _AbilityService.fetchAll();
      for (const a of this.abilities) {
        a.imageBlob = this.toImage(a.image);
      }
      this.ready = true;
    },
    async confirmDelete(): Promise<void> {
      if (this.selectedAbillity) {
        if (this.selectedAbillity.id !== undefined) {
          await _AbilityService.delete(this.selectedAbillity.id);
          this.abilities = this.abilities.filter(a => a.id !== this.selectedAbillity!.id);
          this.closeDeleteModal();
        }
      }
    },
    onDrag(evt: DragEvent, item: IAbility): void {
      if (
        (evt.dataTransfer !== null) &&
        (item.id !== undefined)
      ) {
        evt.dataTransfer.dropEffect = 'move'
        evt.dataTransfer.effectAllowed = 'move'
        evt.dataTransfer.setData('sourceid', item.id);

        const box = document.getElementById(`box-${item.id}`);
        if (box !== null) {
          evt.dataTransfer.setDragImage(box, box.clientWidth / 2, box.clientHeight / 2);
        }
      }
    },
    onDragOver(evt: DragEvent): void {
      const target = evt.target as HTMLElement | null;
      if (target != null) {
        const boxItemId = this.getTargetItemId(target);
        if (boxItemId !== undefined) {
          const boxId = `box-${boxItemId}`;
          const box = document.getElementById(boxId);
          if (box !== null) {
            box.style.border = 'dashed red';
          }
        }
      }
    },
    onDrop(evt: DragEvent): void {
      this.ready = false;
      const sourceId = evt.dataTransfer?.getData('sourceid')
      const targetId = this.getTargetItemId(evt.target as HTMLElement);
      if (
        (sourceId !== undefined) &&
        (targetId !== undefined)
      ) {
        const sourceIdx = this.abilities.findIndex((item) => item.id === sourceId);
        const targetIdx = this.abilities.findIndex((item) => item.id === targetId);
        
        if (sourceIdx !== targetIdx) {
          const targetItem = this.abilities[targetIdx];
          this.abilities[targetIdx] = this.abilities[sourceIdx];
          this.abilities[sourceIdx] = targetItem;
          
          this.reorderAbilities();
        }
      }
      this.getTargetedBox(evt.target as HTMLElement).style.border = 'none';
      this.ready = true;
    },
    onDragExit(evt: DragEvent): void {
      this.getTargetedBox(evt.target as HTMLElement).style.border = 'none';
    },
    getTargetedBox(target: HTMLElement): HTMLElement {
      const id = `box-${this.getTargetItemId(target)}`;
      const element = document.getElementById(id);
      if (element === null) {
        throw new Error('Targeted box is undefined');
      }
      return element;
    },
    getTargetItemId(target: HTMLElement): string | undefined {
      const parentElement = target.parentElement;
      if (parentElement !== null) {
        if (
          (parentElement?.id !== undefined) &&
          (parentElement?.id.indexOf('box-') !== -1)
        ) {
          return parentElement.id.split('-')[1];
        } else {
          return this.getTargetItemId(parentElement);
        }
      }
    }
  },
  created() {
    this.fetchAbilities();
  },
});
</script>
