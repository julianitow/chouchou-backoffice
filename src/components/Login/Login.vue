<template>
  <div class="container">
    <div class="form">
      <img src="/logo.svg" alt="Logo" class="logo" />
      <a>LOGIN</a><br>
      <div v-if="authError !== ''" class="error-message">
        {{ authError }}
      </div>
      <form @submit.prevent="submit">
        <input placeholder="username" v-model="username" /><br>
        <input placeholder="password" v-model="password" type="password" @submit="submit" /><br>
        <button @click="submit">se connecter</button>
      </form>
    </div>
  </div>
</template>

<style scoped>
/* Conteneur principal de la page */
.container {
  display: flex;
  justify-content: center;
  /* Centrer horizontalement */
  align-items: center;
  /* Centrer verticalement */
  height: 100vh;
  /* Prend toute la hauteur de la fenêtre */
  background-color: #f5f5f5;
  /* Couleur de fond optionnelle */
}

.error-message {
  color: red;
  font-size: 0.9em;
  margin-bottom: 15px;
  text-align: center;
  background-color: #ffe6e6;
  padding: 10px;
  border: 1px solid #ffcccc;
  border-radius: 4px;
}

/* Conteneur du formulaire */
.form {
  width: 30vw;
  /* Largeur du formulaire */
  background-color: white;
  /* Fond blanc pour le formulaire */
  padding: 20px;
  /* Ajout d'un padding interne */
  border-radius: 8px;
  /* Coins arrondis */
  box-shadow: 0px 4px 10px rgba(0, 0, 0, 0.1);
  /* Ombre pour l'esthétique */
  text-align: center;
  /* Centrer les éléments à l'intérieur */
}

/* Image du logo */
.logo {
  width: 50%;
  /* Taille relative du logo */
  margin-bottom: 15px;
  /* Espacement sous le logo */
  display: block;
  margin-left: auto;
  margin-right: auto;
}

/* Bouton */
button {
  margin-top: 10px;
  padding: 10px 20px;
  background-color: #007bff;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

/* Bouton au survol */
button:hover {
  background-color: #0056b3;
}

/* Champs d'entrée */
input {
  width: 80%;
  /* Largeur des champs */
  padding: 10px;
  margin-bottom: 10px;
  border: 1px solid #ccc;
  border-radius: 4px;
}

a {
  font-size: 1.2em;
  font-weight: bold;
  margin-bottom: 20px;
  display: block;
}

@media (max-width: 768px) {
  .form {
    width: 100%;
  }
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
      authError: '',
    }
  },
  mounted() {
    document.addEventListener('keypress', (ev) => {
      if (ev.key === 'Enter') {
        this.submit(ev);
      }
    })
  },
  methods: {
    async submit(event: Event): Promise<void> {
      event.preventDefault();
      if (this.username === '' || this.password === '') {
        this.authError = 'Veuillez saisir tous les champs';
        return;
      }
      try {
        const token = await _UserService.login(this.username, this.password);
        if (token) {
          localStorage.setItem('token', token);
          window.location.reload();
        } else {
          this.authError = 'Identifiants invalides';
        }
      } catch (err) {
        throw err;
      }
    }
  }
});
</script>