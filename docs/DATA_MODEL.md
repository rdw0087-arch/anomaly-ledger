# Data Model
See prisma/schema.prisma. Every Document preserves canonicalUrl, publisher, publishedAt, retrievedAt, fileHash, contentHash, language, jurisdiction, tier, parserVersion, citationLocator, and DocumentVersion history. Claims link via EvidenceEdge (supports/contradicts/supersedes/retracts). Person/Organization/Event are extraction targets.
