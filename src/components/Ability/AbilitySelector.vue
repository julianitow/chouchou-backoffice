<template>
  <div class="grid" v-if="ready">
    <div class="box" v-for="a in abilities" :key="a.id" @click="$emit('abilitySelected', a)">
      <div class="image">
        <img :src="a.imageBlob as string" alt="Illustration" />
      </div>
      <p class="title is-5">{{ a.name }}</p>
      <p class="subtitle">{{ a.updatedAt?.toString() }}</p>
      <button class="delete-button" @click.stop="openDeleteModal(a)">
        <span class="trash-icon"></span>
        Delete
      </button>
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

.box:hover {
  cursor: pointer;
  box-shadow: 0 4px 8px rgba(0, 0, 0, 0.2);
  transform: translateY(-4px);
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
  },
  created() {
    this.fetchAbilities();
  },
});
</script>
