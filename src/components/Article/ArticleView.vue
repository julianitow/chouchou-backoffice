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
            <ArticleSelector v-if="!creatorMode"/>
        </div>
        <ArticleEditor v-if="creatorMode" />
    </div>
</template>

<script lang="ts">
import ArticleSelector from './ArticleSelector.vue';
import ArticleEditor from './ArticleEditor.vue';

import { defineComponent, ref } from 'vue';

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
        }
    },
    methods: {
        preventRefresh(event: Event) {
            if (this.creatorMode) {
                event.preventDefault();
            }
        },
        switchToCreatorMode() {
            console.log('SWITCH TO CREATOR MODE')
            this.creatorMode = true;
            this.$emit('creatorModeEnabled', true);
        }
    }
});
</script>