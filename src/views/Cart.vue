<template>
  <BasicLayout>
    <div class="ui container">
      <h1>Resumen de tu pedido</h1>

      <table class="ui celled table" v-if="products && products.length > 0">
        <thead>
          <tr>
            <th>Producto</th>
            <th>Cantidad</th>
            <th>Precio Unitario</th>
            <th>Total</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="product in products" :key="product.idToUse">
            <td>{{ product.name || product.attributes?.name }}</td>
            <td>{{ product.quantity }}</td>
            <td>{{ product.price || product.attributes?.price }} €</td>
            <td>
              {{
                (
                  (product.price || product.attributes?.price) *
                  product.quantity
                ).toFixed(2)
              }}
              €
            </td>
          </tr>
        </tbody>
        <tfoot class="full-width">
          <tr>
            <th colspan="3" class="right aligned">
              <strong>Total a pagar:</strong>
            </th>
            <th>
              <strong>{{ cartTotal.toFixed(2) }} €</strong>
            </th>
          </tr>
        </tfoot>
      </table>

      <div class="action-buttons" v-if="products && products.length > 0">
        <button
          class="ui button primary large"
          @click="createOrder"
          :class="{ loading: isLoading }"
        >
          Pagar y Generar Pedido
        </button>
      </div>

      <div v-else class="ui message info">
        <p>No hay productos en tu carrito para procesar.</p>
      </div>
    </div>
  </BasicLayout>
</template>

<script setup>
import { getMeApi } from "../api/user";
import { ref, onMounted, computed } from "vue";
import { useRouter } from "vue-router";
import BasicLayout from "../layouts/BasicLayout.vue";
import { getProductsCartApi } from "../api/cart";
import { createOrderApi } from "../api/order";

const router = useRouter();
const products = ref([]);
const isLoading = ref(false);

onMounted(async () => {
  const response = await getProductsCartApi();
  // Agrupamos los productos igual que hicimos en CartBody.vue
  if (response) {
    const result = [];
    response.forEach((prod) => {
      const idToUse = prod.documentId || prod.id;
      const found = result.find((p) => p.idToUse === idToUse);
      if (found) {
        found.quantity++;
      } else {
        result.push({ ...prod, idToUse, quantity: 1 });
      }
    });
    products.value = result;
  }
});

const cartTotal = computed(() => {
  return products.value.reduce((total, prod) => {
    const price = prod.price || prod.attributes?.price || 0;
    return total + price * prod.quantity;
  }, 0);
});

const createOrder = async () => {
  isLoading.value = true;

  // 1. OBTENEMOS TU ID DE USUARIO
  const user = await getMeApi();

  if (!user) {
    alert("Tu sesión ha caducado. Vuelve a iniciar sesión.");
    isLoading.value = false;
    return;
  }

  // 2. Preparamos los datos
  const orderData = {
    totalPayment: cartTotal.value,
    products: products.value,
    // ¡AQUÍ ESTÁ LA CLAVE! El nombre exacto del schema.json
    users_permissions_user: user.documentId || user.id,
  };

  // 3. Enviamos el pedido a Strapi
  const response = await createOrderApi(orderData);

  if (response) {
    localStorage.removeItem("cart");
    router.push("/orders");
  } else {
    alert("Hubo un error al procesar el pedido.");
  }

  isLoading.value = false;
};
</script>

<style lang="scss" scoped>
.ui.container {
  margin-top: 40px;
}
.action-buttons {
  margin-top: 20px;
  text-align: right;
}
</style>
