<template>
    <nav class="navbar" role="navigation" aria-label="main navigation">
        <div class="navbar-brand">
            <a class="navbar-item" href="#">
                <img src="/logo.svg">

            </a>

            <a @click="activateMobileMenu" role="button" class="navbar-burger" aria-label="menu" aria-expanded="true"
                data-target="mainNavbar">
                <span aria-hidden="true" disabled></span>
                <span aria-hidden="true"></span>
                <span aria-hidden="true"></span>
                <span aria-hidden="true"></span>
            </a>
        </div>

        <div id="mainNavbar" class="navbar-menu">
            <div class="navbar-start">
                <a class="navbar-item" @click="switchToActivity(ActivityEnum.HOME)">
                    Accueil
                </a>

                <a class="navbar-item" @click="switchToActivity(ActivityEnum.PRESENTATION)">
                    Présentation
                </a>

                <a class="navbar-item" @click="switchToActivity(ActivityEnum.ABILITY)">
                    Compétences
                </a>

                <a class="navbar-item" @click="switchToActivity(ActivityEnum.ARTICLE)">
                    Articles
                </a>

                <!--<div class="navbar-item has-dropdown is-hoverable">
                    <a class="navbar-link">
                        Plus
                    </a>

                    <div class="navbar-dropdown">
                        <a class="navbar-item">
                            Editer la présentation
                        </a>
                        <a class="navbar-item is-selected">
                            Editer "Le cabinet"
                        </a>
                        <hr class="navbar-divider">
                        <a class="navbar-item">
                            TEMPORAIRE
                        </a>
                    </div>
                </div>-->
            </div>

            <div class="navbar-end">
                <div class="navbar-item">
                    <div class="buttons">
                        <a class="button is-danger" @click="logout">
                            <strong>Se déconnecter</strong>
                        </a>
                    </div>
                </div>
            </div>
        </div>
    </nav>
</template>
<script lang="ts">
import { Activity } from '@/enums';
import { defineComponent } from 'vue';

export default defineComponent({
    data() {
        return {
            ActivityEnum: Activity,
        }
    },
    mounted() {

    },
    methods: {
        logout(): void {
            localStorage.removeItem('token');
            window.location.reload();
        },
        switchToActivity(activity: Activity): void {
            this.$emit('switchActivity', activity);
            this.activateMobileMenu();
        },
        activateMobileMenu(): void {
            const src = document.getElementsByClassName('navbar-menu')[0];
            if (!src) return;
            src.classList.contains('is-active') ? src.classList.remove('is-active') : src.classList.add('is-active');
        }
    },
    created() {
    },
});
</script>