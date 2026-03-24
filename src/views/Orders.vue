<template>
  <BasicLayout>
    <div class="ui container">
      <h1>Mis Pedidos</h1>

      <div v-if="isLoading" class="ui active centered inline loader"></div>

      <div v-else-if="orders && orders.length > 0">
        <div
          class="ui segments order-card"
          v-for="order in orders"
          :key="order.documentId || order.id"
        >
          <div class="ui segment header-order">
            <h3>Pedido #{{ order.documentId || order.id }}</h3>
            <span>{{
              formatDate(order.createdAt || order.attributes?.createdAt)
            }}</span>
          </div>

          <div class="ui segment">
            <div class="ui list">
              <div
                class="item product-item"
                v-for="product in order.products || order.attributes?.products"
                :key="product.idToUse"
              >
                <div class="content">
                  <div class="header">
                    {{ product.quantity }}x
                    {{ product.name || product.attributes?.name }}
                  </div>
                  <div class="description">
                    Precio ud:
                    {{ product.price || product.attributes?.price }} €
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="ui secondary segment total-segment">
            <strong
              >Total pagado:
              {{ order.totalPayment || order.attributes?.totalPayment }}
              €</strong
            >
          </div>
        </div>
      </div>

      <div v-else class="ui message info">
        <p>Aún no has realizado ningún pedido.</p>
      </div>
    </div>
  </BasicLayout>
</template>

<script setup>
import { ref, onMounted } from "vue";
import BasicLayout from "../layouts/BasicLayout.vue";
import { getOrdersApi } from "../api/order";
// 1. Importamos la función que acabamos de crear
import { getMeApi } from "../api/user";

const orders = ref([]);
const isLoading = ref(true);

onMounted(async () => {
  // 2. Primero, le pedimos a Strapi que nos diga quiénes somos
  const user = await getMeApi();

  // Si por algún motivo el token caducó y no hay usuario, detenemos la carga
  if (!user) {
    console.error("No se pudo identificar al usuario.");
    isLoading.value = false;
    return;
  }

  // 3. Extraemos el ID dinámico de la respuesta
  const userId = user.id;

  // 4. Pedimos los pedidos de ese ID concreto
  const response = await getOrdersApi(userId);
  if (response) {
    orders.value = response;
  }

  isLoading.value = false;
});

const formatDate = (dateString) => {
  if (!dateString) return "Fecha desconocida";
  const date = new Date(dateString);
  return date.toLocaleDateString("es-ES", {
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};
</script>

<style lang="scss" scoped>
.ui.container {
  margin-top: 40px;
  margin-bottom: 40px;
}
.order-card {
  margin-bottom: 30px;

  .header-order {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background-color: #f9fafb;

    h3 {
      margin: 0;
      color: #1fa1f1;
    }
    span {
      color: #666;
      font-size: 0.9em;
    }
  }

  .product-item {
    padding: 10px 0;
    border-bottom: 1px dashed #eee;
    &:last-child {
      border-bottom: none;
    }
  }

  .total-segment {
    text-align: right;
    font-size: 1.2em;
    color: #16203b;
  }
}
</style>
