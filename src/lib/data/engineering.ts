import type { AuditFinding, ContractRule, VerificationStage } from '$lib/types';

export const engineeringContracts: ContractRule[] = [
	{
		id: 'layer-isolation',
		title: 'Strict 3-layer dependency direction',
		rule: 'usecase packages never import gorm, gin, or transport types; dependencies point strictly inward toward domain entities and repository contracts.',
		why: 'Keeps business rules testable against real interfaces without coupling domain logic to HTTP or ORM side effects.'
	},
	{
		id: 'soft-delete',
		title: 'Explicit soft-delete contract',
		rule: 'Use boolean is_deleted + nullable deleted_at + NotDeleted() query scopes; disallow implicit gorm.DeletedAt hooks.',
		why: 'Prevents silent query mismatches and lets partial unique indexes (WHERE is_deleted = false) free up phone numbers on deleted accounts.'
	},
	{
		id: 'safe-updates',
		title: 'Targeted column updates only',
		rule: 'Always call Updates(map[string]any{...}) instead of Save(struct) on mutable records.',
		why: 'Eliminates accidental overwrites of zero-value fields, created_at timestamps, or audit columns during concurrent edits.'
	},
	{
		id: 'money-time',
		title: 'Integer currency and UTC timestamps',
		rule: 'Store IDR monetary values strictly as bigint (*_idr), never float; store all timestamps as UTC timestamptz.',
		why: 'Guarantees zero rounding drift in tuition ledgers, uniform invoices, and voucher calculations across timezones.'
	},
	{
		id: 'tx-boundary',
		title: 'Cross-repository atomic transactions',
		rule: 'Wrap multi-table writes (invoice creation, payment recording, voucher consumption) in TxManager.Do(ctx, fn).',
		why: 'Ensures ledger balances and voucher redemptions either commit together or roll back cleanly.'
	},
	{
		id: 'permission-rbac',
		title: 'Capability-based route guards',
		rule: 'Authorize against explicit <resource>.<action> permissions and resource ownership, never hardcoded role names.',
		why: 'Allows 7 operational roles to evolve cleanly without hidden privilege leaks across endpoints.'
	}
];

export const verificationStages: VerificationStage[] = [
	{
		stage: '01 · Local & Contract',
		title: 'Pre-commit & architecture invariants',
		checks: [
			'make verify (gofmt, go vet, golangci-lint, Go unit tests, binary build)',
			'Route invariant tests: TestEveryRouteIsGuarded & TestEveryMutatingRouteIsTrailed',
			'Frontend tsc --noEmit, ESLint, 2,192 Vitest unit tests, and <310 kB mobile bundle budget'
		],
		gate: 'Blocks unguarded or unaudited mutating endpoints before code leaves local branch.'
	},
	{
		stage: '02 · CI & Security',
		title: 'Automated 4-stage GitLab CI/CD pipeline',
		checks: [
			'go test -race with Cobertura coverage reporting',
			'SonarQube quality gate + gosec static security analysis',
			'Trivy container vulnerability scan + CI runtime secret strength validator (rejects placeholder/weak keys)'
		],
		gate: 'Halts image publication if race conditions, static security issues, or weak secrets are present.'
	},
	{
		stage: '03 · Real-DB & API',
		title: 'Non-mocked integration & RBAC matrix',
		checks: [
			'Integration tests executed against real PostgreSQL (dolphin_test), not in-memory mocks',
			'896+ cell RBAC permission matrix across all roles and endpoints',
			'Bruno API collections + axe accessibility checks'
		],
		gate: 'Catches schema/migration drift, nil-derefs, and cross-tenant or cross-family authorization gaps.'
	},
	{
		stage: '04 · Production & Rollback',
		title: 'Hardened release & live UAT',
		checks: [
			'Distroless non-root Go binaries (<50 MB, no shell) behind Traefik TLS',
			'15/15 HTTP security rails (CSP, HSTS, X-Frame-Options, HttpOnly/Secure cookies, login rate limits)',
			'Atomic kubectl patch --type strategic + DORA annotations + 18/18 live UAT smoke checks'
		],
		gate: 'Guarantees 1 deploy = 1 ReplicaSet revision for instant rollback and live post-deploy verification.'
	}
];

export const auditFindings: AuditFinding[] = [
	{
		id: 'dolphin-payment-authz',
		severity: 'P0',
		title: 'Payment authorization & cash-channel bypass',
		system: 'MIS Dolphin',
		date: '26 Oct 2026',
		evidence: 'QA Audit · routes_billing.go · PaymentUseCase.Record',
		initialState:
			'POST /api/v1/payments only checked payments.create (which the parent role also held), without checking invoice ownership or blocking channel=cash.',
		risk: 'A guardian account could call the API directly with channel=cash to mark its own invoice paid with zero money collected, or attach an empty proof to another family’s invoice.',
		fixAndGuard:
			'Caught during non-destructive API testing before release. Split staff payment recording from guardian confirmation permissions, blocked channel=cash for non-staff, required transfer proof, and enforced invoice.user_id / guardian relationship checks.'
	},
	{
		id: 'dolphin-voucher-drift',
		severity: 'P0',
		title: 'Voucher soft-delete schema drift & nil-deref',
		system: 'MIS Dolphin',
		date: '24 Nov 2026',
		evidence: 'Live UAT · PR #112 & PR #113 · migration 20261125010000',
		initialState:
			'VoucherRedemption embedded entity.Base (is_deleted, deleted_at), but the SQL migration omitted both columns; the handler also dereferenced v.Code on invalid codes.',
		risk: 'Mock-based unit tests stayed green, yet real PostgreSQL threw HTTP 500 (column does not exist) on every voucher checkout and panicked on invalid codes.',
		fixAndGuard:
			'Caught by automated live UAT. Added reversible migration 20261125010000 (PR #112), explicit nil-guard returning valid:false (PR #113), and real-PostgreSQL ConsumeVoucher integration tests.'
	},
	{
		id: 'pome-k8s-rollback',
		severity: 'OPS',
		title: 'Non-atomic Kubernetes rollout breaking undo',
		system: 'POME Platform',
		date: '2026',
		evidence: 'GitLab Pipeline 3304 · .gitlab-ci.yml',
		initialState:
			'The deploy job ran kubectl set image and kubectl annotate (DORA metadata) as two separate commands.',
		risk: 'Every deployment generated two twin ReplicaSet revisions, so kubectl rollout undo only stepped back to the identical broken revision instead of the last healthy release.',
		fixAndGuard:
			'Merged the container image update and DORA annotations into a single atomic kubectl patch --type strategic command, enforcing a strict 1 deploy = 1 revision invariant.'
	},
	{
		id: 'dolphin-empty-email',
		severity: 'BUG',
		title: 'Empty-email & soft-deleted phone 409 collision',
		system: 'MIS Dolphin',
		date: '23 Sep 2026',
		evidence: 'Phase 5 Security Audit · helper.UniquePhone()',
		initialState:
			'ExistsByEmail("") matched blank email strings, and the phone unique index still counted soft-deleted rows.',
		risk: 'The second WhatsApp-only family without an email address was always rejected with HTTP 409, and deleted phone numbers could never re-register.',
		fixAndGuard:
			'Added an empty-string repository guard, normalized phone lookup via helper.UniquePhone(), and migrated to a partial unique index WHERE is_deleted = false.'
	},
	{
		id: 'ghostops-heisenbug',
		severity: 'BUG',
		title: 'Redis Streams timeout reclaim duplicate processing',
		system: 'GhostOps',
		date: '2026',
		evidence: 'Replay Lab Correlation Trace across Go + FastAPI',
		initialState:
			'Intermittent duplicate incident remediation occurred under load and could not be reproduced manually.',
		risk: 'Slow tool runs caused the Redis Streams consumer group to reclaim pending messages into a second worker while the handler was still non-idempotent.',
		fixAndGuard:
			'Isolated via Replay Lab with cross-service correlation IDs. Made remediation handlers idempotent with incident-ID deduplication keys, corrected ACK placement, and added a permanent regression scenario.'
	}
];

export const aiVerificationLoop = [
	{
		step: '01',
		title: 'Lock architectural boundaries first',
		detail: 'Write non-negotiable data, security, and layer rules into CLAUDE.md before any implementation starts.'
	},
	{
		step: '02',
		title: 'Scope to 1 PR = 1 slice',
		detail: 'Keep each workstream tight: endpoint, reversible migration, and test suite ship together.'
	},
	{
		step: '03',
		title: 'Run real-DB & static gates',
		detail: 'Never trust mock-only green suites. Verify against real PostgreSQL, golangci-lint, gosec, and Vitest.'
	},
	{
		step: '04',
		title: 'Reject boundary violations',
		detail: 'Review authz ownership, empty/null edge cases, and soft-delete indexes explicitly—rejecting patches that violate invariants.'
	},
	{
		step: '05',
		title: 'Release via runbook & observe',
		detail: 'Deploy minimal distroless/atomic artifacts, run live smoke UAT, and fold any incident permanently into CI.'
	}
];
