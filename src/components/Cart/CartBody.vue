<template>
  <div class="cart-body" v-if="products && products.length > 0">
    <div
      class="product"
      v-for="product in groupedProducts"
      :key="product.idToUse"
    >
      <img
        v-if="product?.image?.url"
        class="ui image fluid"
        :src="`${API_URL}${product.image.url}`"
        :alt="product?.name"
      />

      <div class="info">
        <p class="name">{{ product?.name || product?.attributes?.name }}</p>
        <p class="price">
          {{ product?.price || product?.attributes?.price }} €
        </p>

        <div class="quantity-controls">
          <button
            class="ui button mini"
            @click="decreaseProduct(product.idToUse)"
          >
            -
          </button>
          <span class="quantity">{{ product.quantity }}</span>
          <button
            class="ui button mini"
            @click="increaseProduct(product.idToUse)"
          >
            +
          </button>
        </div>
      </div>

      <i
        class="close icon delete-btn"
        @click="deleteProduct(product.idToUse)"
      ></i>
    </div>

    <div class="cart-total">
      <h3>Total: {{ cartTotal.toFixed(2) }} €</h3>
    </div>

    <button class="ui button primary fluid" @click="goToCheckout">
      Ir al resumen del pedido
    </button>
  </div>

  <div v-else class="empty-cart">
    <p>Tu carrito está vacío.</p>
  </div>
</template>

<script setup>
import { computed } from "vue";
import { useRouter } from "vue-router";
import { API_URL } from "../../utils/constants";
import {
  addProductCartApi,
  decreaseProductCartApi,
  deleteProductCartApi,
} from "../../api/cart";

const props = defineProps({
  products: {
    type: Array,
    default: () => [],
  },
});

// Definimos los eventos para avisar al padre (Cart.vue) de que recargue los datos
const emit = defineEmits(["reloadCart", "closeCart"]);
const router = useRouter();

// 1. AGRUPAR PRODUCTOS (Para no repetir líneas si compramos 2 iguales)
const groupedProducts = computed(() => {
  const result = [];
  props.products.forEach((prod) => {
    // Detectamos si es v4 o v5
    const idToUse = prod.documentId || prod.id;

    // Buscamos si ya lo hemos metido en la lista final
    const found = result.find((p) => p.idToUse === idToUse);

    if (found) {
      found.quantity++; // Si existe, sumamos 1 a la cantidad
    } else {
      // Si no existe, lo metemos con cantidad 1
      result.push({ ...prod, idToUse, quantity: 1 });
    }
  });
  return result;
});

// 2. CALCULAR EL TOTAL
const cartTotal = computed(() => {
  return props.products.reduce((total, prod) => {
    const price = prod.price || prod.attributes?.price || 0;
    return total + price;
  }, 0);
});

// 3. FUNCIONES DE LOS BOTONES
const increaseProduct = (id) => {
  addProductCartApi(id);
  emit("reloadCart"); // Avisamos a Cart.vue para que vuelva a hacer el fetch
};

const decreaseProduct = (id) => {
  decreaseProductCartApi(id);
  emit("reloadCart");
};

const deleteProduct = (id) => {
  deleteProductCartApi(id);
  emit("reloadCart");
};

const goToCheckout = () => {
  emit("closeCart");
  router.push("/cart"); // Te llevará a la página de resumen (la crearemos luego)
};
</script>

<style lang="scss" scoped>
.cart-body {
  padding: 20px;
  overflow-y: auto;
  height: calc(100vh - 70px); // Ajusta según el alto de tu CartHeader

  .product {
    display: flex;
    align-items: center;
    position: relative;
    margin-bottom: 20px;
    border-bottom: 1px solid #eee;
    padding-bottom: 15px;

    .ui.image {
      width: 80px;
      height: 80px;
      object-fit: contain;
      margin-right: 15px;
    }

    .info {
      flex: 1;
      .name {
        margin: 0;
        font-weight: bold;
        font-size: 1.1em;
      }
      .price {
        margin: 5px 0 10px 0;
        color: #1fa1f1;
        font-weight: bold;
      }
      .quantity-controls {
        display: flex;
        align-items: center;
        gap: 10px;

        .quantity {
          font-weight: bold;
          font-size: 1.2em;
        }
      }
    }

    .delete-btn {
      position: absolute;
      top: 0;
      right: 0;
      cursor: pointer;
      color: #ccc;
      transition: color 0.3s ease;

      &:hover {
        color: red;
      }
    }
  }

  .cart-total {
    margin-top: 30px;
    margin-bottom: 20px;
    text-align: right;
    h3 {
      font-size: 1.5em;
      color: #16203b;
    }
  }
}

.empty-cart {
  text-align: center;
  padding: 40px 20px;
  color: #666;
}
</style>
