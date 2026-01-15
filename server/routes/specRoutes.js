const express = require('express');
const router = express.Router();
const specController = require('../controllers/specController');
const { verifyToken } = require('../controllers/authController');

/**
 * @swagger
 * tags:
 *   name: Requirements
 *   description: OpenSpec Requirements Management
 */

/**
 * @swagger
 * /api/specs:
 *   get:
 *     summary: Get all requirements
 *     tags: [Requirements]
 *     responses:
 *       200:
 *         description: List of requirements
 */
router.get('/', specController.getAllSpecs);

/**
 * @swagger
 * /api/specs:
 *   post:
 *     summary: Create a new requirement
 *     tags: [Requirements]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: Requirement created
 */
router.post('/', verifyToken, specController.createSpec);

/**
 * @swagger
 * /api/specs/{id}:
 *   put:
 *     summary: Update a requirement
 *     tags: [Requirements]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: Requirement updated
 */
router.put('/:id', verifyToken, specController.updateSpec);

/**
 * @swagger
 * /api/specs/validate:
 *   post:
 *     summary: Validate all requirements against schema
 *     tags: [Requirements]
 *     responses:
 *       200:
 *         description: Validation results
 */
router.post('/validate', specController.validateAllSpecs);

module.exports = router;
