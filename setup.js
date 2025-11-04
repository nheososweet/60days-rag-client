#!/usr/bin/env node

/**
 * Setup script for 60Days RAG Client
 * Installs all required shadcn components and dependencies
 */

const { execSync } = require('child_process');

console.log('🚀 Setting up 60Days RAG Client...\n');

// Install shadcn components
const shadcnComponents = [
  'button',
  'input',
  'textarea',
  'card',
  'scroll-area',
  'slider',
  'switch',
  'label',
  'separator',
  'badge',
];

console.log('📦 Installing shadcn/ui components...');
shadcnComponents.forEach((component) => {
  try {
    console.log(`   Installing ${component}...`);
    execSync(`pnpm dlx shadcn@latest add ${component} --yes`, {
      stdio: 'inherit',
    });
  } catch (error) {
    console.error(`   ❌ Failed to install ${component}`);
  }
});

// Install additional dependencies
console.log('\n📦 Installing additional dependencies...');
const dependencies = [
  'react-markdown',
  'remark-gfm',
  'rehype-highlight',
  'date-fns',
];

try {
  execSync(`pnpm add ${dependencies.join(' ')}`, { stdio: 'inherit' });
  console.log('   ✅ Additional dependencies installed');
} catch (error) {
  console.error('   ❌ Failed to install dependencies');
}

console.log('\n✨ Setup complete!');
console.log('\n📝 Next steps:');
console.log('1. Update .env.local with your API URL');
console.log('2. Run: pnpm dev');
console.log('3. Open: http://localhost:3000\n');
