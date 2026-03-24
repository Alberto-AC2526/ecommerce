<template>
  <div class="ui secondary menu">
    <div class="ui container">
      <div class="left menu">
        <router-link class="item" to="/">
          <img
            class="ui small image"
            src="../assets/logo.png"
            alt="Ecommerce"
          />
        </router-link>

        <template v-if="categories">
          <router-link
            v-for="category in categories"
            :key="category.id"
            class="item"
            :to="'/' + (category.attributes?.slug || category.slug)"
          >
            {{ category.attributes?.title || category.title }}
          </router-link>
        </template>
      </div>

      <div class="right menu">
        <router-link class="item" to="/login" v-if="!token">
          Iniciar sesión
        </router-link>
        <template v-if="token">
          <router-link class="item" to="/orders">Pedidos</router-link>
          <span class="ui item cart" @click="openCart">
            <i class="shopping cart icon"></i>
          </span>
          <span class="ui item logout" @click="logout">
            <i class="sign-out icon"></i>
          </span>
        </template>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted } from "vue";
import { useStore } from "vuex";
import { getTokenApi, deleteTokenApi } from "../api/token";
import { getCategoriesApi } from "../api/category";

// Inicializar store
const store = useStore();

const categories = ref([]);
const token = ref(null);

onMounted(async () => {
  token.value = getTokenApi();

  try {
    const response = await getCategoriesApi();
    categories.value = response.data || response;
  } catch (error) {
    console.error("Error cargando categorías:", error);
  }
});

const logout = () => {
  deleteTokenApi();
  location.replace("/");
};

const openCart = () => {
  store.commit("setShowCart", true);
};
</script>

<style lang="scss" scoped>
.ui.menu.secondary {
  background-color: #16203b;

  .item {
    color: #fff;
    &:hover {
      color: #1fa1f1;
    }
  }

  .menu.left {
    width: 50%;
    .ui.image {
      width: 40px;
    }
  }

  .menu.right {
    width: 50%;
    justify-content: flex-end;

    .logout,
    .cart {
      &:hover {
        cursor: pointer;
      }
    }
  }
}
</style>
