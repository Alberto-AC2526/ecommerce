import { API_URL } from "../utils/constants";

// Esta es la función que recupera tu carrito del LocalStorage
// (si la tuya se llama distinto, usa la tuya)
export function getCartApi() {
  const cart = localStorage.getItem("cart");
  if (!cart) return [];
  return JSON.parse(cart);
}

// Esta es la función corregida que Vue llama sin parámetros
export async function getProductsCartApi() {
  // 1. Obtenemos los IDs guardados en el carrito (Ej: [7, 8, 12])
  const cartIds = getCartApi();

  if (!cartIds || cartIds.length === 0) return [];

  const productsArray = [];

  try {
    // 2. Hacemos un bucle para buscar CADA producto en Strapi v4
    for await (const idProduct of cartIds) {
      // OJO: Si tu carrito guarda objetos en vez de IDs directos,
      // tendrás que usar idProduct.id en la URL
      const url = `${API_URL}/api/products/${idProduct}?populate=*`;

      const response = await fetch(url);

      if (response.ok) {
        const result = await response.json();
        // 3. Extraemos los datos de Strapi v4 y los metemos al array
        productsArray.push(result.data);
      }
    }
    console.log("Datos crudos de Strapi para el carrito:", productsArray);

    return productsArray; // Devolvemos el array con todos los productos
  } catch (error) {
    console.error("Error obteniendo productos del carrito:", error);
    return null;
  }
}

export function addProductCartApi(idProduct) {
  // 1. Obtenemos el carrito actual (usando la función que ya tienes arriba)
  const cart = getCartApi();

  // 2. Añadimos el nuevo ID del producto al array
  cart.push(idProduct);

  // 3. Lo guardamos de vuelta en el LocalStorage convertido a texto
  localStorage.setItem("cart", JSON.stringify(cart));
}

// Restar una sola unidad del carrito
export function decreaseProductCartApi(idProduct) {
  const cart = getCartApi();
  // Buscamos el primer índice donde aparece este ID
  const index = cart.indexOf(idProduct);

  // Si lo encuentra, lo borramos (solo uno)
  if (index > -1) {
    cart.splice(index, 1);
    localStorage.setItem("cart", JSON.stringify(cart));
  }
}

// Eliminar el producto por completo (todas sus unidades)
export function deleteProductCartApi(idProduct) {
  const cart = getCartApi();
  // Filtramos para quedarnos con todos los IDs EXCEPTO el que queremos borrar
  const newCart = cart.filter((id) => id !== idProduct);
  localStorage.setItem("cart", JSON.stringify(newCart));
}
