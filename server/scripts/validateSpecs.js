const fs = require('fs');
const path = require('path');
const yaml = require('js-yaml');
const Ajv = require('ajv');

const SPECS_DIR = path.join(__dirname, '../../openspec/specs');
const SCHEMA_PATH = path.join(__dirname, '../../openspec/schemas/requirement.schema.json');

const validateSpecs = () => {
  console.log('Starting OpenSpec Validation...');
  console.log(`Specs Directory: ${SPECS_DIR}`);
  console.log(`Schema Path: ${SCHEMA_PATH}`);

  if (!fs.existsSync(SCHEMA_PATH)) {
    console.error('Error: Schema file not found.');
    process.exit(1);
  }

  if (!fs.existsSync(SPECS_DIR)) {
    console.error('Error: Specs directory not found.');
    process.exit(1);
  }

  const schema = JSON.parse(fs.readFileSync(SCHEMA_PATH, 'utf8'));
  const ajv = new Ajv();
  const validate = ajv.compile(schema);

  const files = fs.readdirSync(SPECS_DIR).filter(file => file.endsWith('.yaml') || file.endsWith('.yml'));
  let hasErrors = false;

  console.log(`Found ${files.length} spec files.`);

  files.forEach(file => {
    try {
      const content = fs.readFileSync(path.join(SPECS_DIR, file), 'utf8');
      const spec = yaml.load(content);
      const valid = validate(spec);

      if (valid) {
        console.log(`✅ ${file} is valid.`);
      } else {
        console.error(`❌ ${file} is invalid:`);
        validate.errors.forEach(err => {
          console.error(`   - ${err.instancePath} ${err.message}`);
        });
        hasErrors = true;
      }
    } catch (err) {
      console.error(`❌ ${file} failed to parse: ${err.message}`);
      hasErrors = true;
    }
  });

  if (hasErrors) {
    console.error('Validation failed with errors.');
    process.exit(1);
  } else {
    console.log('All specs passed validation.');
    process.exit(0);
  }
};

validateSpecs();
