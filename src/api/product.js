import { API_URL } from "../utils/constants";

export async function getProducts(limit = 20) {
  try {
    const url = `${API_URL}/api/products?sort=createdAt:desc&pagination[limit]=${limit}&populate=*`;

    const response = await fetch(url);
    const result = await response.json();
    return result;
  } catch (error) {
    console.log(error);
    return null;
  }
}

export async function getProductsCategory(category) {
  try {
    const url = `${API_URL}/api/products?filters[category][slug][$eq]=${category}&sort=createdAt:desc&populate=*`;

    const response = await fetch(url);
    const result = await response.json();

    return result.data;
  } catch (error) {
    console.error(error);
    return null;
  }
}
