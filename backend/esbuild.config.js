const esbuild = require('esbuild');
const fs = require('fs');
const path = require('path');

const isWatch = process.argv.includes('--watch');

// Find all Lambda function entry points
const functionsDir = path.join(__dirname, 'src', 'functions');
const entryPoints = [];

function findEntryPoints(dir) {
  if (!fs.existsSync(dir)) {
    console.log(`Functions directory not found: ${dir}`);
    return;
  }
  
  const items = fs.readdirSync(dir);
  items.forEach((item) => {
    const fullPath = path.join(dir, item);
    const stat = fs.statSync(fullPath);
    
    if (stat.isDirectory()) {
      const indexPath = path.join(fullPath, 'index.ts');
      if (fs.existsSync(indexPath)) {
        entryPoints.push(indexPath);
      }
    }
  });
}

findEntryPoints(functionsDir);

if (entryPoints.length === 0) {
  console.log('No Lambda function entry points found');
  process.exit(0);
}

const buildOptions = {
  entryPoints,
  bundle: true,
  outdir: 'dist/functions',
  platform: 'node',
  target: 'node20',
  format: 'cjs',
  sourcemap: true,
  minify: process.env.NODE_ENV === 'production',
  external: ['aws-sdk', '@aws-sdk/*', 'mysql2'],
  logLevel: 'info',
};

async function build() {
  try {
    if (isWatch) {
      const context = await esbuild.context(buildOptions);
      await context.watch();
      console.log('Watching for changes...');
    } else {
      await esbuild.build(buildOptions);
      console.log('Build complete!');
    }
  } catch (error) {
    console.error('Build failed:', error);
    process.exit(1);
  }
}

build();

