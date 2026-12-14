---
name: llm-price-check
description: Use on an LLM provider pricing or documentation page (OpenAI, Anthropic, Google Gemini, Mistral, xAI, DeepSeek, Groq, Together, Fireworks, OpenRouter, AWS Bedrock) or whenever the user asks what an LLM API model costs, which host is cheapest for a model, or what a number of tokens will cost. Looks up current per-token prices from the Tensorust llm-prices table.
metadata:
  publisher: Tensorust LLC
  homepage: https://prices.tensorust.com
---

# LLM price check

1. Identify the model ids on the page or in the question, and the provider if one is named.
2. For each model, open `https://prices.tensorust.com/models/<provider>/<model id>` (for example `https://prices.tensorust.com/models/openai/gpt-4o`). If the provider is unknown, open `https://prices.tensorust.com/models` and search for the model.
3. Report input, output, cache and batch prices per 1M tokens with the date the price was checked. If the user gave token counts, compute the cost: tokens / 1,000,000 x price, for input and output separately, then add.
4. To compare two models for a workload, open `https://tools.tensorust.com/compare`. Never quote model prices from memory.
