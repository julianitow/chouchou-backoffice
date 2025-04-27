<script setup lang="ts">
import Login from './components/Login/Login.vue';
import ArticleView from './components/Article/ArticleView.vue';
import AbilityView from './components/Ability/AbilityView.vue';
import NavBar from './components/Navbar/Navigation-bar.vue';
import Home from './components/Home/Home-view.vue';
import PresentationView from './components/Presentation/PresentationView.vue';

</script>

<template>
  <div v-if="!isValidToken()">
    <Login />
  </div>
  <div v-else>
    <header class="header">
      <NavBar @switch-activity="switchActivity"></NavBar>
    </header>
    <main>
      <Home v-if="currentActivity === Activity.HOME"></Home>
      <ArticleView ref="articleView" @creator-mode-enabled="creatorModeHandler"
        v-show="currentActivity === Activity.ARTICLE" />
      <AbilityView ref="abilityView" @creator-mode-enabled="creatorModeHandler"
        v-show="currentActivity === Activity.ABILITY" />
      <PresentationView ref="presentationView" @creator-mode-enabled="creatorModeHandler"
        v-show="currentActivity === Activity.PRESENTATION" />        
    </main>

    <div class="modal" :class="showModal ? 'is-active' : undefined">
      <div class="modal-background"></div>
      <div class="modal-card">
        <header class="modal-card-head">
          <p class="modal-card-title">Attention</p>
          <button class="delete" aria-label="close" @click="showModal = false"></button>
        </header>
        <section class="modal-card-body">
          Des modifications sont en cours, êtes-vous sûr de vouloir quitter le mode édition ?
        </section>
        <footer class="modal-card-foot">
          <div class="buttons">
            <button class="button is-success" @click="saveChangesAction">Save changes</button>
            <button class="button" @click="showModal = false">Cancel</button>
          </div>
        </footer>
      </div>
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
import { defineComponent, ref } from 'vue';
import { Activity } from './enums';

const articleView = ref(null);
const abilityView = ref(null);
const presentationView = ref(null);

export default defineComponent({
  emits: ['saveWarning'],
  data() {
    /**
     * NOT SURE ABOUT THIS IDEA BUT WE'LL GIVE IT A SHOT
     */
    const actionsStack: { function: Function, args: any[] }[] = [];
    let token = null;
    if (localStorage.getItem('token')) {
      token = localStorage.getItem('token');
    }
    return {
      currentActivity: Activity.HOME,
      creatorMode: false,
      showModal: false,
      actionsStack,
      token,
    }
  },
  methods: {
    isValidToken(): boolean {
      if (localStorage.getItem('token')) {
        return true;
      }
      return false;
    },
    async saveChangesAction() {
      switch (this.currentActivity) {
        case Activity.ARTICLE: {
          if (articleView.value) {
            if (!await (articleView.value as any).save()) return;
            this.showModal = false;
            this.creatorMode = false;
            const awaitedAction = this.actionsStack.pop();
            awaitedAction?.function(...awaitedAction.args);
          }
        }
        case Activity.ABILITY: {
          if (abilityView.value) {
            if (!await (abilityView.value as any).save()) return;
            this.showModal = false;
            this.creatorMode = false;
            const awaitedAction = this.actionsStack.pop();
            awaitedAction?.function(...awaitedAction.args);
          }
        }
        case Activity.PRESENTATION: {
          if (presentationView.value) {
            if (!await (presentationView.value as any).save()) return;
            this.showModal = false;
            this.creatorMode = false;
            const awaitedAction = this.actionsStack.pop();
            awaitedAction?.function(...awaitedAction.args);
          }
        }
      }
    },
    switchActivity(activity: Activity): void {
      if (this.creatorMode) {
        if (articleView.value) {
          if ((articleView.value as any).editing()) {
            this.actionsStack.push({ function: this.switchActivity, args: [activity] });
            this.showModal = true;
            return;
          }
        } else if (abilityView.value) {
          if ((abilityView.value as any).editing()) {
            this.actionsStack.push({ function: this.switchActivity, args: [activity] });
            this.showModal = true;
            return;
          }
        } else if (presentationView.value) {
          if ((presentationView.value as any).editing()) {
            this.actionsStack.push({ function: this.switchActivity, args: [activity] });
            this.showModal = true;
            return;
          }
        }
      }
      this.currentActivity = activity;
    },
    creatorModeHandler(enabled: boolean): void {
      this.creatorMode = enabled;
    }
  }
});
</script>
