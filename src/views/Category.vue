<template>
  <BasicLayout>
    <div class="ui grid">
      <div v-if="isLoading" class="sixteen wide column text-center">
        <p>Cargando...</p>
      </div>

      <div v-else-if="errorMessage" class="sixteen wide column text-center">
        <h3>{{ errorMessage }}</h3>
      </div>

      <template v-else>
        <div
          class="sixteen wide mobile eight wide tablet four wide computer column"
          v-for="product in products"
          :key="product.id"
        >
          <Product :product="product" />
        </div>
      </template>
    </div>
  </BasicLayout>
</template>

<script setup>
import { ref, onMounted, watch } from "vue";
import { useRoute } from "vue-router";
import BasicLayout from "../layouts/BasicLayout.vue";
import Product from "../components/Product.vue";
import { getProductsCategory } from "../api/product";

const route = useRoute();
// Inicializa como ref([]) en lugar de ref(null) para evitar el crasheo del v-for
const products = ref([]);
const isLoading = ref(false);
const errorMessage = ref("");

const loadProducts = async (category) => {
  isLoading.value = true;
  errorMessage.value = "";
  products.value = []; // Limpia la vista anterior

  try {
    const response = await getProductsCategory(category);

    // Verifica que la respuesta sea válida antes de asignarla
    if (response && response.length > 0) {
      products.value = response;
    } else {
      errorMessage.value = "No hay productos en esta categoría.";
    }
  } catch (error) {
    console.error("Error al cargar productos:", error);
    errorMessage.value = "Hubo un problema de conexión con el servidor.";
  } finally {
    isLoading.value = false;
  }
};

onMounted(() => {
  loadProducts(route.params.category);
});

watch(
  () => route.params.category,
  (newCategory) => {
    if (newCategory) loadProducts(newCategory);
  },
);
</script>

<style lang="scss" scoped>
h2 {
  margin-top: 50px;
  text-align: center;
}
</style>
