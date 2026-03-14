# How to Start Your Expense Tracker App

## Quick Start

Run this command in your terminal:

```bash
npm run dev
```

Then open your browser to: **http://localhost:3000**

## Features You Can Use

1. **Dashboard Tab** - View your spending statistics and visualizations
2. **All Expenses Tab** - See all your expenses with search, filter, and sort
3. **Add Expense Tab** - Add new expenses

## The Issue Is Fixed\!

The "Error evaluating Node.js code" was caused by incorrect Select component usage in NextUI. 
All components have been updated to use:
- `selectedKeys` instead of `value`
- `onSelectionChange` instead of `onChange`

Everything should work smoothly now\!
