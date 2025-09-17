    'use strict';

    // Simple civic issue reporting backend using Node.js and Express.
    // Data is stored in-memory (array), so it resets on server restart.

    const path = require('path');
    const express = require('express');
    const cors = require('cors');

    const app = express();
    const PORT = process.env.PORT || 3000;

    // In-memory store for issues. This will NOT persist between restarts.
    // Each issue: { id, name, category, description, location, createdAt }
    const issues = [];

    // Enable CORS for all origins and parse JSON request bodies
    app.use(cors());
    app.use(express.json());

    // Serve the static frontend from the "public" directory
    app.use(express.static(path.join(__dirname, 'public')));

    // GET /api/issues — Retrieve all submitted issues
    app.get('/api/issues', (req, res) => {
        return res.json(issues);
    });

    // POST /api/issues — Save a new issue
    app.post('/api/issues', (req, res) => {
        const { name, category, description, location } = req.body || {};

        // Basic validation: ensure all fields are provided
        if (!name || !category || !description || !location) {
            return res.status(400).json({
                error: 'All fields (name, category, description, location) are required.'
            });
        }

        const newIssue = {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
            name: String(name).trim(),
            category: String(category).trim(),
            description: String(description).trim(),
            location: String(location).trim(),
            createdAt: new Date().toISOString()
        };

        issues.push(newIssue);
        return res.status(201).json(newIssue);
    });

    // Serve index.html for the root path
    app.get('/', (req, res) => {
        return res.sendFile(path.join(__dirname, 'public', 'main.html'));
    });

    // Start the server
    app.listen(PORT, () => {
        console.log(`Server listening on http://localhost:${PORT}`);
    });