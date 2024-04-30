<template>
    <div>
        <div v-if="!creatorMode">
            <a class="button is-primary" @click="switchToCreatorMode">
                <strong>Nouvel article</strong>
            </a>
            <ArticleSelector @article-selected="editArticle" v-if="!creatorMode"/>
        </div>
        <ArticleEditor :ref="(e) => {editor = e}" :article-to-edit="articleToEdit" v-if="creatorMode" />
    </div>
</template>

<script lang="ts">
import ArticleSelector from './ArticleSelector.vue';
import ArticleEditor from './ArticleEditor.vue';

import { defineComponent, ref } from 'vue';
import type { IArticle } from '@/interfaces/IArticle';

let editor = ref();

export default defineComponent({
    emits: ['articleSelected', 'creatorModeEnabled'],
    created() {
        window.addEventListener('beforeunload', this.preventRefresh);
    },
    components: {
        ArticleSelector,
        ArticleEditor,
    },
    data() {
        return {
            creatorMode: false,
            articleToEdit: {},
        }
    },
    setup() {
        return {
            editor
        }
    },
    methods: {
        async save() {
            if (!editor.value) return;
            await (editor.value as any).save();
            if (this.articleToEdit) this.articleToEdit = {};
            this.creatorMode = false;
        },
        preventRefresh(event: Event) {
            if (this.creatorMode) {
                event.preventDefault();
            }
        },
        editArticle(article: IArticle) {
            this.articleToEdit = article;
            this.switchToCreatorMode();
        },
        switchToCreatorMode() {
            this.creatorMode = true;
            this.$emit('creatorModeEnabled', true);
        }
    }
});
</script>