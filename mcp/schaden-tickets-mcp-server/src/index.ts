#!/usr/bin/env node
/**
 * MCP-Server für die Ticket-Datenbank der Schadensmeldung.
 * Einzige Tür für Agenten: an eine Organisation gebunden (ORG_ID), jeder
 * Schreibzugriff läuft als Akteur "agent" und wird im Ticket protokolliert.
 * Läuft über stdio.
 */
import { McpServer } from "@modelcontextprotocol/server";
import { serveStdio } from "@modelcontextprotocol/server/stdio";
import { AGENT_LABEL, ORG_ID } from "./db.js";
import { registerReadTools } from "./tools/read.js";
import { registerWriteTools } from "./tools/write.js";

function createServer(): McpServer {
  const server = new McpServer({ name: "schaden-tickets-mcp-server", version: "0.1.0" });
  registerReadTools(server);
  registerWriteTools(server);
  return server;
}

serveStdio(createServer);
console.error(`schaden-tickets-mcp-server running on stdio (org ${ORG_ID}, agent '${AGENT_LABEL}')`);
