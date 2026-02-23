import axios from "axios";


const API_BASE_URL = "http://localhost:9999/api/users";

export const registerUser = async (user) => {
    const response = await axios.post(`${API_BASE_URL}/register`, user);
    return response.data;
}

export const loginUser = async (email, password, role) => {
    try{
    const response = await axios.post(`${API_BASE_URL}/login`, {email, password, role});
    return response;
} catch (error) {
    throw error;
}

}