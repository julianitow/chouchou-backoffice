<template>
    <div class="grid">
        <div class="cell" v-for="a in articles" :key="a.id">
            <div class="box">
                    <p class="title is-5">{{ a.title }}</p>
                    <p class="subtitle"> {{ a.author }}</p>
                </div>
        </div>
    </div>
    <!--<div class="element">
        <div class="grid" style="width: 100%;">
            <div class="cell" v-for="a in articles" :key="a.id">
                {{  a.title }}
            </div>
        </div>--><!-- columns-->
        <!--<div class="columns">
            <div class="column is-narrow" v-for="(a, index) in articles" :key="a.id">
                <div class="box" v-if="index%2 === 1">
                    <p class="title is-5">{{ a.title }}</p>
                    <p class="subtitle"> {{ a.author }}</p>
                </div>
            </div>
        </div>--><!-- columns -->
    <!--</div>-->
</template>
<style lang="css" scoped>
    .article {
        margin: 10px;
    }
    .element {
        margin: 10px;
    }
</style>
<script lang="ts">
import { defineComponent, ref } from 'vue';
import { _ArticleService } from '@/services';
import { type IArticle } from '@/interfaces/IArticle';

export default defineComponent({
    data() {
        return {
            articles: ref<IArticle[]>([]),
        }
    },
    methods: {
        async fetchArticles(): Promise<void> {
            this.articles = await _ArticleService.fetchAll();
        }
    },
    created() {
        console.log(import.meta.env.VITE_API_URL)
        this.fetchArticles();
    },
});
</script>