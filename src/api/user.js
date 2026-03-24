import { API_URL } from "../utils/constants";
import { getTokenApi } from "./token";

export async function registerApi(formData) {
  try {
    const url = `${API_URL}/api/auth/local/register`;

    const params = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    };

    const response = await fetch(url, params);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error("Error del servidor Strapi:", errorData);
      return null;
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.log("Error en la petición fetch:", error);
    return null;
  }
}

export async function loginApi(formData) {
  try {
    const url = `${API_URL}/api/auth/local`;
    const params = {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(formData),
    };
    const response = await fetch(url, params);
    const result = await response.json();
    console.log("Respuesta cruda de Strapi al Login:", result);
    return result;
  } catch (error) {
    console.log(error);
    return null;
  }
}

export async function getMeApi() {
  try {
    const url = `${API_URL}/api/users/me`;
    const params = {
      headers: {
        Authorization: `Bearer ${getTokenApi()}`,
      },
    };

    const response = await fetch(url, params);

    if (!response.ok) throw new Error("Error al obtener los datos del usuario");

    const result = await response.json();
    return result; // Esto nos devuelve el objeto del usuario, que incluye su "id"
  } catch (error) {
    console.error("Error en getMeApi:", error);
    return null;
  }
}
