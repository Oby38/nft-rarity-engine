import { SorobanRpc, xdr } from "@stellar/stellar-sdk";
import { logger } from "./logger";

export interface MintEvent {
  tokenId: string;
  contractId: string;
  owner: string;
  mintedAt: Date;
  traits: { traitType: string; traitValue: string }[];
  metadata: Record<string, unknown>;
}

export class SorobanIngestor {
  private server: SorobanRpc.Server;
  private contractId: string;
  private lastLedger = 0;

  constructor(rpcUrl: string, contractId: string) {
    this.server = new SorobanRpc.Server(rpcUrl, { allowHttp: rpcUrl.startsWith("http://") });
    this.contractId = contractId;
  }

  /** Poll for new mint events since the last seen ledger. */
  async pollMintEvents(): Promise<MintEvent[]> {
    try {
      const latestLedger = await this.server.getLatestLedger();
      const startLedger = this.lastLedger || latestLedger.sequence - 100;

      const events = await this.server.getEvents({
        startLedger,
        filters: [
          {
            type: "contract",
            contractIds: [this.contractId],
            topics: [["AAAADwAAAARtaW50"]],  // base64 of ScSymbol "mint"
          },
        ],
        limit: 100,
      });

      this.lastLedger = latestLedger.sequence;

      return events.events.map((e) => this.parseEvent(e));
    } catch (err) {
      logger.error({ err }, "Failed to poll Soroban events");
      return [];
    }
  }

  private parseEvent(event: SorobanRpc.Api.EventResponse): MintEvent {
    // Parse XDR topic/value — structure depends on your contract's event schema.
    // This is a reference implementation; adapt to your contract's actual event format.
    const value = event.value;
    let parsed: Record<string, unknown> = {};

    try {
      const scVal = xdr.ScVal.fromXDR(value.xdr, "base64");
      parsed = this.scValToObject(scVal);
    } catch {
      logger.warn({ eventId: event.id }, "Could not parse event XDR");
    }

    return {
      tokenId: String(parsed.token_id ?? event.id),
      contractId: this.contractId,
      owner: String(parsed.owner ?? ""),
      mintedAt: new Date(event.ledgerClosedAt),
      traits: this.extractTraits(parsed),
      metadata: parsed,
    };
  }

  private extractTraits(data: Record<string, unknown>): { traitType: string; traitValue: string }[] {
    const traits = data.traits;
    if (!Array.isArray(traits)) return [];
    return traits
      .filter((t): t is { trait_type: string; value: string } => t && typeof t === "object")
      .map((t) => ({ traitType: t.trait_type, traitValue: t.value }));
  }

  // Minimal XDR ScVal → plain object converter
  private scValToObject(val: xdr.ScVal): Record<string, unknown> {
    try {
      if (val.switch().value === xdr.ScValType.scvMap().value) {
        const result: Record<string, unknown> = {};
        for (const entry of val.map() ?? []) {
          const key = entry.key().str()?.toString() ?? "";
          result[key] = entry.val().str()?.toString() ?? "";
        }
        return result;
      }
    } catch {
      // fall through
    }
    return {};
  }
}
