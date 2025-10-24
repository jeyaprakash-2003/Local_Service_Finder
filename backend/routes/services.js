const express = require('express');
const { 
    addService, 
    getServices, 
    getMyServices, 
    getServiceById,
    updateService,
    deleteService,
    searchServices,
    getServiceTypes,
    getCities 
} = require('../controllers/serviceController');
const authenticate = require('../middleware/auth');
const router = express.Router();

router.post('/add', authenticate, addService);
router.get('/all', getServices);
router.get('/my-services', authenticate, getMyServices);
router.get('/:id', getServiceById);
router.put('/:id', authenticate, updateService);
router.delete('/:id', authenticate, deleteService);
router.get('/search', searchServices);
router.get('/service-types', getServiceTypes);
router.get('/cities', getCities);

module.exports = router;