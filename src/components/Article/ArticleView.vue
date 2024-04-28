<template>
    <div class="modal">
        <div class="modal-background"></div>
        <div class="modal-content">
            <!-- Any other Bulma elements you want -->
        </div>
        <button class="modal-close is-large" aria-label="close"></button>
    </div>
    <div>
        <div v-if="!creatorMode">
            <a class="button is-primary" @click="switchToCreatorMode">
                <strong>Nouvel article</strong>
            </a>
            <ArticleSelector @article-selected="editArticle" v-if="!creatorMode"/>
        </div>
        <ArticleEditor :article-to-edit="articleToEdit" v-if="creatorMode" />
    </div>
</template>

<script lang="ts">
import ArticleSelector from './ArticleSelector.vue';
import ArticleEditor from './ArticleEditor.vue';

import { defineComponent } from 'vue';
import type { IArticle } from '@/interfaces/IArticle';

export default defineComponent({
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
    methods: {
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