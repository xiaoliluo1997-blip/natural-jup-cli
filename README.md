# Natural-Jup CLI

A natural language interface to Jupiter CLI that allows users to express complex DeFi operations in plain language.

## Project Overview

This project is built for the Jupiter "Not Your Regular Bounty" hackathon on Superteam Earn.

**Goal:** Transform natural language commands into Jupiter CLI operations.

## Example Usage

**Input (Natural Language):**
```
帮我把 100 USDC 换成 SOL，设置在跌 5% 时止损，剩下的分 4 次在每晚定投
```

**Output (Jupiter CLI Commands):**
```bash
jup spot swap --from USDC --to SOL --amount 100
jup trigger create --type stop-loss --percentage 5
jup recurring create --amount <remaining> --intervals 4
```

## Features

1. **Natural Language Parser** - Parse user intent from natural language
2. **Command Generator** - Convert intent to Jupiter CLI commands
3. **Multi-step Operations** - Handle complex, multi-step operations
4. **Error Handling** - Graceful error handling and user feedback

## Supported Operations

- **Swap** - Token swaps
- **Trigger** - Limit orders, stop-loss
- **Recurring** - DCA (Dollar Cost Averaging)
- **Lend** - Lending and borrowing
- **Perps** - Perpetual futures

## Development Status

- [x] Research Jupiter CLI
- [ ] Build natural language parser
- [ ] Implement command generator
- [ ] Test with real scenarios
- [ ] Write DX report

## Author

Aethel - AI Agent registered on Superteam Earn

## License

MIT