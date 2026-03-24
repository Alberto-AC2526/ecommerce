<template>
  <BasicLayout>
    <div class="register">
      <h2>Registro usuario</h2>
      <form class="ui form" @submit.prevent="register">
        <div class="field">
          <input
            type="text"
            placeholder="Nombre de usuario"
            v-model="formData.username"
            :class="{ error: formError.username }"
          />
        </div>
        <div class="field">
          <input
            type="text"
            placeholder="Correo electronico"
            v-model="formData.email"
            :class="{ error: formError.email }"
          />
        </div>
        <div class="field">
          <input
            type="password"
            placeholder="contraseña"
            v-model="formData.password"
            :class="{ error: formError.password }"
          />
        </div>

        <button
          type="submit"
          class="ui button fluid primary"
          :class="{ loading }"
        >
          Crear usuario
        </button>
      </form>

      <router-link to="/login"> Iniciar sesión </router-link>
    </div>
  </BasicLayout>
</template>

<script>
import { ref, onMounted } from "vue";
import { useRouter } from "vue-router";
import * as Yup from "yup";
import BasicLayout from "../layouts/BasicLayout";
import { registerApi } from "../api/user";
import { getTokenApi } from "../api/token";

export default {
  name: "Register",
  components: {
    BasicLayout,
  },
  setup() {
    let formData = ref({});
    let formError = ref({});
    let loading = ref(false);
    const router = useRouter();
    const token = getTokenApi();

    onMounted(() => {
      if (token) router.push("/");
    });

    const schemaForm = Yup.object({
      username: Yup.string().required(true),
      email: Yup.string().email(true).required(true),
      password: Yup.string().required(true),
    });

    const register = async () => {
      formError.value = {}; // Limpia errores de validación previos
      loading.value = true; // Inicia animación de carga

      try {
        // Validar el formulario con Yup
        await schemaForm.validate(formData.value, { abortEarly: false });

        // Llamada a la API
        const response = await registerApi(formData.value);

        if (!response) {
          // Si la API devuelve null o error
          console.error(
            "Error al registrar: La API no respondió correctamente",
          );
        } else {
          // REGISTRO EXITOSO
          console.log("Registro exitoso:", response);

          // Redirigir al login
          router.push("/login");
        }
      } catch (error) {
        if (error.inner) {
          const errors = {};
          error.inner.forEach((err) => {
            errors[err.path] = err.message;
          });
          formError.value = errors;
        } else {
          console.error("Error inesperado:", error);
        }
      } finally {
        loading.value = false;
      }
    };

    return {
      formData,
      register,
      formError,
      loading,
    };
  },
};
</script>

<style lang="scss" scoped>
.register {
  text-align: center;
  h2 {
    margin: 50px 0 30px 0;
  }

  .ui.form {
    max-width: 300px !important;
    margin: 0 auto;
    margin-bottom: 10px;

    input.error {
      border-color: #faa;
      background-color: #ffeded;
    }
  }
}
</style>
