import axios from 'axios';

const API = axios.create({
    baseURL: 'http://localhost:8081/api',
});

API.interceptors.request.use((req) => {
    try {
        // Skip auth header for signin/signup
        if (req.url.includes('/auth/')) return req;

        const userString = localStorage.getItem('user');
        const user = userString ? JSON.parse(userString) : null;
        if (user && user.token) {
            req.headers.Authorization = `Bearer ${user.token}`;
        }
    } catch (e) {
        console.error("API_INTERCEPTOR_AUTH_ERROR", e);
    }
    return req;
});

API.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default API;
