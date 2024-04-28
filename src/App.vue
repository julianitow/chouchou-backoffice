<script setup lang="ts">
import ArticleSelector from './components/Article/ArticleSelector.vue';
import ArticleEditor from './components/Article/ArticleEditor.vue';
import NavBar from './components/Navbar/Navigation-bar.vue';
import Home from './components/Home/Home-view.vue';

</script>

<template>
  <header class="header">
    <NavBar @switch-activity="switchActivity"></NavBar>
  </header>
  <main>
    <Home v-if="currentActivity === Activity.HOME"></Home>
    <ArticleSelector v-if="currentActivity === Activity.ARTICLE"/>
  </main>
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
    }
  },
  methods: {
    switchActivity(activity: Activity): void {
      this.currentActivity = activity;
    }
  }
});
</script>
