"""Tensorust hosted MCP servers as an OpenAI Agents SDK tool pack.

    pip install openai-agents
    python tensorust_tools.py "Is Hikvision on a US restricted list?"

Two ways to attach the servers:

* hosted_tools(): OpenAI calls the remote MCP servers itself (HostedMCPTool,
  Responses API). Nothing runs locally.
* mcp_servers(): the Agents SDK connects to each server over streamable HTTP
  (MCPServerStreamableHttp) and lists its tools.

Free tools need no key. For keyed tools pass headers={"Authorization": "Bearer <key>"}.
OpenAPI specs: https://<host>.tensorust.com/openapi.json
"""

from __future__ import annotations

import asyncio
import sys

from agents import Agent, HostedMCPTool, Runner
from agents.mcp import MCPServerStreamableHttp

SERVERS: dict[str, tuple[str, str]] = {
    # label: (url, what it is for)
    "restricted_parties": (
        "https://feed.tensorust.com/mcp",
        "Sanctions and restricted-party screening: OFAC, UN, EU, UK, DoD 1260H, Section 889, "
        "FCC Covered List, UFLPA, BIOSECURE, with OFAC 50% ownership paths.",
    ),
    "ai_spend": (
        "https://spend.tensorust.com/mcp",
        "Audit an OpenAI, Anthropic, Bedrock, Vertex or Azure usage export; model cost estimates.",
    ),
    "llm_prices": (
        "https://prices.tensorust.com/mcp",
        "LLM API prices refreshed hourly: lookup, compare providers, cost of tokens.",
    ),
    "spend_router": (
        "https://router.tensorust.com/api/mcp",
        "Pick the cheapest model that keeps quality for a prompt; hallucination check.",
    ),
    "llm_budget": (
        "https://budget.tensorust.com/api/budget/mcp",
        "Turn a monthly LLM budget into caps; lease and settle spend before agent runs.",
    ),
    "uas": (
        "https://uas.tensorust.com/api/mcp",
        "Live FAA TFRs at a point, drone Remote ID serial lookup, airspace checks.",
    ),
    "ontology": (
        "https://shop.tensorust.com/api/mcp",
        "Who owns and controls US companies and homes; banned-vendor exposure; BDC loan marks.",
    ),
}


def hosted_tools(headers: dict[str, str] | None = None) -> list[HostedMCPTool]:
    """Every Tensorust server as a HostedMCPTool (OpenAI-side MCP calls)."""
    tools = []
    for label, (url, _desc) in SERVERS.items():
        config = {
            "type": "mcp",
            "server_label": f"tensorust_{label}",
            "server_url": url,
            "require_approval": "never",
        }
        if headers:
            config["headers"] = headers
        tools.append(HostedMCPTool(tool_config=config))
    return tools


def mcp_servers(headers: dict[str, str] | None = None) -> list[MCPServerStreamableHttp]:
    """Every Tensorust server as a client-side MCPServerStreamableHttp."""
    return [
        MCPServerStreamableHttp(
            name=f"tensorust_{label}",
            params={"url": url, **({"headers": headers} if headers else {})},
            cache_tools_list=True,
        )
        for label, (url, _desc) in SERVERS.items()
    ]


INSTRUCTIONS = (
    "Answer with data from the Tensorust tools, not from memory. Cite the source and date each "
    "answer returns. Screening results are evidence for a compliance decision, not the decision."
)


def agent(headers: dict[str, str] | None = None, model: str | None = None) -> Agent:
    """An agent with every Tensorust server attached as hosted MCP tools."""
    kwargs = {"model": model} if model else {}
    return Agent(name="Tensorust", instructions=INSTRUCTIONS, tools=hosted_tools(headers), **kwargs)


async def _main(question: str) -> None:
    result = await Runner.run(agent(), question)
    print(result.final_output)


if __name__ == "__main__":
    asyncio.run(_main(" ".join(sys.argv[1:]) or "What TFRs are active at 38.8977, -77.0365?"))
