import API from './api';

export const addService = (serviceData) => API.post('/services/add', serviceData);
export const getAllServices = () => API.get('/services/all');
export const getMyServices = () => API.get('/services/my-services');
export const getServiceById = (id) => API.get(`/services/${id}`);
export const updateService = (id, serviceData) => API.put(`/services/${id}`, serviceData);
export const deleteService = (id) => API.delete(`/services/${id}`);
export const searchServices = (filters) => API.get('/services/search', { params: filters });
export const getServiceTypes = () => API.get('/services/service-types');
export const getCities = () => API.get('/services/cities');