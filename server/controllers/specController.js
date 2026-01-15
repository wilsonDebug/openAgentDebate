const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const Ajv = require('ajv');

const SPECS_DIR = path.join(__dirname, '../../openspec/specs');
const SCHEMA_PATH = path.join(__dirname, '../../openspec/schemas/requirement.schema.json');

// Ensure specs directory exists
if (!fs.existsSync(SPECS_DIR)) {
  fs.mkdirSync(SPECS_DIR, { recursive: true });
}

const loadSchema = () => {
  return JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8'));
};

const getAllSpecs = (req, res) => {
  try {
    const files = fs.readdirSync(SPECS_DIR).filter(file => file.endsWith('.yaml') || file.endsWith('.yml'));
    const specs = files.map(file => {
      const content = fs.readFileSync(path.join(SPECS_DIR, file), 'utf8');
      return yaml.load(content);
    });
    res.json(specs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to load specs: ' + error.message });
  }
};

const createSpec = (req, res) => {
  try {
    const spec = req.body;
    const ajv = new Ajv();
    const validate = ajv.compile(loadSchema());
    
    if (!validate(spec)) {
      return res.status(400).json({ error: 'Validation failed', details: validate.errors });
    }

    const fileName = `${spec.id}.yaml`;
    const filePath = path.join(SPECS_DIR, fileName);

    if (fs.existsSync(filePath)) {
      return res.status(409).json({ error: 'Spec with this ID already exists' });
    }

    fs.writeFileSync(filePath, yaml.dump(spec));
    res.status(201).json({ success: true, spec });
  } catch (error) {
    res.status(500).json({ error: 'Failed to create spec: ' + error.message });
  }
};

const updateSpec = (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    const fileName = `${id}.yaml`;
    const filePath = path.join(SPECS_DIR, fileName);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Spec not found' });
    }

    const currentSpec = yaml.load(fs.readFileSync(filePath, 'utf8'));
    const newSpec = { ...currentSpec, ...updates };

    // Update history
    if (!newSpec.history) newSpec.history = [];
    newSpec.history.push({
      date: new Date().toISOString(),
      action: 'Updated',
      user: req.user ? req.user.username : 'system' // Assuming auth middleware
    });

    const ajv = new Ajv();
    const validate = ajv.compile(loadSchema());
    
    if (!validate(newSpec)) {
      return res.status(400).json({ error: 'Validation failed', details: validate.errors });
    }

    fs.writeFileSync(filePath, yaml.dump(newSpec));
    res.json({ success: true, spec: newSpec });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update spec: ' + error.message });
  }
};

const validateAllSpecs = (req, res) => {
  try {
    const files = fs.readdirSync(SPECS_DIR).filter(file => file.endsWith('.yaml') || file.endsWith('.yml'));
    const ajv = new Ajv();
    const validate = ajv.compile(loadSchema());
    
    const results = files.map(file => {
      const content = fs.readFileSync(path.join(SPECS_DIR, file), 'utf8');
      const spec = yaml.load(content);
      const valid = validate(spec);
      return {
        file,
        id: spec.id,
        valid,
        errors: validate.errors
      };
    });

    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Validation process failed: ' + error.message });
  }
};

module.exports = {
  getAllSpecs,
  createSpec,
  updateSpec,
  validateAllSpecs
};
