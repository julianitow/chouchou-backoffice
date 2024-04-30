<template>
    <div class="grid">
        <div class="cell" v-for="a in articles" :key="a.id">
            <div class="box" @click="$emit('articleSelected', a)">
                    <p class="title is-5">{{ a.title }}</p>
                    <p class="subtitle"> {{ a.author }}</p>
                </div>
        </div>
    </div>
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
    emits: ['articleSelected'],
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
        this.fetchArticles();
    },
});
</script>