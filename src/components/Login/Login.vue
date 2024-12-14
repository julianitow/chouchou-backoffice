<template>
    <div class="form">
        <a> LOGIN </a><br>
        <form>
            <input placeholder="username" v-model="username"/><br>
            <input placeholder="password" v-model="password" type="password" @submit="submit"><br>
            <button @click="submit">se connecter</button>
        </form>
    </div>
</template>

<style scoped>
    button {
        margin-left: 10vw;
    }
    .form {
        place-content: center;
        margin-top: 30vh;
        margin-left: 35vw;
        width: 30vw;
        background-color: white !important;
        height: 200px;
        display: block;
    }

    input, a {
        margin-left: 30%;
    }
</style>
<script lang="ts">
import { _UserService } from '../../services';
import { defineComponent } from 'vue';

export default defineComponent({
    data() {
        return {
            username: "",
            password: "",
        }
    },
    methods: {
        async submit(event: Event): Promise<void> {
            event.preventDefault();
            const user = await _UserService.login(this.username, this.password);
            console.log(user);
        }
    }
});
</script>