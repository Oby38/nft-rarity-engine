# How Rarity Scoring Works

This document explains how the NFT Rarity Engine calculates and ranks token rarity.

---

## The Formula

Rarity is calculated using the **trait frequency** method — the same approach used by Rarity Tools and OpenRarity.

### Step 1 — Trait Score

For each trait a token has:

```
TraitScore(trait) = 1 / (count_of_tokens_with_trait / total_supply)
                 = total_supply / count_of_tokens_with_trait
```

A trait held by only 1 in 100 tokens has a frequency of 0.01, giving it a TraitScore of 100.  
A trait held by 50 in 100 tokens has a frequency of 0.5, giving it a TraitScore of 2.

### Step 2 — Token Score

A token's total rarity score is the **sum of all its trait scores**:

```
TokenRarityScore = Σ TraitScore(trait_i)  for all traits i
```

### Step 3 — Ranking

All tokens are sorted by `TokenRarityScore` descending. The token with the highest score receives **Rank #1** (rarest).

---

## Worked Example

Suppose a collection of 100 tokens. Token #42 has:

| Trait Type  | Trait Value | Count in Collection | Frequency | TraitScore |
|-------------|-------------|---------------------|-----------|------------|
| Background  | Gold        | 2                   | 0.02      | 50.00      |
| Eyes        | Laser       | 5                   | 0.05      | 20.00      |
| Mouth       | Grin        | 10                  | 0.10      | 10.00      |
| Hat         | Crown       | 3                   | 0.03      | 33.33      |

**Token #42 Score = 50.00 + 20.00 + 10.00 + 33.33 = 113.33**

---

## Rank Tiers

| Tier   | Threshold     | Badge Colour |
|--------|---------------|--------------|
| Gold   | Top 1%        | 🟡 Gold      |
| Silver | Top 10%       | ⚪ Silver    |
| Bronze | Top 25%       | 🟤 Bronze    |
| Common | Rest          | ⬜ White     |

---

## How New Mints Affect Rankings

Every time a new NFT is minted:

1. The new token's traits are stored in the database.
2. **Trait frequencies are recomputed** across the entire collection (since `total_supply` increased).
3. **All token scores are recalculated** using the updated frequencies.
4. **All ranks are reassigned** in descending score order.

This means a previously rare trait can become slightly less rare as more tokens with that trait are minted — rankings are always live and accurate.

---

## Optional: Jaccard Distance

Jaccard distance measures how *different* two tokens are from each other:

```
Jaccard(A, B) = 1 - |A ∩ B| / |A ∪ B|
```

- **0** = identical trait sets
- **1** = completely disjoint trait sets

This is used internally to surface outlier tokens and can power a "similar tokens" feature.

---

## Interpreting the Leaderboard

- **Higher score = rarer token**
- Rank #1 is the rarest token in the collection
- Trait pills show each trait's rarity percentage — lower % = rarer
- The score updates automatically; refresh the page to see the latest rankings
