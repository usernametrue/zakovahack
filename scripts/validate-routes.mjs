// Validates every route in routes/ against the schema and checks cross-references.
// The build fails when a transition points to a missing node or an action has no legal basis.
import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'
import Ajv from 'ajv'

const dir = new URL('../routes/', import.meta.url).pathname
const schema = JSON.parse(readFileSync(join(dir, 'schema.json'), 'utf8'))
const validate = new Ajv({ allErrors: true }).compile(schema)

let failed = false
const fail = (file, msg) => { failed = true; console.error(`✗ ${file}: ${msg}`) }

for (const file of readdirSync(dir).filter((f) => f.endsWith('.json') && f !== 'schema.json')) {
  const route = JSON.parse(readFileSync(join(dir, file), 'utf8'))
  if (!validate(route)) {
    for (const e of validate.errors) fail(file, `${e.instancePath} ${e.message}`)
    continue
  }
  const nodes = new Set(route.nodes.map((n) => n.id))
  const stations = new Set(route.stations.map((s) => s.id))
  const basis = (id, where) => { if (!route.legalBasis[id]) fail(file, `${where}: unknown legal basis "${id}"`) }

  if (nodes.size !== route.nodes.length) fail(file, 'duplicate node ids')
  for (const e of route.entries) if (!nodes.has(e.start)) fail(file, `entry ${e.id}: start "${e.start}" not found`)
  for (const [k, p] of Object.entries(route.params)) basis(p.legalBasisId, `param ${k}`)

  for (const n of route.nodes) {
    const at = `node ${n.id}`
    if (!stations.has(n.station)) fail(file, `${at}: unknown station "${n.station}"`)
    const targets = [n.next, ...(n.options ?? []).map((o) => o.to), ...(n.auto ?? []).map((a) => a.to)].filter(Boolean)
    if (!targets.length) fail(file, `${at}: dead end, no transitions`)
    for (const to of targets) if (!nodes.has(to)) fail(file, `${at}: transition to missing node "${to}"`)
    if (n.kind === 'number' && (!n.field || !n.next)) fail(file, `${at}: number node needs field and next`)
    if (n.authority && !route.authorities[n.authority]) fail(file, `${at}: unknown authority "${n.authority}"`)
    if (n.documentId && !route.documents[n.documentId]) fail(file, `${at}: unknown document "${n.documentId}"`)
    if (n.documentId && !n.legalBasisIds?.length) fail(file, `${at}: document node without legal basis`)
    for (const id of n.legalBasisIds ?? []) basis(id, at)
    if (n.deadline) basis(n.deadline.legalBasisId, `${at} deadline`)
  }
  const terms = new Set((route.courtTerms ?? []).map((t) => t.id))
  for (const t of route.courtTerms ?? []) {
    const at = `court term ${t.id}`
    basis(t.legalBasisId, at)
    if (!t.anchor.event && !t.anchor.term) fail(file, `${at}: anchor needs an event or a term`)
    if (t.anchor.nodeId && !nodes.has(t.anchor.nodeId)) fail(file, `${at}: unknown node "${t.anchor.nodeId}"`)
    if (t.anchor.term && !terms.has(t.anchor.term)) fail(file, `${at}: unknown term "${t.anchor.term}"`)
    for (const id of t.hideAfter ?? []) if (!nodes.has(id)) fail(file, `${at}: hideAfter unknown node "${id}"`)
  }
  if (!failed) console.log(`✓ ${file}: ${route.nodes.length} nodes`)
}
process.exit(failed ? 1 : 0)
