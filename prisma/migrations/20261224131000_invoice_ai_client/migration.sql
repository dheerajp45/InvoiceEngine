-- Name of the AI app (OAuth client) that made an invoice over MCP.
ALTER TABLE "Invoice" ADD COLUMN "aiClientName" TEXT;
