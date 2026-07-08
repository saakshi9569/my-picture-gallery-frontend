import axios from "axios";
import URLS from "./constant";

export default class HttpRequests {

    constructor() {
        this.axiosInstance = axios.create({
            baseURL: URLS.API_BASE_URL,
            headers: { "Content-Type": "application/json" }
        });

        this.axiosInstance.interceptors.request.use((config) => {
            const token = localStorage.getItem("token") ||localStorage.getItem("admin_token") ;
            if (token) {
                config.headers["Authorization"] = ` ${token}`;
            }
            return config;
        });
    }

    saveUserSession(token, user) {
        localStorage.setItem("token", token);
        localStorage.setItem("Userdata", JSON.stringify(user));
    }

    getToken() {
        return localStorage.getItem("token");
    }

    getUser() {
        return JSON.parse(localStorage.getItem("Userdata"));
    }

    logout() {
        localStorage.removeItem("token");
        localStorage.removeItem("Userdata");
    }

    // GET request
    async get(url, params = {}, customHeaders = {}) {
        try {
            const response = await this.axiosInstance.get(url, { params, ...customHeaders });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // POST request
    async post(url, data = {}, customHeaders = {}) {
        try {
            const response = await this.axiosInstance.post(url, data, {
                headers: { ...customHeaders },
            });
            if (url === "api/login" && response.data.token) {
                this.saveUserSession(response.data.token, response.data.user);
            }
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    // PUT request
    async put(url, data = {}, customHeaders = {}) {
        try {
            const response = await this.axiosInstance.put(url, data, {
                headers: { ...customHeaders },
            });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }

    //DELETE request
    async delete(url, customHeaders = {}) {
        try {
            const response = await this.axiosInstance.delete(url, {
                headers: { ...customHeaders },
            });
            return response.data;
        } catch (error) {
            this.handleError(error);
        }
    }


    handleError(error) {
        // console.error("API Error:", error.response?.data || error.message);
        throw error.response?.data || { error: "Something went wrong!" };
    }
}