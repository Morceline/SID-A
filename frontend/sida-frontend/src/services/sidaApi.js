import api from "./api";

const toArray = (data) => {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.items)) return data.items;
  if (Array.isArray(data?.data)) return data.data;
  return [];
};

export const getList = async (paths) => {
  let lastError;

  for (const path of paths) {
    try {
      const response = await api.get(path);
      return toArray(response.data);
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
};

export const postToFirstAvailable = async (paths, payload) => {
  let lastError;

  for (const path of paths) {
    try {
      const response = await api.post(path, payload);
      return response.data;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
};

export const putToFirstAvailable = async (paths, payload) => {
  let lastError;

  for (const path of paths) {
    try {
      const response = await api.put(path, payload);
      return response.data;
    } catch (error) {
      lastError = error;
    }
  }

  throw lastError;
};

export const endpoints = {
  usuarios: ["/usuarios"],

  embarcacoes: ["/embarcacoes"],
  viagens: ["/viagens"],
  encomendas: ["/encomendas"],
  alertas: ["/alertas"],
  minhasViagens: ["/viagens/minhas", "/viagens/me"],
  minhasEncomendas: ["/encomendas/minhas", "/encomendas/me"],
  meusAlertas: ["/alertas/me"],
};

export const errorMessage = (error, fallback = "Não foi possível concluir a operação.") => {
  const detail = error?.response?.data?.detail;

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).filter(Boolean).join(" ");
  }

  return detail || error?.message || fallback;
};
