import axios from 'axios';
import { API_URL } from '@/regionAPI/shared/config';
import { attachHttpInterceptors } from './interceptors';

const http = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    Accept: 'application/json',
    'Content-Type': 'application/json',
  },
});

attachHttpInterceptors(http);

export default http;
