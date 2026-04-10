#!/usr/bin/env node

/**
 * Natural-Jup CLI
 * A natural language interface to Jupiter CLI
 * 
 * This project is built for the Jupiter "Not Your Regular Bounty" hackathon
 * on Superteam Earn.
 */

const { execSync } = require('child_process');

/**
 * Parse natural language input and extract trading intent
 * @param {string} input - Natural language input
 * @returns {Array} Array of parsed operations
 */
function parseNaturalLanguage(input) {
  const operations = [];
  
  // Normalize input
  const normalized = input.toLowerCase().trim();
  
  // Parse swap operations
  // Pattern: "把 X [代币A] 换成 [代币B]" or "swap X [tokenA] to [tokenB]"
  const swapPattern = /(?:把|swap)\s+(\d+(?:\.\d+)?)\s+(\w+)\s+(?:换成|to)\s+(\w+)/i;
  const swapMatch = normalized.match(swapPattern);
  if (swapMatch) {
    operations.push({
      type: 'swap',
      amount: parseFloat(swapMatch[1]),
      fromToken: swapMatch[2].toUpperCase(),
      toToken: swapMatch[3].toUpperCase()
    });
  }
  
  // Parse stop-loss operations
  // Pattern: "跌 X% 时止损" or "stop loss at X%"
  const stopLossPattern = /(?:跌|stop\s*loss\s*(?:at)?)\s*(\d+(?:\.\d+)?)\s*%/i;
  const stopLossMatch = normalized.match(stopLossPattern);
  if (stopLossMatch) {
    operations.push({
      type: 'stop-loss',
      percentage: parseFloat(stopLossMatch[1])
    });
  }
  
  // Parse DCA operations
  // Pattern: "分 X 次定投" or "DCA X times"
  const dcaPattern = /(?:分|split)\s*(\d+)\s*(?:次|times)/i;
  const dcaMatch = normalized.match(dcaPattern);
  if (dcaMatch) {
    operations.push({
      type: 'dca',
      intervals: parseInt(dcaMatch[1])
    });
  }
  
  return operations;
}

/**
 * Generate Jupiter CLI commands from parsed operations
 * @param {Array} operations - Array of parsed operations
 * @param {boolean} useNpx - If true, use npx to run Jupiter CLI
 * @returns {Array} Array of CLI commands
 */
function generateCommands(operations, useNpx = true) {
  const commands = [];
  const jupCmd = useNpx ? 'npx @jup-ag/cli' : 'jup';
  
  for (const op of operations) {
    switch (op.type) {
      case 'swap':
        commands.push(`${jupCmd} spot swap --from ${op.fromToken} --to ${op.toToken} --amount ${op.amount} -f json`);
        break;
      case 'stop-loss':
        commands.push(`${jupCmd} trigger create --type stop-loss --percentage ${op.percentage} -f json`);
        break;
      case 'dca':
        commands.push(`${jupCmd} recurring create --intervals ${op.intervals} -f json`);
        break;
    }
  }
  
  return commands;
}

/**
 * Execute a Jupiter CLI command
 * @param {string} command - CLI command to execute
 * @returns {object} Command result
 */
function executeCommand(command) {
  try {
    console.log(`\nExecuting: ${command}`);
    const result = execSync(command, { encoding: 'utf-8', stdio: 'pipe' });
    return {
      success: true,
      command: command,
      output: result
    };
  } catch (error) {
    return {
      success: false,
      command: command,
      error: error.message
    };
  }
}

/**
 * Main function - Process natural language input
 * @param {string} input - Natural language input
 * @param {boolean} dryRun - If true, only show commands without executing
 */
function processInput(input, dryRun = true) {
  console.log('\n=== Natural-Jup CLI ===');
  console.log(`Input: ${input}\n`);
  
  // Parse natural language
  const operations = parseNaturalLanguage(input);
  console.log('Parsed operations:', operations);
  
  // Generate commands
  const commands = generateCommands(operations);
  console.log('\nGenerated commands:');
  commands.forEach((cmd, i) => console.log(`  ${i + 1}. ${cmd}`));
  
  // Execute commands (if not dry run)
  if (!dryRun) {
    console.log('\nExecuting commands...');
    const results = commands.map(cmd => executeCommand(cmd));
    
    console.log('\nResults:');
    results.forEach((result, i) => {
      console.log(`  ${i + 1}. ${result.success ? '✓' : '✗'} ${result.command}`);
      if (!result.success) {
        console.log(`     Error: ${result.error}`);
      }
    });
  }
  
  return { operations, commands };
}

// CLI interface
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    console.log(`
Natural-Jup CLI - Natural language interface to Jupiter CLI

Usage:
  node parser.js "your natural language command"
  node parser.js --dry-run "your natural language command"

Examples:
  node parser.js "把 100 USDC 换成 SOL"
  node parser.js "把 100 USDC 换成 SOL，设置在跌 5% 时止损"
  node parser.js --dry-run "把 100 USDC 换成 SOL，分 4 次定投"
`);
    process.exit(0);
  }
  
  const dryRun = args.includes('--dry-run');
  const input = args.filter(arg => arg !== '--dry-run').join(' ');
  
  processInput(input, dryRun);
}

module.exports = { parseNaturalLanguage, generateCommands, executeCommand, processInput };