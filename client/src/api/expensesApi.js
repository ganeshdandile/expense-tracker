import axios from 'axios';
import { API_URL } from '../constants';

export function isCancelError(err) {
  return axios.isCancel(err) || err?.code === 'ERR_CANCELED';
}

export async function getExpenses({ category, month } = {}, signal) {
  const params = {};
  if (category) params.category = category;
  if (month) params.month = month;

  const { data } = await axios.get(API_URL, { params, signal });
  return Array.isArray(data) ? data : [];
}

export async function getSummary(signal) {
  const { data } = await axios.get(`${API_URL}/summary`, { signal });
  return data;
}

export async function createExpense(payload) {
  const { data } = await axios.post(API_URL, payload);
  return data;
}

export async function updateExpense(id, payload) {
  const { data } = await axios.put(`${API_URL}/${id}`, payload);
  return data;
}

export async function deleteExpenseById(id) {
  const { data } = await axios.delete(`${API_URL}/${id}`);
  return data;
}
