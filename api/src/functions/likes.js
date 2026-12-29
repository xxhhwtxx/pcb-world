const { app } = require('@azure/functions')
const { TableClient } = require('@azure/data-tables')

const TABLE = 'pcblikes'
const PK = 'likes'
const mem = new Map()
let clientPromise = null

async function getTable() {
  const conn = process.env.AZURE_STORAGE_CONNECTION_STRING
  if (!conn) return null
  if (!clientPromise) {
    const client = TableClient.fromConnectionString(conn, TABLE)
    clientPromise = client
      .createTable()
      .catch(() => {})
      .then(() => client)
  }
  return clientPromise
}

app.http('getLikes', {
  methods: ['GET'],
  authLevel: 'anonymous',
  route: 'likes',
  handler: async () => {
    const table = await getTable()
    const out = {}
    if (table) {
      for await (const e of table.listEntities({
        queryOptions: { filter: `PartitionKey eq '${PK}'` },
      })) {
        out[e.rowKey] = Number(e.count) || 0
      }
    } else {
      for (const [k, v] of mem.entries()) out[k] = v
    }
    return { jsonBody: out }
  },
})

app.http('postLike', {
  methods: ['POST'],
  authLevel: 'anonymous',
  route: 'likes/{id}',
  handler: async (req) => {
    const id = req.params.id || ''
    if (!/^[a-z0-9-]{1,64}$/.test(id)) {
      return { status: 400, jsonBody: { error: 'invalid id' } }
    }
    const body = await req.json().catch(() => ({}))
    const delta = body.delta === -1 ? -1 : 1
    const table = await getTable()
    if (table) {
      const cur = await table.getEntity(PK, id).catch(() => ({ count: 0 }))
      const count = Math.max(0, (Number(cur.count) || 0) + delta)
      await table.upsertEntity({ partitionKey: PK, rowKey: id, count }, 'Replace')
      return { jsonBody: { count } }
    }
    const count = Math.max(0, (mem.get(id) || 0) + delta)
    mem.set(id, count)
    return { jsonBody: { count } }
  },
})
