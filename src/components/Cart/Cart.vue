<template>
  <div class="cart-dimmer" :class="{ open: showCart }" @click="closeCart" />
  <div class="cart" :class="{ open: showCart }">
    <div>
      <CartHeader :closeCart="closeCart" />
      <CartBody
        :products="products"
        @reloadCart="getProductsCart"
        @closeCart="closeCart"
      />
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watchEffect } from "vue";
import { useStore } from "vuex";
import CartHeader from "./CartHeader.vue";
import CartBody from "./CartBody.vue"; // AÑADIDO .vue por seguridad
import { getProductsCartApi } from "../../api/cart";

const store = useStore();

const showCart = computed(() => store.state.showCart);
// Usamos const en lugar de let para ref()
const products = ref(null);

const getProductsCart = async () => {
  const response = await getProductsCartApi();
  products.value = response;
};

watchEffect(() => {
  // OPTIMIZACIÓN: Solo hacemos la petición a la API si el carrito se ABRE.
  // Así evitamos que haga llamadas ocultas cuando se cierra.
  if (showCart.value) {
    getProductsCart();
  }
});

const closeCart = () => {
  store.commit("setShowCart", false);
};
</script>

<style lang="scss" scoped>
.cart-dimmer {
  opacity: 0;
  transition: opacity 0.5s ease;
  pointer-events: none;

  &.open {
    position: fixed;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
    background-color: #000;
    opacity: 0.7;
    pointer-events: auto;
  }
}
.cart {
  position: fixed;
  right: 0;
  top: 0;
  width: 400px;
  height: 100vh;
  background-color: #fff;
  box-shadow: 0px 0px 260px 5px rgba(0, 0, 0, 0.75);
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  transition: transform 0.9s ease;
  transform: translateX(150%);
  z-index: 100;

  &.open {
    transform: translateX(0);
  }
}
</style>
