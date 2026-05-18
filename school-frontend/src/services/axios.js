import axios from 'axios';

// Base URL for the PHP API
const API_BASE_URL = 'http://localhost:8000/api';

const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add a request interceptor to attach the JWT token
apiClient.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('school_jwt_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Add a response interceptor to handle unauthorized errors
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response && error.response.status === 401) {
            localStorage.removeItem('school_jwt_token');
            // Redirect to login if needed
            // window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export default apiClient;
