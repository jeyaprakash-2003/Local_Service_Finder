const Service = require('../models/Service');

const addService = async (req, res) => {
    try {
        const { service_type, title, description, amount, contact_number, city } = req.body;
        const service_provider_id = req.user.userId;

        await Service.create({
            service_provider_id,
            service_type,
            title,
            description,
            amount,
            contact_number,
            city
        });

        res.status(201).json({ message: 'Service added successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getServices = async (req, res) => {
    try {
        const services = await Service.getAll();
        res.json(services);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getMyServices = async (req, res) => {
    try {
        const providerId = req.user.userId;
        const services = await Service.getByProvider(providerId);
        res.json(services);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getServiceById = async (req, res) => {
    try {
        const { id } = req.params;
        const service = await Service.getById(id);
        
        if (!service) {
            return res.status(404).json({ message: 'Service not found' });
        }

        res.json(service);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const updateService = async (req, res) => {
    try {
        const { id } = req.params;
        const serviceData = req.body;
        const providerId = req.user.userId;

        // Verify the service belongs to the provider
        const service = await Service.getById(id);
        if (!service || service.service_provider_id !== providerId) {
            return res.status(404).json({ message: 'Service not found or access denied' });
        }

        await Service.update(id, serviceData);
        res.json({ message: 'Service updated successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const deleteService = async (req, res) => {
    try {
        const { id } = req.params;
        const providerId = req.user.userId;

        await Service.delete(id, providerId);
        res.json({ message: 'Service deleted successfully' });
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const searchServices = async (req, res) => {
    try {
        const { service_type, city, search } = req.query;
        const filters = { service_type, city, search };
        
        const services = await Service.searchServices(filters);
        res.json(services);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getServiceTypes = async (req, res) => {
    try {
        const serviceTypes = await Service.getServiceTypes();
        res.json(serviceTypes);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

const getCities = async (req, res) => {
    try {
        const cities = await Service.getCities();
        res.json(cities);
    } catch (error) {
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = { 
    addService, 
    getServices, 
    getMyServices, 
    getServiceById,
    updateService,
    deleteService,
    searchServices,
    getServiceTypes,
    getCities
};