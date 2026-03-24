import { API_URL } from "../utils/constants";
import { getTokenApi } from "./token"; // Usamos tu función para obtener el token

export async function createOrderApi(data) {
  try {
    const url = `${API_URL}/api/orders`;
    const params = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // El token es vital para que Strapi no nos dé un Error 403 (Forbidden)
        Authorization: `Bearer ${getTokenApi()}`,
      },
      // Strapi v4 y v5 exigen que los datos vayan envueltos en un objeto "data"
      body: JSON.stringify({ data }),
    };

    const response = await fetch(url, params);

    if (!response.ok) {
      throw new Error("Error al generar el pedido");
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error("Error en createOrderApi:", error);
    return null;
  }
}

export async function getOrdersApi(idUser) {
  try {
    // Le pedimos a Strapi los pedidos filtrados por el ID del usuario
    // y ordenados del más nuevo al más antiguo.
    const url = `${API_URL}/api/orders?filters[users_permissions_user][id][$eq]=${idUser}&sort=createdAt:desc`;
    const params = {
      headers: {
        Authorization: `Bearer ${getTokenApi()}`,
      },
    };

    const response = await fetch(url, params);

    if (!response.ok) throw new Error("Error al obtener los pedidos");

    const result = await response.json();
    return result.data;
  } catch (error) {
    console.error("Error en getOrdersApi:", error);
    return null;
  }
}
