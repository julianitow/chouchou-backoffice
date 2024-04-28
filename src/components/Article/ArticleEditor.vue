<template>
    <div class="view-name">
        <h1>Ajouter un article</h1>
    </div>
    <div class="modal" :class="showPreview ? 'is-active' : undefined">
        <div class="modal-background"></div>
        <div class="modal-card">
        <header class="modal-card-head">
            <p class="modal-card-title">Preview du contenu de l'article</p>
            <button class="delete" aria-label="close"></button>
        </header>
        <section class="modal-card-body" v-html="article.content">
            
        </section>
        <footer class="modal-card-foot">
            <div class="buttons">
                <button class="button is-success">Save changes</button>
                <button class="button" @click="showPreview = false">Cancel</button>
            </div>
        </footer>
        </div>
    </div>
    <div class="form">
        <label for="title">Titre</label>
        <input id="title" class="input form-elem" v-model="article.title" placeholder="Titre de l'article">
        <label for="keywords">Mots-clefs</label>
        <input id="keywords" class="input form-elem" v-model="article.title" placeholder="Sous la forme: penal,droit... j'y connais rien.">
        <QuillEditor v-model:content="article.content" content-type="html" theme="snow" toolbar="full"/>
        <div class="buttons">
            <button class="button form-elem" @click="showPreview = true">Show preview</button>
            <button class="button is-primary form-elem" @click="save">Save</button>
        </div>
    </div>
</template>
<style scoped>
    .view-name {
        margin-bottom: 20px;
    }
    .form-elem {
        margin: 10px;
    }
</style>
<script lang="ts">
import type { IArticle } from '@/interfaces/IArticle';
import { defineComponent, ref } from 'vue';
import { QuillEditor } from '@vueup/vue-quill'
import '@vueup/vue-quill/dist/vue-quill.snow.css';

export default defineComponent({
    components: {
        QuillEditor,
    },
    data() {
        let article: IArticle = {
            title: '',
            keywords: [],
            author: 'DEFAULT',
            content: ''
        };
        return {
            article,
            showPreview: false,
        }
    },
    methods: {
        save(): void {
            console.log(this.article);
        },
    }
})
</script>