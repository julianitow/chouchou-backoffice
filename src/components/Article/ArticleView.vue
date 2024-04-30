<template>
    <div>
        <div v-if="!creatorMode">
            <div class="buttons">
                <a class="button is-primary" @click="switchToCreatorMode(true)">
                <strong>Nouvel article</strong>
            </a>
            </div>
            <ArticleSelector @article-selected="editArticle" v-if="!creatorMode"/>
        </div>
        <ArticleEditor @closed="switchToCreatorMode(false)" :ref="(e) => {editor = e}" :article-to-edit="articleToEdit" v-if="creatorMode" />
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
        async save(): Promise<boolean> {
            if (!editor.value) return false; // TODO Hmmm not sure about that.
            if (!await (editor.value as any).save()) return false;
            if (this.articleToEdit) this.articleToEdit = {};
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
        editArticle(article: IArticle) {
            this.articleToEdit = article;
            this.switchToCreatorMode();
        },
        switchToCreatorMode(enabled: boolean = true) {
            this.creatorMode = enabled;
            this.$emit('creatorModeEnabled', enabled);
        }
    }
});
</script>