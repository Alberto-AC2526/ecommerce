<template>
  <div class="ui card product">
    <div class="image">
      <img
        v-if="
          product?.attributes?.image?.data?.attributes?.url ||
          product?.image?.url
        "
        :src="`${API_URL}${
          product?.attributes?.image?.data?.attributes?.url ||
          product?.image?.url
        }`"
        :alt="product?.attributes?.name || product?.name"
      />
    </div>
    <div class="content">
      <div class="header">{{ product?.attributes?.name || product?.name }}</div>
      <div class="description">
        {{ product?.attributes?.price || product?.price }} €
      </div>
    </div>

    <div
      class="ui bottom attached button primary"
      @click="addProduct(product.documentId || product.id)"
    >
      <i class="cart icon"></i>
      Comprar
    </div>
  </div>
</template>

<script setup>
import { useStore } from "vuex"; // 1. Importamos Vuex
import { API_URL } from "../utils/constants";
import { addProductCartApi } from "../api/cart";

const store = useStore(); // 2. Inicializamos el store

const props = defineProps({
  product: {
    type: Object,
    required: true,
  },
});

const addProduct = (id) => {
  if (!id) return;

  // Guardamos en LocalStorage
  addProductCartApi(id);

  // 3. ¡Le decimos a Vuex que abra el carrito automáticamente!
  store.commit("setShowCart", true);
};
</script>

<style lang="scss" scoped>
/* Tus estilos actuales se mantienen igual... */
.ui.card.product {
  width: 100%;
  transition: transform 0.2s ease;

  &:hover {
    transform: translateY(-5px);
    box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  }

  .image {
    height: 200px;
    overflow: hidden;
    display: flex;
    align-items: center;
    justify-content: center;
    background-color: #f7f7f7;

    img {
      max-height: 100%;
      width: auto;
      object-fit: contain;
    }
  }
}
</style>
