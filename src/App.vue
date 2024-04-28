<script setup lang="ts">
import ArticleView from './components/Article/ArticleView.vue';
import NavBar from './components/Navbar/Navigation-bar.vue';
import Home from './components/Home/Home-view.vue';

</script>

<template>
  <header class="header">
    <NavBar @switch-activity="switchActivity"></NavBar>
  </header>
  <main>
    <Home v-if="currentActivity === Activity.HOME"></Home>
    <ArticleView @creator-mode-enabled="creatorModeHandler" v-if="currentActivity === Activity.ARTICLE"/>
  </main>

  <div class="modal" :class="showModal ? 'is-active' : undefined">
    <div class="modal-background"></div>
    <div class="modal-card">
      <header class="modal-card-head">
        <p class="modal-card-title">Attention</p>
        <button class="delete" aria-label="close"></button>
      </header>
      <section class="modal-card-body">
        Des modifications sont en cours, êtes-vous sûr de vouloir quitter le mode édition ? 
      </section>
      <footer class="modal-card-foot">
        <div class="buttons">
          <button class="button is-success">Save changes</button>
          <button class="button" @click="showModal = false">Cancel</button>
        </div>
      </footer>
    </div>
  </div>
</template>

<style scoped>
.header {
  top: 0;
}

main {
  margin-top: 5vh;
}
</style>
<script lang="ts">
import { defineComponent } from 'vue';
import { Activity } from './enums';

export default defineComponent({
  data() {
    return {
      currentActivity: Activity.HOME,
      creatorMode: false,
      showModal: false,
    }
  },
  methods: {
    switchActivity(activity: Activity): void {
      if (this.creatorMode) {
        this.showModal = true;
        return;
      }
      this.currentActivity = activity;
    },
    creatorModeHandler(enabled: boolean): void {
      this.creatorMode = enabled;
    }
  }
});
</script>
